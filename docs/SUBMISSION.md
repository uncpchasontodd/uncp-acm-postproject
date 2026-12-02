# Postproject submission

## Repository

https://github.com/uncpchasontodd/uncp-acm-postproject

## Website

https://uncp-acm-build-together.kindheartedbream16.chatgpt.site/

The chapter pages are publicly viewable. Member profiles and saved data require website authentication.

## Tools and AI use

React and TypeScript provide page components and forms. CSS supplies the responsive design. Vinext and Vite handle routing and production builds. Cloudflare Workers runs the backend, and D1 with Drizzle stores SQL records. The membership workflow builds on the concepts from the earlier PHP/MySQL projects; the earlier submissions were not modified.

ChatGPT with Codex assisted with planning, coding, tests, screenshots, and documentation. The student supplied the instructions and earlier submissions, clarified which files were instructions and which were submitted work, and requested "so now do this" with the postproject assignment screenshots. See TOOLS_AND_PROMPTS.md for the expanded disclosure.

## Screenshot status

Thirteen browser captures were created: twelve full-page page captures and a homepage viewport preview. A 16-page screenshot PDF was generated and visually checked. The dashboard capture shows the signed-out login requirement and contains no private member data.

The execution workspace disconnected before those files could be uploaded. The screenshots and PDF are not yet published in this repository. This requirement remains unfinished; the captured files must be recovered and uploaded before the assignment is fully ready to submit.

## Verification

TypeScript checks, the production build, and all 12 backend integration tests passed. Browser checks covered public pages, event and resource filters, empty search feedback, calendar download, and protected-action sign-in requirements. Authenticated account behavior is covered by integration tests rather than an authenticated browser capture.
