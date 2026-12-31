# Heimdall
Infrastructure dependency intelligence — v2 preview. Baseline release: [SEPM database profiles](https://github.com/benvolio82/heimdall/pull/23), 104 generic catalogue records plus conditional derived architecture paths.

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

### P1 coverage and planning review (candidate)

The regression suite exercises all 20 product families together and verifies separate database placements, candidate-only records, unique path IDs and immutable selected scope. A stress case generated 907 paths / 1,049 transport-specific draft rows; this is a synthetic reference scenario, not a site inventory or completeness claim. The workbook retains selected products, deployment options, host baseline and platform categories in Instructions. Software relationships have a separate reference-version scope; installed builds remain unknown.

| Family | Remaining review boundaries |
| --- | --- |
| AAP | RPM 2.4 and RHEL containerised 2.6 profiles; operator/OpenShift, external DB HA, job-origin and execution mesh placement need separate review. |
| GitLab | Linux-package bundled or external PostgreSQL; distributed Redis, Gitaly, registry, runners and HA placement need validation. |
| Carbon Black | EDR sensor and server roles; validate release-specific distributed services, event forwarders and deployment choices. |
| Dynatrace | Managed cluster, ActiveGate, OneAgent; verify zone, cluster and configured integrations by release. |
| ServiceNow | MID Server only; verify configured instance, discovery target and credential integration. |
| Splunk | Forwarder, indexer, search, deployment roles; validate clustering, management, HEC and configured inputs. |
| Tenable | Security Center, scanners, managers and agents; verify scan targets and feed distribution. |
| Nutanix | Prism and cluster reference; validate hypervisor/storage, replication, witness and management boundaries. |
| OpenShift | Cluster roles, API, node and ingress candidates; confirm installer, CNI, registry, operators and external dependencies. |
| WSUS | WID, local SQL, remote SQL; verify upstream sync, authentication, actual SQL listener and supported restrictions. |
| SolarWinds | Separate SQL reference; validate polling engines, optional web roles, monitored protocols and HA. |
| SEPM | Five database presets; validate SQL HA, replication, agents and management server list. |
| Veritas NetBackup | Primary/media/client references; validate storage, deduplication, appliance and workload-specific connectivity. |
| CyberArk | Core and optional PAM roles; target connectors, PTA ingestion, and hardened-role services require review. |
| Keycloak / SSO | Proxy, cache, PostgreSQL/MS SQL alternatives; other supported DB engines and cache strategies need review. |
| Microsoft CA | Enrollment/publishing options; offline Root CA does not imply connectivity. Verify CRL/AIA and enrollment placement. |
| Microsoft IIS | HTTP(S) listener reference; site bindings, app pools, reverse proxy and app backends are local configuration. |
| Microsoft SQL Server | Static listener and conditional Browser; instance-specific dynamic ports, HA and replication need validation. |
| Active Directory | Directory service reference; domain join, replication and site-specific service placement need review. |
| DNS | Resolver reference; authoritative servers, forwarders, zone transfers and secure updates need review. |

Never interpret absent paths as no firewall requirement. Native Excel, physical-device checks and actual deployment validation remain separate. Next work: deepen evidence-backed functional mapping, exact software/component applicability (not vulnerability matching), selected-path diagnosis coverage and VM-role placement beyond AAP.

### P1.4 component review (candidate)

Use Software dependencies to search an exact component or curated alias (e.g. IIS, httpd, MS SQL, postgres, OpenSSL, kernel). Reverse lookup is across all product profiles, while selected product view retains its version scope. Results identify reference relationships and deployment alternatives, not confirmed installed packages or CVE verdicts. Open "What to verify for a CVE" for component-specific local checks and evidence links. Do not paste inventory, logs, credentials or private manifests into a public app. No CVE feed, package version comparator or live vulnerability assessment is added here.

Evidence examples:
- GitLab Linux package version manifest: https://docs.gitlab.com/administration/package_information/
- GitLab OpenSSL and FIPS exception: https://docs.gitlab.com/omnibus/settings/ssl/openssl_3/
- GitLab NGINX: https://docs.gitlab.com/omnibus/settings/nginx/
- OpenShift RHCOS RPM/release FAQ: https://github.com/openshift/os/blob/master/docs/faq.md
- Red Hat backporting: https://access.redhat.com/security/updates/backporting
- Keycloak distribution and advisories: https://www.keycloak.org/downloads and https://github.com/keycloak/keycloak/security/advisories

Existing reference links may describe architecture or candidate component roles rather than exact release-level inventories. Treat entries as leads to validate; missing results do not clear a CVE or rule out an installed component.

### Package-to-product screening

Search a component name (IIS, MS SQL, OpenSSL) or a known RPM name (openssl-libs, sqlite-libs, kernel, httpd). Auto mode can return both component reference and separate host/image candidates. Use explicit **Any RHEL RPM name · host review** for an RPM not in the curated starter list; this is a screening question, not proof it exists in RHEL or is installed. Every reverse lookup lists all 20 families with component reference, host/image candidate, or no reference (not a CVE clearance). SQL alone is ambiguous; choose the exact engine.

For RHEL host screening use local RPM package/build evidence and Red Hat's CVE/RHSA, accounting for backports. For RHCOS use node release/image evidence and the applicable OpenShift advisory. Software-only Excel includes the review scope and every family disposition in Instructions. No ports are added, and no versions/inventory are collected. Host profiles are generic reference assumptions, not vendor support certifications or an SBOM.

References: https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/8/html/package_manifest/baseos-repository ; https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/pdf/package_manifest/index ; https://access.redhat.com/security/cve/ ; https://access.redhat.com/security/updates/backporting ; https://github.com/openshift/os/blob/master/docs/faq.md
