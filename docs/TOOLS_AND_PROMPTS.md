# Tools and AI assistance

This post-project extends the membership workflow explored in Project Parts 1–3 into a complete UNCP ACM chapter website. The earlier submitted ZIP files and assignment DOCX files were used as reference material. Those submissions were not modified or uploaded with this new project.

## Tools and their use

| Tool or technology             | How it was used                                                                                                                                              |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| ChatGPT with Codex             | Reviewed the supplied requirements and previous work; planned pages; generated and refined the frontend, backend, database schema, tests, and documentation. |
| React and TypeScript           | Built reusable page components, forms, filters, and the member dashboard with typed data.                                                                    |
| HTML and CSS                   | Created semantic pages, the black and gold visual design, responsive layouts, custom code illustrations, keyboard focus styles, and mobile navigation.       |
| Vinext and Vite                | Provided application routing, React rendering, a development workflow, and production bundling for Cloudflare Workers.                                       |
| Cloudflare Workers             | Ran server-side registration, login, session checks, profile updates, RSVPs, bookmarks, and calendar downloads.                                              |
| Cloudflare D1 and Drizzle      | Stored members, sessions, RSVPs, bookmarks, and login attempt counters; generated the committed SQL migration.                                               |
| Web Crypto                     | Generated random salts and session tokens; derived password hashes with PBKDF2-SHA256; hashed session tokens before database storage.                        |
| Node.js test runner and SQLite | Ran API integration tests against the actual request handler and generated SQL schema.                                                                       |
| Git and GitHub                 | Version control and the repository required for submission.                                                                                                  |
| Browser inspection             | Checked rendered pages and account interactions and captured website screenshots. See TEST_RESULTS.md for the observed scope.                                |
| Sites hosting                  | Published the application with a persistent SQL database. The initial preview was private; the owner later approved public chapter pages. Member data remains protected.                                                                 |

## Prompts and inputs

The student supplied the post-project assignment screenshot, the web-development technology chart, the Part 1–3 instructions and submitted ZIP files, and the preproject instructions and submitted PDF. The student clarified: “the docx are the instructions for each zip file and the screenshot is the instruction for preproject and the PDF is what i submitted for preproject.”

The final implementation request was: “so now do this,” accompanied by the post-project assignment and technology chart.

The following implementation briefs summarize how the AI interpreted and carried out that request. They are summaries of the assistant’s work, not additional messages claimed to have been typed by the student:

1. Build a professional UNCP ACM chapter website using the earlier registration, login, session, and profile workflow as background.
2. Add Home, Our Chapter, Events, event details, Resources, Join, Sign In, Member Dashboard, and a not-found page. Clearly identify illustrative event content.
3. Implement persistent accounts, session-based access control, profile edits, event RSVPs, resource bookmarks, and calendar downloads.
4. Use parameterized SQL, salted password derivation, random server sessions, origin checks, CSRF tokens, input limits, and authentication rate limits.
5. Test account and data flows, check responsive pages, capture screenshots, and prepare the code and submission documentation.

## Student review before submitting

Read the code tour in README.md and the limits in SECURITY.md. Run the app, create your own website account, and try the main flows. Make sure you can explain the generated code and adjust this disclosure if you make further changes. This document describes AI assistance; it does not claim the student independently wrote or already reviewed the generated implementation.
