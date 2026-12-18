# Giscus setup

Comments are backed by the Announcements category in the public portfolio repository. giscus is installed for that repository and no secret is needed in the site. To migrate repositories, enable Discussions, scope the giscus installation to the new repository, then copy the repository and category IDs from https://giscus.app into `comments-config.js`.

Each article uses strict `specific` mapping with the immutable term `blog/<slug>`. Do not use `pathname`: all articles share `/` and differ in the hash. The term is independent of interface language, page title, and cache query parameters. Language and theme are passed to Giscus, and theme changes update the iframe via its documented postMessage API.

Verify two distinct articles show separate discussions, theme/language changes, and GitHub sign-in before announcing comments are live. Posting a test comment requires explicit user authorization.
