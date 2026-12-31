---
"gh-issue-kit": minor
---

Upgrade to Node.js 26.15.1 or later before installing this release. The minimum supported Node.js version has increased from 20 to 26.15.1.

Update dependencies to resolve all 33 vulnerabilities reported by `pnpm audit`.

Replace Commander with Gunshi for CLI argument parsing. Existing commands, aliases, and flags remain available. Help and error messages now use Gunshi's formatting.
