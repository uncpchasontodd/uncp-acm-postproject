import { events, resources } from "./content.ts";

const encoder = new TextEncoder();
const SESSION_SECONDS = 60 * 60 * 24 * 7;
const ITERATIONS = 100000; // Workers WebCrypto ceiling; see docs/SECURITY.md.
const randomHex = (length = 32) =>
  Array.from(crypto.getRandomValues(new Uint8Array(length)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
const hex = (buffer: ArrayBuffer) =>
  Array.from(new Uint8Array(buffer), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
const digest = async (value: string) =>
  hex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));
const now = () => Math.floor(Date.now() / 1000);
class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
type Member = {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  password_hash: string;
  major: string;
  graduation_year: string;
  bio: string;
  created_at: number;
};
type Session = {
  token_hash: string;
  member_id: number;
  csrf: string;
  expires_at: number;
};

function json(
  value: unknown,
  status = 200,
  headers: Record<string, string> = {},
) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...headers,
    },
  });
}
async function passwordBits(
  password: string,
  salt: string,
  iterations = ITERATIONS,
) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return hex(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        hash: "SHA-256",
        salt: encoder.encode(salt),
        iterations,
      },
      key,
      256,
    ),
  );
}
export async function hashPassword(password: string) {
  const salt = randomHex(16);
  return `pbkdf2-sha256$${ITERATIONS}$${salt}$${await passwordBits(password, salt)}`;
}
export async function verifyPassword(password: string, stored: string) {
  const [algorithm, rounds, salt, expected] = stored.split("$");
  if (
    algorithm !== "pbkdf2-sha256" ||
    !/^[a-f0-9]{32}$/.test(salt || "") ||
    !/^[a-f0-9]{64}$/.test(expected || "") ||
    Number(rounds) !== ITERATIONS
  )
    return false;
  const actual = await passwordBits(password, salt, Number(rounds));
  let difference = 0;
  for (let i = 0; i < expected.length; i++)
    difference |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  return difference === 0;
}
const publicMember = (m: Member) => ({
  id: m.id,
  memberNumber: `ACM-${10000 + m.id}`,
  firstName: m.first_name,
  lastName: m.last_name,
  email: m.email,
  major: m.major,
  graduationYear: m.graduation_year,
  bio: m.bio,
  joinedAt: m.created_at,
});
const string = (v: unknown, max = 254) =>
  typeof v === "string" && v.length <= max ? v.trim() : "";
function cookie(request: Request, token: string, maxAge: number) {
  return `acm_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`;
}
async function getSession(request: Request, db: D1Database) {
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith("acm_session="))
    ?.slice(12);
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  return db
    .prepare("SELECT * FROM sessions WHERE token_hash = ? AND expires_at > ?")
    .bind(await digest(token), now())
    .first<Session>();
}
async function newSession(request: Request, db: D1Database, memberId: number) {
  const token = randomHex();
  const csrf = randomHex();
  const oldSession = await getSession(request, db);
  const writes = [
    db
      .prepare(
        "INSERT INTO sessions (token_hash, member_id, csrf, expires_at) VALUES (?, ?, ?, ?)",
      )
      .bind(await digest(token), memberId, csrf, now() + SESSION_SECONDS),
    db.prepare("DELETE FROM sessions WHERE expires_at <= ?").bind(now()),
  ];
  if (oldSession)
    writes.push(
      db
        .prepare("DELETE FROM sessions WHERE token_hash = ?")
        .bind(oldSession.token_hash),
    );
  await db.batch(writes);
  return { csrf, header: cookie(request, token, SESSION_SECONDS) };
}
async function rateLimit(request: Request, db: D1Database, email: string) {
  // Separate IP and account limits prevent trivial bypass by changing email addresses.
  const ip = request.headers.get("CF-Connecting-IP") || "local-preview";
  const window = Math.floor(now() / 900);
  const keys = await Promise.all(
    [`ip:${ip}:${window}`, `account:${email}:${window}`].map(digest),
  );
  const results = await db.batch(
    keys.map((key) =>
      db
        .prepare(
          "INSERT INTO auth_attempts (key, count, expires_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = count + 1 RETURNING count",
        )
        .bind(key, now() + 900),
    ),
  );
  if (
    results.some(
      (r, i) =>
        Number((r.results[0] as { count: number }).count) > (i === 0 ? 40 : 12),
    )
  )
    throw new ApiError(
      429,
      "Too many attempts. Please try again in 15 minutes.",
    );
  await db
    .prepare("DELETE FROM auth_attempts WHERE expires_at < ?")
    .bind(now())
    .run();
}

export async function handleApi(
  request: Request,
  db: D1Database,
): Promise<Response> {
  try {
    const url = new URL(request.url);
    const route = url.pathname.replace(/\/$/, "");
    const method = request.method;
    if (!db)
      throw new ApiError(
        503,
        "The database is unavailable. Please try again later.",
      );
    if (!["GET", "POST", "PATCH", "DELETE"].includes(method))
      return json({ error: "Method not allowed." }, 405, {
        Allow: "GET, POST, PATCH, DELETE",
      });
    const mutation = method !== "GET";
    if (mutation) {
      if (request.headers.get("origin") !== url.origin)
        throw new ApiError(
          403,
          "This request could not be verified. Reload the page and try again.",
        );
      if (!request.headers.get("content-type")?.startsWith("application/json"))
        throw new ApiError(415, "Send JSON data.");
    }
    if (method === "GET" && route === "/api/events") return json({ events });
    if (method === "GET" && route.startsWith("/api/calendar/")) {
      const event = events.find((e) => e.id === route.split("/").pop());
      if (!event) throw new ApiError(404, "Event not found.");
      const date = (d: string) => d.replace(/[-:]/g, "");
      const escape = (s: string) =>
        s
          .replaceAll("\\", "\\\\")
          .replaceAll(";", "\\;")
          .replaceAll(",", "\\,")
          .replace(/\r?\n/g, "\\n");
      const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//UNCP ACM Coursework//Demo Calendar//EN",
        "BEGIN:VEVENT",
        `UID:${event.id}@uncp-acm-coursework`,
        `DTSTAMP:${date(new Date().toISOString().replace(/\.\d{3}/, ""))}`,
        `DTSTART:${date(event.date)}`,
        `DTEND:${date(event.end)}`,
        `SUMMARY:${escape("[SAMPLE EVENT] " + event.title)}`,
        `DESCRIPTION:${escape("Coursework sample event, not an official chapter meeting. " + event.description)}`,
        `LOCATION:${escape(event.location)}`,
        "END:VEVENT",
        "END:VCALENDAR",
      ];
      return new Response(lines.join("\r\n") + "\r\n", {
        headers: {
          "Content-Type": "text/calendar; charset=utf-8",
          "Content-Disposition": `attachment; filename="${event.id}.ics"`,
          "Cache-Control": "no-store",
        },
      });
    }
    const session = await getSession(request, db);
    if (method === "GET" && route === "/api/session") {
      if (!session) return json({ member: null, csrf: null });
      const member = await db
        .prepare("SELECT * FROM members WHERE id = ?")
        .bind(session.member_id)
        .first<Member>();
      return json({
        member: member ? publicMember(member) : null,
        csrf: member ? session.csrf : null,
      });
    }
    let body: Record<string, unknown> = {};
    if (mutation) {
      if (Number(request.headers.get("content-length") || 0) > 8192)
        throw new ApiError(413, "The submitted data is too large.");
      const reader = request.body?.getReader();
      let data = new Uint8Array(0);
      if (reader)
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (data.length + value.length > 8192) {
            await reader.cancel();
            throw new ApiError(413, "The submitted data is too large.");
          }
          const joined = new Uint8Array(data.length + value.length);
          joined.set(data);
          joined.set(value, data.length);
          data = joined;
        }
      try {
        body = JSON.parse(new TextDecoder().decode(data));
      } catch {
        throw new ApiError(400, "The submitted data could not be read.");
      }
      if (!body || typeof body !== "object" || Array.isArray(body))
        throw new ApiError(400, "Invalid form data.");
    }
    if (method === "POST" && ["/api/register", "/api/login"].includes(route)) {
      const email = string(body.email).toLowerCase();
      const password = typeof body.password === "string" ? body.password : "";
      if (
        !email ||
        !/^[^\s@]+@(?:[a-z0-9-]+\.)*uncp\.edu$/.test(email) ||
        password.length > 128 ||
        password.length < 1
      )
        throw new ApiError(
          400,
          "Enter a valid UNCP email address and password.",
        );
      await rateLimit(request, db, email);
      let member: Member | null = null;
      if (route === "/api/register") {
        const firstName = string(body.firstName, 50);
        const lastName = string(body.lastName, 50);
        if (!firstName || !lastName || /[\p{Cc}<>]/u.test(firstName + lastName))
          throw new ApiError(
            400,
            "Enter your first and last name (up to 50 characters each).",
          );
        if (password.length < 10)
          throw new ApiError(400, "Use a password with 10–128 characters.");
        if (body.accepted !== true)
          throw new ApiError(
            400,
            "Please acknowledge the account information before continuing.",
          );
        const hash = await hashPassword(password);
        try {
          member = await db
            .prepare(
              "INSERT INTO members (first_name, last_name, email, password_hash, major, graduation_year, bio, created_at) VALUES (?, ?, ?, ?, '', '', '', ?) RETURNING *",
            )
            .bind(firstName, lastName, email, hash, now())
            .first<Member>();
        } catch (error) {
          if (String(error).toLowerCase().includes("unique"))
            throw new ApiError(
              409,
              "An account already uses this email. Please sign in instead.",
            );
          throw error;
        }
      } else {
        member = await db
          .prepare("SELECT * FROM members WHERE email = ?")
          .bind(email)
          .first<Member>();
        const stored =
          member?.password_hash ||
          `pbkdf2-sha256$${ITERATIONS}$${"0".repeat(32)}$${"0".repeat(64)}`;
        const correct = await verifyPassword(password, stored);
        if (!member || !correct)
          throw new ApiError(401, "The email or password is incorrect.");
      }
      if (!member) throw new ApiError(500, "The account could not be created.");
      const fresh = await newSession(request, db, member.id);
      return json(
        { member: publicMember(member), csrf: fresh.csrf },
        route === "/api/register" ? 201 : 200,
        { "Set-Cookie": fresh.header },
      );
    }
    if (!session) throw new ApiError(401, "Please sign in to continue.");
    if (mutation && request.headers.get("x-csrf-token") !== session.csrf)
      throw new ApiError(
        403,
        "Your form has expired. Reload the page and try again.",
      );
    if (route === "/api/logout" && method === "POST") {
      await db
        .prepare("DELETE FROM sessions WHERE token_hash = ?")
        .bind(session.token_hash)
        .run();
      return json({ ok: true }, 200, { "Set-Cookie": cookie(request, "", 0) });
    }
    if (route === "/api/dashboard" && method === "GET") {
      const [rsvpResult, bookmarkResult] = await db.batch([
        db
          .prepare(
            "SELECT event_id FROM rsvps WHERE member_id = ? ORDER BY created_at",
          )
          .bind(session.member_id),
        db
          .prepare(
            "SELECT resource_id FROM bookmarks WHERE member_id = ? ORDER BY created_at",
          )
          .bind(session.member_id),
      ]);
      return json({
        rsvps: rsvpResult.results.map(
          (r) => (r as { event_id: string }).event_id,
        ),
        bookmarks: bookmarkResult.results.map(
          (r) => (r as { resource_id: string }).resource_id,
        ),
      });
    }
    if (route === "/api/profile" && method === "PATCH") {
      const firstName = string(body.firstName, 50);
      const lastName = string(body.lastName, 50);
      const major = string(body.major, 100);
      const graduationYear = string(body.graduationYear, 4);
      const bio = string(body.bio, 400);
      if (!firstName || !lastName || /[\p{Cc}<>]/u.test(firstName + lastName))
        throw new ApiError(400, "Enter a valid first and last name.");
      if (
        typeof body.bio !== "string" ||
        body.bio.length > 400 ||
        typeof body.major !== "string" ||
        body.major.length > 100
      )
        throw new ApiError(
          400,
          "Keep your major under 100 characters and bio under 400 characters.",
        );
      if (
        typeof body.graduationYear !== "string" ||
        body.graduationYear.length > 4 ||
        (graduationYear &&
          (!/^\d{4}$/.test(graduationYear) ||
            Number(graduationYear) < 2020 ||
            Number(graduationYear) > 2100))
      )
        throw new ApiError(400, "Enter a graduation year from 2020 to 2100.");
      const member = await db
        .prepare(
          "UPDATE members SET first_name = ?, last_name = ?, major = ?, graduation_year = ?, bio = ? WHERE id = ? RETURNING *",
        )
        .bind(
          firstName,
          lastName,
          major,
          graduationYear,
          bio,
          session.member_id,
        )
        .first<Member>();
      if (!member) throw new ApiError(404, "Member profile not found.");
      return json({ member: publicMember(member) });
    }
    if (
      route.startsWith("/api/rsvps/") &&
      ["POST", "DELETE"].includes(method)
    ) {
      const id = route.split("/").pop();
      const event = events.find((e) => e.id === id);
      if (!event) throw new ApiError(404, "Event not found.");
      if (method === "POST") {
        if (new Date(event.date).getTime() <= Date.now())
          throw new ApiError(400, "This sample event has already started.");
        await db
          .prepare(
            "INSERT OR IGNORE INTO rsvps (member_id, event_id, created_at) VALUES (?, ?, ?)",
          )
          .bind(session.member_id, id, now())
          .run();
      } else
        await db
          .prepare("DELETE FROM rsvps WHERE member_id = ? AND event_id = ?")
          .bind(session.member_id, id)
          .run();
      return json({ ok: true });
    }
    if (
      route.startsWith("/api/bookmarks/") &&
      ["POST", "DELETE"].includes(method)
    ) {
      const id = route.split("/").pop();
      if (!resources.some((r) => r.id === id))
        throw new ApiError(404, "Resource not found.");
      if (method === "POST")
        await db
          .prepare(
            "INSERT OR IGNORE INTO bookmarks (member_id, resource_id, created_at) VALUES (?, ?, ?)",
          )
          .bind(session.member_id, id, now())
          .run();
      else
        await db
          .prepare(
            "DELETE FROM bookmarks WHERE member_id = ? AND resource_id = ?",
          )
          .bind(session.member_id, id)
          .run();
      return json({ ok: true });
    }
    throw new ApiError(404, "This page could not be found.");
  } catch (error) {
    if (error instanceof ApiError)
      return json(
        { error: error.message },
        error.status,
        error.status === 429 ? { "Retry-After": "900" } : {},
      );
    console.error(
      "Chapter API error",
      error instanceof Error ? error.message : "Unknown error",
    );
    return json(
      { error: "Something went wrong. Please try again shortly." },
      500,
    );
  }
}
