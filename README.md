# UNCP ACM Chapter Website

A complete coursework website for the UNCP ACM Chapter. It carries the registration, login, session, and profile concepts from the earlier PHP/MySQL exercises into a React and TypeScript application with a persistent SQL database. The original submitted projects are unchanged and are not included in this repository.

![Homepage preview](docs/screenshots/00-home-preview.jpg)

## What works

- Responsive Home and Our Chapter pages, with official university source links.
- A searchable, filterable sample event calendar and four event detail pages.
- UNCP-email account registration, password verification, login, server-side sessions, and logout.
- A protected dashboard with private profile editing and a generated website member number.
- Persistent event RSVPs and cancellation, resource bookmarks, and saved-item dashboard lists.
- Downloadable `.ics` calendar files that identify the sample events.
- A searchable resource library, mobile navigation, visible keyboard focus, form feedback, and a not-found page.

The sample events are illustrative. Account creation does not verify university email ownership, university enrollment, or national ACM membership. There is no email delivery, password reset, public member directory, administrator console, or payment processing. Read [the security notes](docs/SECURITY.md) before reusing this as a real chapter service.

## Technology

React, TypeScript, HTML, CSS, Vinext, Vite, Cloudflare Workers, Cloudflare D1, Drizzle migrations, Web Crypto, and the Node.js test runner. Node.js 22.13 or newer is required; Node.js 24 is recommended for the test runner's built-in SQLite support. Development and test data are separate from the hosted database.

## Run locally

```sh
npm ci
npm run build
```

Initialize a **new local database once** with the committed migration:

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_silent_exiles.sql
```

Then run:

```sh
npm run dev
```

Open the Local URL printed by the server. `npm start` runs the built Worker locally instead of the development server. Both use `.wrangler/state`. Apply each subsequent migration once, in order, after rebuilding if bindings change. Do not replay an already applied migration.

Create your own website account with a UNCP-domain email address and a unique password of 10–128 characters. No default live accounts or credentials are supplied. Email is not sent or verified. Do not use a real university password.

## Check the implementation

```sh
npm run typecheck
npm test
npm run build
```

The tests execute the real API handler against SQLite using the generated schema. They cover registration, hash verification, duplicate accounts, invalid inputs, SQL injection attempts, session rotation and expiry, CSRF, account isolation, profile changes, RSVPs, bookmarks, calendar downloads, rate limits, and oversized requests. They do not substitute for testing the hosted Worker and browser interactions. See [test results](docs/TEST_RESULTS.md).

## Code tour

| Location                                    | Responsibility                                                                                        |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `app/chapter-app.tsx`                       | Page layouts, navigation, event and resource filters, dashboard rendering, RSVP and bookmark actions. |
| `app/member-forms.tsx`                      | Registration, login, password visibility, profile forms, and API response handling.                   |
| `app/globals.css`                           | Shared design, custom illustrations, responsive layouts, and accessibility styles.                    |
| `app/[[...slug]]/page.tsx`                  | Valid page routing and not-found handling.                                                            |
| `app/api/[[...route]]/route.ts`             | Connects HTTP API routes to the Worker database binding.                                              |
| `lib/api.ts`                                | Input validation, password hashing, sessions, authorization, and parameterized database queries.      |
| `lib/content.ts`                            | Editable sample events, resource links, and Eastern Time display formatting.                          |
| `db/schema.ts` and `drizzle/`               | Database schema and generated SQL migrations.                                                         |
| `tests/api.test.mjs`                        | Backend integration checks with isolated in-memory databases.                                         |
| `worker/`, `scripts/`, and `vite.config.ts` | Framework and hosting infrastructure from the supplied starter.                                       |
| `docs/`                                     | Tools and prompts disclosure, test results, security limits, and submission materials.                |

To add real chapter events, edit `lib/content.ts`, replace the illustrative dates and locations, and update the sample-content notices consistently. No real meeting schedule is invented here.

## Hosting and access

The project is prepared for a Cloudflare Worker with a D1 binding named `DB`. The Sites publication workflow reads `.openai/hosting.json`, applies committed migrations, and publishes the built app. The chapter pages are publicly viewable after owner approval. Protected member data still requires a chapter website account. An instructor can also run the GitHub source locally using the instructions above. GitHub Pages alone cannot run this backend.

Do not commit local runtime databases, `.env` files, session tokens, or passwords. The supplied ignore rules exclude runtime state and generated builds.

## Submission materials

Repository: https://github.com/uncpchasontodd/uncp-acm-postproject

Website: https://uncp-acm-build-together.kindheartedbream16.chatgpt.site/ (public chapter pages; member profiles require website login)

See [the tools and prompts write-up](docs/TOOLS_AND_PROMPTS.md), [security notes](docs/SECURITY.md), and [test results](docs/TEST_RESULTS.md). The [submission text](docs/SUBMISSION.md) is included. The [screenshot gallery](docs/screenshots/README.md) contains twelve full-page page captures and a homepage viewport preview. The [screenshot PDF](docs/UNCP_ACM_Screenshots.pdf) collects them for review. The protected dashboard capture shows the signed-out login requirement.

The chapter description and listed contacts are based on the [official UNCP Mathematics and Computer Science department directory](https://www.uncp.edu/academics/colleges-and-schools/college-of-arts-and-sciences/mathematics-and-computer-science/index.html), checked December 1, 2026. Typography uses DM Sans and Space Grotesk with local system fallbacks; icons use Lucide. The code and event illustrations are built with HTML, CSS, and icons.
