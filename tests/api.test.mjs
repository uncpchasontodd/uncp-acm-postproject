import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync } from "node:fs";
import { handleApi, hashPassword, verifyPassword } from "../lib/api.ts";

// Execute the real generated SQL and real request handler against SQLite.
// This adapter only translates the small D1 statement interface used by the app.
function database() {
  const sql = new DatabaseSync(":memory:");
  sql.exec("PRAGMA foreign_keys=ON");
  for (const file of readdirSync(new URL("../drizzle/", import.meta.url))
    .filter((f) => f.endsWith(".sql"))
    .sort())
    sql.exec(
      readFileSync(new URL("../drizzle/" + file, import.meta.url), "utf8"),
    );
  const wrap = (query, args = []) => ({
    bind(...values) {
      return wrap(query, values);
    },
    async first() {
      return sql.prepare(query).get(...args) || null;
    },
    async run() {
      sql.prepare(query).run(...args);
      return { success: true };
    },
    async all() {
      return { results: sql.prepare(query).all(...args), success: true };
    },
  });
  return {
    sql,
    prepare: wrap,
    async batch(items) {
      sql.exec("BEGIN");
      try {
        const output = [];
        for (const statement of items) output.push(await statement.all());
        sql.exec("COMMIT");
        return output;
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
    },
  };
}
function client(db) {
  let cookie = "",
    csrf = "";
  return {
    async request(path, method = "GET", body = {}, extra = {}) {
      const headers = { origin: "https://chapter.test", ...extra };
      if (method !== "GET") headers["content-type"] = "application/json";
      if (cookie) headers.cookie = cookie;
      if (csrf) headers["x-csrf-token"] = csrf;
      Object.assign(headers, extra);
      const response = await handleApi(
        new Request("https://chapter.test" + path, {
          method,
          headers,
          ...(method === "GET" ? {} : { body: JSON.stringify(body) }),
        }),
        db,
      );
      const set = response.headers.get("set-cookie");
      if (set) cookie = set.split(";")[0];
      let data;
      if (response.headers.get("content-type")?.includes("application/json")) {
        data = await response.json();
        if (data.csrf) csrf = data.csrf;
      } else data = await response.text();
      return { status: response.status, data, headers: response.headers };
    },
    get cookie() {
      return cookie;
    },
    get csrf() {
      return csrf;
    },
  };
}
const signup = {
  firstName: "Morgan",
  lastName: "Student",
  email: "morgan@uncp.edu",
  password: "Curiosity-and-code-2026",
  accepted: true,
};

test("passwords use unique salts; incorrect passwords are rejected", async () => {
  const a = await hashPassword("example-passphrase"),
    b = await hashPassword("example-passphrase");
  assert.notEqual(a, b);
  assert.ok(await verifyPassword("example-passphrase", a));
  assert.equal(await verifyPassword("wrong", a), false);
  assert.equal(
    await verifyPassword("example-passphrase", "SHA1-example"),
    false,
  );
});
test("registration persists a normalized account without exposing its hash", async () => {
  const db = database(),
    c = client(db);
  const r = await c.request("/api/register", "POST", {
    ...signup,
    email: "Morgan@UNCP.edu",
  });
  assert.equal(r.status, 201);
  assert.equal(r.data.member.email, "morgan@uncp.edu");
  assert.equal(r.data.member.password_hash, undefined);
  assert.match(r.headers.get("set-cookie"), /HttpOnly; SameSite=Lax/);
  assert.match(r.headers.get("set-cookie"), /Secure/);
  assert.equal(
    (await c.request("/api/session")).data.member.firstName,
    "Morgan",
  );
  assert.match(
    db.sql.prepare("SELECT password_hash FROM members").get().password_hash,
    /^pbkdf2-sha256\$100000\$/,
  );
});
test("registration rejects duplicates, short passwords, foreign email, and missing consent", async () => {
  const c = client(database());
  assert.equal((await c.request("/api/register", "POST", signup)).status, 201);
  assert.equal(
    (
      await c.request("/api/register", "POST", {
        ...signup,
        email: "MORGAN@uncp.edu",
      })
    ).status,
    409,
  );
  assert.equal(
    (
      await c.request("/api/register", "POST", {
        ...signup,
        email: "other@uncp.edu",
        password: "short",
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await c.request("/api/register", "POST", {
        ...signup,
        email: "morgan@example.com",
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await c.request("/api/register", "POST", {
        ...signup,
        email: "other@uncp.edu",
        accepted: false,
      })
    ).status,
    400,
  );
});
test("login verifies credentials, prevents injection, and rotates the current session", async () => {
  const db = database(),
    c = client(db);
  await c.request("/api/register", "POST", signup);
  const old = c.cookie;
  assert.equal(
    (
      await c.request("/api/login", "POST", {
        email: signup.email,
        password: "' OR 1=1 --",
      })
    ).status,
    401,
  );
  assert.equal(
    (
      await c.request("/api/login", "POST", {
        email: "'or'1'='1@uncp.edu",
        password: signup.password,
      })
    ).status,
    401,
  );
  assert.equal((await c.request("/api/login", "POST", signup)).status, 200);
  assert.notEqual(c.cookie, old);
  const stale = await handleApi(
    new Request("https://chapter.test/api/dashboard", {
      headers: { cookie: old },
    }),
    db,
  );
  assert.equal(stale.status, 401);
});
test("anonymous and cross-origin writes fail; CSRF is required for signed-in writes", async () => {
  const db = database(),
    c = client(db);
  assert.equal((await c.request("/api/dashboard")).status, 401);
  assert.equal(
    (
      await c.request("/api/register", "POST", signup, {
        origin: "https://evil.test",
      })
    ).status,
    403,
  );
  await c.request("/api/register", "POST", signup);
  assert.equal(
    (
      await c.request(
        "/api/rsvps/web-workshop",
        "POST",
        {},
        { "x-csrf-token": "wrong" },
      )
    ).status,
    403,
  );
  assert.deepEqual((await c.request("/api/dashboard")).data.rsvps, []);
});
test("RSVPs are idempotent, cancelable, and isolated by the server session", async () => {
  const db = database(),
    a = client(db),
    b = client(db);
  await a.request("/api/register", "POST", signup);
  await b.request("/api/register", "POST", {
    ...signup,
    email: "second@uncp.edu",
  });
  assert.equal(
    (await a.request("/api/rsvps/web-workshop", "POST")).status,
    200,
  );
  await a.request("/api/rsvps/web-workshop", "POST");
  assert.deepEqual((await a.request("/api/dashboard")).data.rsvps, [
    "web-workshop",
  ]);
  assert.deepEqual(
    (await b.request("/api/dashboard?memberId=1")).data.rsvps,
    [],
  );
  await b.request("/api/rsvps/web-workshop", "DELETE", { memberId: 1 });
  assert.deepEqual((await a.request("/api/dashboard")).data.rsvps, [
    "web-workshop",
  ]);
  await a.request("/api/rsvps/web-workshop", "DELETE");
  assert.deepEqual((await a.request("/api/dashboard")).data.rsvps, []);
  assert.equal((await a.request("/api/rsvps/unknown", "POST")).status, 404);
});
test("profile updates cannot change another account or the account email", async () => {
  const db = database(),
    a = client(db),
    b = client(db);
  await a.request("/api/register", "POST", signup);
  await b.request("/api/register", "POST", {
    ...signup,
    email: "second@uncp.edu",
  });
  const result = await b.request("/api/profile", "PATCH", {
    memberId: 1,
    firstName: "Second",
    lastName: "Student",
    email: "hijack@uncp.edu",
    major: "Computer Science",
    graduationYear: "2028",
    bio: "I enjoy building web apps.",
  });
  assert.equal(result.status, 200);
  assert.equal(result.data.member.email, "second@uncp.edu");
  assert.equal(
    (await a.request("/api/session")).data.member.firstName,
    "Morgan",
  );
  assert.equal(
    (
      await b.request("/api/profile", "PATCH", {
        firstName: "<script>",
        lastName: "Student",
        major: "",
        graduationYear: "",
        bio: "",
      })
    ).status,
    400,
  );
});
test("saved resources persist and can be removed", async () => {
  const c = client(database());
  await c.request("/api/register", "POST", signup);
  await c.request("/api/bookmarks/mdn", "POST");
  assert.deepEqual((await c.request("/api/dashboard")).data.bookmarks, ["mdn"]);
  await c.request("/api/bookmarks/mdn", "DELETE");
  assert.deepEqual((await c.request("/api/dashboard")).data.bookmarks, []);
  assert.equal((await c.request("/api/bookmarks/unknown", "POST")).status, 404);
});
test("logout invalidates the server session and expired sessions cannot read profiles", async () => {
  const db = database(),
    c = client(db);
  await c.request("/api/register", "POST", signup);
  const old = c.cookie;
  assert.equal((await c.request("/api/logout", "POST")).status, 200);
  assert.equal(
    (
      await handleApi(
        new Request("https://chapter.test/api/dashboard", {
          headers: { cookie: old },
        }),
        db,
      )
    ).status,
    401,
  );
  await c.request("/api/login", "POST", signup);
  db.sql.exec("UPDATE sessions SET expires_at=1");
  assert.equal((await c.request("/api/session")).data.member, null);
});
test("calendar downloads identify sample events and include UTC dates", async () => {
  const c = client(database()),
    r = await c.request("/api/calendar/web-workshop");
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type"), /text\/calendar/);
  assert.match(r.data, /SUMMARY:\[SAMPLE EVENT\]/);
  assert.match(r.data, /DTSTART:20270121T223000Z/);
  assert.ok(r.data.endsWith("END:VCALENDAR\r\n"));
});
test("account rate limiting rejects repeated password guesses", async () => {
  const c = client(database());
  for (let i = 0; i < 12; i++)
    assert.equal((await c.request("/api/login", "POST", signup)).status, 401);
  const last = await c.request("/api/login", "POST", signup);
  assert.equal(last.status, 429);
  assert.equal(last.headers.get("retry-after"), "900");
});
test("oversized JSON bodies are rejected before they can change data", async () => {
  const c = client(database());
  await c.request("/api/register", "POST", signup);
  assert.equal(
    (await c.request("/api/profile", "PATCH", { bio: "x".repeat(9000) }))
      .status,
    413,
  );
});
