# Account behavior and security limits

The final application uses parameterized SQL for every user-controlled value. It selects member data from the authenticated server session, never a member number supplied in the URL. React renders profile values as text, and no profile content is inserted as raw HTML.

Passwords are stored as PBKDF2-SHA256 derivations with a distinct cryptographically random 128-bit salt per account, 100,000 iterations, and a 256-bit output. Plaintext passwords are never stored. The algorithm and cost are stored with each hash. Verification compares equal-length derived outputs without an early-exit loop. Unknown-account login attempts perform the same derivation work.

The 100,000 iteration count respects the Cloudflare Workers WebCrypto limit. This is a coursework implementation, not a claim of production-grade identity management. A real chapter rollout should use a maintained identity provider with university email verification and password reset, and revisit password-hashing cost and abuse protections for the selected runtime.

Sessions use random 256-bit bearer tokens. Only SHA-256 token digests are stored in D1. Cookies are HttpOnly, SameSite=Lax, scoped to the site, and Secure on HTTPS. Login rotates the current browser session; logout revokes it in the database. Sessions expire after seven days. Authenticated writes require a matching server session CSRF token. All writes require a matching Origin and JSON content type. Request bodies are bounded to 8 KiB.

Authentication attempt counters limit both an IP window and an account window. The account limit is 12 attempts per 15-minute bucket and the IP limit is 40. These are basic protections; distributed abuse and intentional account lockouts need operational monitoring before real public use.

The site accepts UNCP-domain email addresses, but does not send mail or prove ownership, university enrollment, chapter approval, or national ACM membership. No password recovery, administrator console, payments, email notifications, or public member directory is implemented. These functions are not represented as working features.

The hosting access gate is separate from chapter website authentication. The chapter pages are now public with the owner's approval; website member profiles and saved data still require authentication. Instructors can visit the public chapter pages or run the GitHub source locally. Do not publish the coursework security-demonstration programs from Parts 1–3 as part of this site.

## References

- [Cloudflare Web Crypto](https://developers.cloudflare.com/workers/runtime-apis/web-crypto/)
- [Workers PBKDF2 iteration-limit discussion](https://github.com/cloudflare/workerd/issues/1346)
- [MDN PBKDF2 derivation](https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveBits)
- [Cloudflare D1 prepared statements](https://developers.cloudflare.com/d1/worker-api/prepared-statements/)
