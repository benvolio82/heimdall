# Heimdall
Infrastructure dependency intelligence — v1.5 engineering diagnosis candidate. Production release record: [v1.4](https://github.com/benvolio82/heimdall/pull/5), 96 conditional patterns.

Heimdall helps engineers learn common infrastructure connections, search product roles and ports, and export a draft firewall matrix. Quick Windows, RHEL VM and AAP execution checklists include conditional rows; select only applicable connections. AAP examples are conditional; actual execution environment or delegated task origin and configured endpoints must be confirmed. The draft workbook has a PM Matrix with blank address fields, Engineering Detail joined by rule ID, and Instructions. It is a generic knowledge base, not an architecture inventory, scanning service or approval authority.

## Run
Open `docs/index.html` in a modern browser. The self-contained file also works offline. No backend, account, application analytics, runtime CDN or database is required by the application. Hosting providers may log visits. For approved sensitive workflows, download and use the HTML offline rather than entering data in the public instance.

## Build and test
Requires Node.js 20 or later. No dependency installation.
- `node scripts/build.mjs`
- `node tests/core.mjs`

`src/catalogue.json` is the source of truth; the build embeds it safely into the HTML template for offline use. Commit the generated HTML with the source.

## Data and security
Bundled entries must have first-party product documentation that supports the stated port, transport, direction and product role or a clearly scoped conditional endpoint. Protocol standards alone and inferred deployment integrations are not catalogue evidence. All entries remain candidates, not validated firewall requirements. Catalogue expansion is frozen pending owner approval. Product versions, configuration, direction and applicability require independent review. Never include confidential data, actual deployment topology, internal addresses, credentials, customer names, or organisation-specific workflows in the repo or its history. Do not submit real IP information to a public service; use approved local storage and tools.

## Release
CI validates the local build and core logic. It does not deploy. Public preview release is owner-authorized. Official-source gate staged for review; exact deployment validation and independent security audit are not claimed. Prior v1.0 browser viewport and LibreOffice XLSX round-trip tests passed. The revised workbook layout needs native application review; physical-phone checks remain pending. For GitHub Pages, the intended publication root is `docs/`. Rollback uses a previously approved commit only.

No paid services required. No third-party license is asserted for vendor documentation; only references and short original descriptions are included. The original application and catalogue descriptions are released under the [MIT License](LICENSE). Vendor source documentation remains subject to its own rights and terms.


### v1.2 review candidate
Adds two generic RFC syslog transport examples and HTTPS evidence links. Protocol evidence is distinct from product evidence. Local review only; production approval and browser validation pending.

Requirement labels are local planning assessments, not approval. Bundled examples are Conditional; legacy imports are Unassessed. Draft Excel groups exact role/zone/port/transport matches only and retains contributing records in Engineering Detail. Review overlapping ranges and real IPs locally.

On narrow screens the dependency map becomes a scrollable list of direct peers with direction and ports. Tap a peer to refocus; desktop retains the graph.

### v1.3 — potential impact paths
Select a component and expand Potential impact analysis. Incoming and outgoing connections are shown separately; at most 60 possible two-step role-and-zone paths are listed. The analysis uses the entire current pack, not active search filters. Unknown zones are labelled unconfirmed; different zones are not bridged. Paths are illustrative hypotheses, not proven causal dependencies. No new catalogue rows or export changes.

### v1.4 — export all rules
Use Export all rules (Excel) to include every connection in the current pack, independent of focus, filters or selected rules. The existing selected export and verified-only CSV are unchanged. All-rule export uses the same draft workbook, blank IP fields and approval safeguards; it does not approve or alter any record.

### v1.5 — engineering diagnosis (candidate)
Search the existing register by product, port, possible use case or a generic error phrase/code (e.g. `Windows tenant VM NXDOMAIN`, `AAP execution node WinRM Read timed out`, `GitLab Runner x509`, `18456`). Error matches open Impact & Diagnosis; the five short sections cover impact, source-backed example, first check from the initiating component, interpretation and escalation. Advanced references remain expandable. Generic socket errors are not guaranteed product-specific logs. Unlisted errors are not ruled out; never paste confidential logs or actual host identifiers in the public instance.

All 96 existing connections have one or more generic planning labels (VM Creation, Day-2, Platform Operations, Supporting Services). Imported/edited connections whose reference identity changes are unclassified until assessed locally; labels never approve connectivity. The existing selected/all draft workbook and verified-only CSV add Use Case, without changing grouping or eligibility. Grouped rows show the union of contributing labels; individual Engineering Detail rows retain each record. No catalogue expansion, new button, AI integration, new runtime requests or actual topology. Native Excel/physical-device checks remain separate.
