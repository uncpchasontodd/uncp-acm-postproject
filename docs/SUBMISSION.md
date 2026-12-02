# Postproject submission

## Repository

https://github.com/uncpchasontodd/uncp-acm-postproject

## Website

https://uncp-acm-build-together.kindheartedbream16.chatgpt.site/

The chapter pages are publicly viewable. Member profiles, RSVPs, bookmarks, and profile changes require a website account and server-side session.

## Screenshots

The [screenshot gallery](screenshots/README.md) includes full-page captures of Home, Our Chapter, Events, all four event detail pages, Resources, Join, Sign In, the protected dashboard entry, and the not-found page. The [screenshot PDF](UNCP_ACM_Screenshots.pdf) collects the evidence in one document. The dashboard capture shows the sign-in requirement and contains no private member data.

## Short description of tools and AI use

The project uses React and TypeScript for page components and forms, CSS for responsive design, Vinext and Vite for routing and production builds, Cloudflare Workers for backend endpoints, and D1 with Drizzle migrations for persistent SQL data. It extends the membership concepts from the earlier PHP/MySQL exercises; the earlier submissions were not modified.

ChatGPT with Codex assisted with planning, page layouts, registration and login, sessions, profiles, RSVPs, saved resources, integration tests, screenshots, and documentation. The student supplied the course instructions and prior submissions, clarified which documents were instructions and which files were submitted work, and requested: "so now do this," with the post-project screenshots. The full disclosure and implementation briefs are in [Tools and Prompts](TOOLS_AND_PROMPTS.md).

## Verification

TypeScript checks, the production build, and all 12 backend integration tests passed. Browser checks covered the public pages, event and resource filters, an empty search state, calendar download, and sign-in requirements for protected actions. The dashboard's authenticated data flows are covered by the integration tests rather than a browser capture. See [Test Results](TEST_RESULTS.md) for the exact scope.
