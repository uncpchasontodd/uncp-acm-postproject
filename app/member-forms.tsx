"use client";
import { useEffect, useState, type FormEvent } from "react";
import {
  Braces,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  Sparkles,
} from "lucide-react";
export type Member = {
  id: number;
  memberNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  major: string;
  graduationYear: string;
  bio: string;
  joinedAt: number;
};
export async function api<T = unknown>(
  path: string,
  options: RequestInit = {},
) {
  const response = await fetch(path, {
    credentials: "same-origin",
    ...options,
  });
  let result;
  try {
    result = (await response.json()) as T & { error?: string };
  } catch {
    throw new Error(
      "The service is temporarily unavailable. Please try again.",
    );
  }
  if (!response.ok)
    throw new Error(result.error || "Something went wrong. Please try again.");
  return result;
}
export function AuthPage({
  joining,
  member,
  onAuth,
}: {
  joining: boolean;
  member: Member | null;
  onAuth: (member: Member, csrf: string) => void;
}) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [show, setShow] = useState(false),
    [signedOut, setSignedOut] = useState(false);
  useEffect(
    () =>
      setSignedOut(
        new URLSearchParams(window.location.search).has("signedout"),
      ),
    [],
  );
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError("");
    setBusy(true);
    const password = String(form.get("password") || "");
    if (joining && password !== form.get("confirmPassword")) {
      setError("Your passwords don’t match.");
      setBusy(false);
      return;
    }
    try {
      const result = await api<{ member: Member; csrf: string }>(
        joining ? "/api/register" : "/api/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            firstName: form.get("firstName"),
            lastName: form.get("lastName"),
            email: form.get("email"),
            password,
            accepted: form.get("accepted") === "on",
          }),
        },
      );
      onAuth(result.member, result.csrf);
      const next =
        new URLSearchParams(window.location.search).get("next") || "";
      window.location.assign(
        /^\/(dashboard|resources|events(?:\/[a-z0-9-]+)?)$/.test(next)
          ? next
          : "/dashboard",
      );
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }
  if (member)
    return (
      <section className="container empty-state protected-state">
        <CheckCircle2 size={42} />
        <h1>
          You’re already
          <br />
          part of the space.
        </h1>
        <p>Signed in as {member.email}.</p>
        <a href="/dashboard" className="button button-dark">
          Open your dashboard
        </a>
      </section>
    );
  return (
    <section className="auth-layout container">
      <div className="auth-story">
        <p className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</p>
        <h1>
          {joining ? (
            <>
              A place for
              <br />
              your <span>“what if?”</span>
            </>
          ) : (
            <>
              Welcome
              <br />
              <span>back, builder.</span>
            </>
          )}
        </h1>
        <p>
          {joining
            ? "Meet people who share your curiosity. Find ideas worth exploring. Make your own space in computing."
            : "Your events, your saved resources, and your chapter community. Pick up where you left off."}
        </p>
        <div className="auth-benefits">
          <span>
            <CheckCircle2 size={20} />
            Save events to your calendar
          </span>
          <span>
            <CheckCircle2 size={20} />
            Build your own learning shelf
          </span>
          <span>
            <CheckCircle2 size={20} />
            Keep your member profile in one place
          </span>
        </div>
        <div className="auth-illustration" aria-hidden="true">
          <Braces size={88} />
          <span>
            your next
            <br />
            <b>chapter.</b>
          </span>
          <Sparkles size={32} />
        </div>
      </div>
      <div className="auth-form-card">
        <span className="tag">
          {joining ? "JOIN THE COMMUNITY" : "MEMBER SIGN IN"}
        </span>
        <h2>{joining ? "Let’s get you started." : "Good to see you again."}</h2>
        <p>
          {joining
            ? "Create your chapter website account."
            : "Sign in with your chapter website account."}
        </p>
        {signedOut && (
          <div className="form-success" role="status">
            You’ve been signed out.
          </div>
        )}
        <form onSubmit={submit}>
          {joining && (
            <div className="form-row">
              <label>
                First name
                <input
                  name="firstName"
                  autoComplete="given-name"
                  maxLength={50}
                  required
                />
              </label>
              <label>
                Last name
                <input
                  name="lastName"
                  autoComplete="family-name"
                  maxLength={50}
                  required
                />
              </label>
            </div>
          )}
          <label>
            UNCP email address
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@uncp.edu"
              maxLength={254}
              required
            />
          </label>
          <label>
            Password
            <div className="password-field">
              <input
                name="password"
                type={show ? "text" : "password"}
                autoComplete={joining ? "new-password" : "current-password"}
                minLength={joining ? 10 : undefined}
                maxLength={128}
                required
                aria-describedby={joining ? "password-hint" : undefined}
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            {joining && (
              <span className="field-hint" id="password-hint">
                Use 10–128 characters. A unique passphrase works well.
              </span>
            )}
          </label>
          {joining && (
            <>
              <label>
                Confirm password
                <input
                  name="confirmPassword"
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  minLength={10}
                  maxLength={128}
                  required
                />
              </label>
              <label className="checkbox-label">
                <input type="checkbox" name="accepted" required />
                <span>
                  I understand this creates a website account, separate from
                  national ACM membership. University email ownership is not
                  verified.
                </span>
              </label>
            </>
          )}
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <button
            className="button button-dark submit-button"
            type="submit"
            disabled={busy}
          >
            {busy ? (
              <>
                <LoaderCircle size={18} className="spin" />
                {joining ? "Creating your account…" : "Signing you in…"}
              </>
            ) : joining ? (
              "Create my account"
            ) : (
              "Sign in"
            )}
          </button>
        </form>
        <p className="auth-switch">
          {joining ? "Already have an account?" : "New around here?"}{" "}
          <a href={joining ? "/login" : "/join"}>
            {joining ? "Sign in" : "Create an account"}
          </a>
        </p>
        <p className="fine-print auth-fine-print">
          Student coursework website.{" "}
          {joining
            ? "Your profile is private to your account."
            : "Password reset by email is not enabled on this coursework site."}
        </p>
      </div>
    </section>
  );
}
export function ProfileForm({
  member,
  onSave,
}: {
  member: Member;
  onSave: (body: unknown) => Promise<void>;
}) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [saved, setSaved] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSaved(false);
    setBusy(true);
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await onSave(body);
      setSaved(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="profile-form dashboard-panel">
      <h2>Make it yours</h2>
      <p>Your interests are a good place to start.</p>
      <form onSubmit={submit}>
        <div className="form-row">
          <label>
            First name
            <input
              name="firstName"
              defaultValue={member.firstName}
              maxLength={50}
              required
            />
          </label>
          <label>
            Last name
            <input
              name="lastName"
              defaultValue={member.lastName}
              maxLength={50}
              required
            />
          </label>
        </div>
        <label>
          Your major
          <input
            name="major"
            defaultValue={member.major}
            placeholder="e.g. Computer Science"
            maxLength={100}
          />
        </label>
        <label>
          Graduation year
          <input
            name="graduationYear"
            defaultValue={member.graduationYear}
            placeholder="e.g. 2028"
            inputMode="numeric"
            pattern="[0-9]{4}"
            minLength={4}
            maxLength={4}
          />
        </label>
        <label>
          A little about you
          <textarea
            name="bio"
            defaultValue={member.bio}
            placeholder="What are you curious about?"
            rows={3}
            maxLength={400}
          />
          <span className="field-hint">Up to 400 characters.</span>
        </label>
        <p className="fine-print">Account email: {member.email}</p>
        {error && (
          <div role="alert" className="form-error">
            {error}
          </div>
        )}
        {saved && (
          <div role="status" className="form-success">
            Your profile has been saved.
          </div>
        )}
        <button className="button button-dark submit-button" disabled={busy}>
          {busy ? (
            <LoaderCircle size={17} className="spin" />
          ) : (
            <Check size={17} />
          )}
          Save profile
        </button>
      </form>
    </section>
  );
}
