# Heimdall
Infrastructure dependency intelligence — v1.1 public reference preview candidate.

Heimdall helps engineers learn common infrastructure connections, search product roles and ports, and export a draft firewall matrix. Quick Windows, RHEL VM and AAP execution checklists include conditional rows; select only applicable connections. AAP examples are conditional; actual execution environment or delegated task origin and configured API endpoints must be confirmed. The draft workbook has a PM Matrix with blank address fields, Engineering Detail joined by rule ID, and Instructions. It is a generic knowledge base, not an architecture inventory, scanning service or approval authority.

## Run
Open `docs/index.html` in a modern browser. The self-contained file also works offline. No backend, account, application analytics, runtime CDN or database is required by the application. Hosting providers may log visits. For approved sensitive workflows, download and use the HTML offline rather than entering data in the public instance.

## Build and test
Requires Node.js 20 or later. No dependency installation.
- `node scripts/build.mjs`
- `node tests/core.mjs`

`src/catalogue.json` is the source of truth; the build embeds it safely into the HTML template for offline use. Commit the generated HTML with the source.

## Data and security
All bundled entries are candidates with reference links, not validated firewall requirements. Product versions, configuration, direction and applicability require independent review. Never include confidential data, actual deployment topology, internal addresses, credentials, customer names, or organisation-specific workflows in the repo or its history. Do not submit real IP information to a public service; use approved local storage and tools.

## Release
CI validates the local build and core logic. It does not deploy. Public preview release is owner-authorized. General evidence and targeted exposure review are complete; exact deployment validation and independent security audit are not claimed. Prior v1.0 browser viewport and LibreOffice XLSX round-trip tests passed. The revised workbook layout needs native application review; physical-phone checks remain pending. For GitHub Pages, the intended publication root is `docs/`. Rollback uses a previously approved commit only.

No paid services required. No third-party license is asserted for vendor documentation; only references and short original descriptions are included. The original application and catalogue descriptions are released under the [MIT License](LICENSE). Vendor source documentation remains subject to its own rights and terms.
