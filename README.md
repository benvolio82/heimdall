# Heimdall
Infrastructure dependency intelligence — public reference preview.

Heimdall helps engineers learn common infrastructure connections, search product roles and ports, and export a draft firewall matrix. It is a generic knowledge base, not an architecture inventory, scanning service or approval authority.

## Run
Open `docs/index.html` in a modern browser. The self-contained file also works offline. No backend, account, analytics, runtime CDN or database is required by the application.

## Build and test
Requires Node.js 20 or later. No dependency installation.
- `node scripts/build.mjs`
- `node tests/core.mjs`

`src/catalogue.json` is the source of truth; the build embeds it safely into the HTML template for offline use. Commit the generated HTML with the source.

## Data and security
All bundled entries are candidates with reference links, not validated firewall requirements. Product versions, configuration, direction and applicability require independent review. Never include confidential data, actual deployment topology, internal addresses, credentials, customer names, or organisation-specific workflows in the repo or its history. Do not submit real IP information to a public service; use approved local storage and tools.

## Release
CI validates the local build and core logic. It does not deploy. Public visibility and Pages must be approved separately after content, evidence, security, browser/mobile and native Excel review. For GitHub Pages, the intended publication root is `docs/`. Rollback uses a previously approved commit only.

No paid services required. No third-party license is asserted for vendor documentation; only references and short original descriptions are included. Project licensing is pending owner decision.
