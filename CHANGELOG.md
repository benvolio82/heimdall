# Changelog

## P1.4 prerequisite build recovery (staged, 2027-01-02)
- Regenerate the standalone offline HTML from the existing prerequisite source and frozen 104-record catalogue; deterministic repeated builds match.
- Add regression checks for AAP release scope, Tenable Security Center RPM matching, evidence coverage, unknown image baseline and separate Excel review (no firewall rules generated).
- Local core regression passed. Local browser execution blocked by missing Chromium binary; exact-head CI/browser evidence remains required. No production changes.

## P1.4 expanded package-to-product screening (staged)
- Support curated common RHEL RPM names and an explicit any-RPM host screening mode. Distinguish installed-component evidence from hypothetical RHEL host and RHCOS node-image exposure; no package presence is assumed.
- Show a review disposition for all 20 product families, including unknown/no reference, and explicit IIS/SQL product identity as well as consuming products. Windows roles and Nutanix appliances are not inferred to use RHEL.
- Export review coverage and verification guidance separately from draft firewall rules; reject ambiguous or unsafe package identifiers.

## P1.4 component evidence and applicability guidance (staged)
- Reverse lookup supports exact component/product names and curated aliases, with both AAP release profiles searched independently of the selected architecture. Unknown names and CVE identifiers do not generate speculative matches.
- Add GitLab bundled OpenSSL (FIPS OS exception), bundled NGINX, OpenShift RHCOS kernel and Keycloak Quarkus reference relationships from official sources. No package presence or installed version inferred.
- Add per-relationship verification guidance, evidence scope, local-version verification and advisory links; export them in the separate software worksheet. No automated CVE verdict or new firewall paths.
- Preserve offline operation, existing catalogue and public/private boundary.

## P1 matrix scope and database profiles (staged)
- Add map-adjacent presets for GitLab, WSUS, Keycloak and SolarWinds. Keep same-host dependencies separate from firewall arrows; SolarWinds production reference uses separate SQL.
- Capture product, topology, OS reference, functional and platform scope in Excel Instructions. Test all 20 families together; preserve generic draft boundaries.
- Add version scope to software relationships and distinguish GitLab bundled/external PostgreSQL. Bring existing Impact & Diagnosis into selected architecture paths.
- Document per-family review gaps; no new catalogue records or claims of complete coverage. Local stress and independent XLSX checks passed; browser CI required.

## SEPM database architecture presets (staged)
- List five selectable database reference presets next to the map, including bundled Express, co-located separately installed SQL, dedicated external SQL, two managers sharing SQL, and two replication sites with their own external SQL. The default bundled placement stays a generic reference; no installed topology inferred.
- Display Microsoft SQL Server explicitly, including same-host software dependency (not a firewall arrow). Local SQL Express TCP 2638 is a local listener reference only; external TCP 1433 is conditional.
- Keep optional replication independent from same-site failover. Selecting a preset resets the SEPM options; SQL-level HA is not inferred. Include selected database placement in draft Excel and retain all alternatives in software reference sheet.
- Regenerate offline HTML and validate unchanged 104-entry reference catalogue, local/external exports and mobile controls.

## Identity and certificate services (staged)
- Add candidate CyberArk Vault, PVWA, CPM, PSM, optional DR, CCP, HTML5, PTA and LDAPS paths; exclude hardened Vaults and appliances from automatic common-agent baselines. Target connectors and PTA ingestion remain review gaps.
- Add Keycloak / SSO direct HTTPS, optional reverse proxy, separate PostgreSQL or MS SQL, cache clustering, LDAPS and private management listener profiles. Unknown or co-located database placement does not imply a supported production database.
- Extend Microsoft CA with optional separate enrollment web host DCOM, HTTP CRL and OCSP paths; no inferred offline Root CA connectivity.
- Reverse software search now includes CyberArk IIS/.NET and Keycloak Java/runtime/database options. These are generic reference relationships, not installed inventory or CVE applicability.
- Regenerate offline HTML; preserve 104 original candidate records and draft-only export status. Local core and independent XLSX parsing passed; real-browser CI pending.

## Deployment profiles and software dependencies (staged)
- Add independent opt-in topology controls for the 13 established product families, including WSUS database placement and SEPM database, same-site peer and replication choices. Product and Architecture exports respect selected options even in all-port mode; existing AAP VM placement planner retains its own role controls.
- Add generic Microsoft IIS, Microsoft CA (AD CS), Microsoft SQL Server, Active Directory and DNS product reference views. These are initial reference views, not complete vendor architectures.
- New Software dependencies view and reverse component search; evidence, role, conditional applicability and separate Excel worksheet. A local or bundled component never generates a firewall rule. Keycloak database alternatives are software-only references pending a full product profile.
- Preserve the 104 catalogue entries, candidate-only status and offline export boundary. No installed versions, private topology or confirmed CVE applicability.
- Local core regression and independent XLSX parsing pass; GitHub Actions browser validation required because the local Chromium binary is unavailable.

## Standard product and agent names (staged)
- Show Veritas NetBackup in product selectors and role labels; identify Splunk Universal Forwarder, Carbon Black EDR Sensor, SEP Client, Nessus Agent, Dynatrace OneAgent and NetBackup Client explicitly on documented agent paths.
- Keep logical VM identity, catalogue, port direction and rule IDs unchanged. Draft Excel identifies agents in Purpose and uses human-readable NetBackup role labels. No new port records.

## GitLab database placement (staged)
- Default to the Linux package bundled PostgreSQL using a local socket. Hide separate database VM paths and associated VM services from functional, all-port and Architecture views and exports. Separate PostgreSQL remains an explicit optional profile. Other distributed GitLab roles remain conditional.
- Show database placement and evidence guidance in the draft workbook and workspace.

## Connected product maps (staged)
- Share functional component nodes across arrows for all non-AAP product families. Keep disconnected groups separate and retain port labels, direction, selection, existing AAP layout, and the grouped platform overlay. GitLab API is shown at the GitLab node only in the diagram.
- Add conditional separate PostgreSQL, Redis and Sidekiq service paths from official GitLab documentation. Review local socket and network deployment choices before requesting rules. Catalogue unchanged.

## AAP VM planner (staged)
- Start with a generic VM per AAP role, assign roles or replicas and keep 2.4 and 2.6 layouts separate. Review same-host paths outside the draft firewall matrix.
- Share RHEL service profiles across VMs and versions. Copy for exceptions, save or load generic service IDs offline. Placements last until reload.
- Include VM Inventory and Placement Review sheets with the existing draft matrices. Validate representative combinations on phone and desktop.

## Architecture Explorer (staged)
- Compare direct calls in either direction, with conditional AAP 2.4 and 2.6 integration examples and distinct GitLab webhook, project update and Runner origins.
- Select multiple products or a scenario. Add functional and VM service layers to the draft workbook independently of visual filtering. CyberArk covers CCP lookup only.
- Show partial coverage, evidence scope and assumptions. Generic API references do not establish a deployment. Preserve the offline catalogue and existing product view.

## Phone workspace (staged)
- Default to readable port paths at phone widths and expose the port/map switch without opening product filters. Preserve full diagram access, zoom and touch scrolling.
- Increase key tap targets, use 16px form fields on phones, and search roles, ports and purposes without changing export scope. Clear search and switch views independently.
- Validate fresh phone loads at 320, 390 and 430px, plus existing all-family responsive regressions.

## Diagram navigation (staged)
- Collapse and expand component groups by functional context or initiating component, and platform service category. Show visible path counts independently of firewall export scope.
- Zoom, fit width, drag to pan, use native touch scrolling and reset diagram navigation. Select an individual path from the labelled arrow, connection list or selector. Split highlighted shared-service paths into their individual VM direction.
- Preserve all functional and platform candidate counts, offline execution and existing workbook content.

## Functional connectivity (staged)
- Add 106 conditional paths across 13 product families, counting AAP 2.4 and 2.6 separately and both directions for Managed peers. The 104-record general register, impact explorer and custom replacement packs stay independent.
- Cover Dynatrace Managed internals and telemetry, Nutanix Prism registration, Calm guest checks and optional DR, OpenShift 4.20 bare-metal traffic, and Tenable management, logging and integration paths. Show context and evidence in the profile and draft workbook.
- Added roles assume separate hosts. Confirm actual role placement, transport, negotiated ports and enabled features. Cluster-internal paths are for peers only. External update access, host-specific custom rules and exhaustive topology discovery are excluded.

## Product platform overlays (staged)
- Extend optional services, VM focus, all-candidate diagrams and six-column Master Matrix exports to 12 additional families. Preserve separate product choices and exclude self-management overlays.
- Add Git client, Runner registry and Carbon Black EDR cluster paths. Keep version-specific AAP exports separate.
- Assume separate roles. RHEL profiles include hypothetical agent paths only. Windows profiles use WSUS. ServiceNow MID and NetBackup have switchable baselines. Nutanix and OpenShift use protocol defaults only. Check support, co-location, actual listeners and role ownership before requesting rules.
- Reference profiles supplement the generic register. Custom replacement packs retain their own data.

## Architecture workspace (staged)
- Start on the map with collapsible filters. Choose AAP 2.4 RPM on separate VMs or 2.6 containerised. The generic register and impact explorer remain independent of the versioned reference maps.
- Export the current view, all modelled candidates for one profile or both profiles together. Master Matrix uses the six use-case template fields. Profile-specific IDs separate identical paths. Check installer access, peer direction and alternatives before submission.
- Version profiles target distributed HTTPS deployments. Hybrid nodes, custom integrations, insecure web listeners and site-specific HA layouts require separate review. Replacement packs use their own records.
- Expand the map, choose functional and platform layers, and inspect an AAP role. Platform services are optional, with one RHEL VM assumed per role. Service selections apply across the profile.
- Keep DNS and AD choices separate. Add Dynatrace OneAgent and four NetBackup 10.4 PBX client directions, keeping the API reference separate. Use the active scope for draft export.
- 104 reference candidates, 112 transport rows. No tenant approval or configuration discovery.

## Network overview labels (staged)
- Show destination port and transport on each arrow. Separate parallel and reverse AAP paths, group identical inherited services with role counts, and retain per-role exports. Narrow screens can scroll the map horizontally.

## Port paths (staged)
- Show destination port and transport on each directional connection, including parallel and reverse flows. Preserve the network overview as an alternative. Stack paths vertically on narrow screens. No changes to the catalogue or export scope.

## 2.0 — Deployment intelligence (review candidate)
- Whole-family topology and directional connections for 13 product families; 100 generic reference candidates, including Dynatrace and ServiceNow MID Server. Coverage remains incomplete.
- AAP deployment scope optionally inherits selected RHEL shared-service rules across eight reference module roles, assuming separate VMs. No baseline rules enabled by default; confirm versions, alternatives and actual placement.
- Scoped draft Excel exports use the same connection set as the map. No inherited candidate is eligible for verified export.
- Browser regression covers family switching, repository direction, scoped download and mobile layout; generated HTML reproducibility and existing approval gates retained.

## 1.5 — Engineering diagnosis (review candidate)
- Add possible generic use cases to all existing 96 reference records without changing the catalogue.
- Search product plus known error phrases/codes; concise impact, error, first check, interpretation and escalation; advanced evidence expandable.
- Add Use Case to existing selected/all draft exports and verified-only CSV; grouping and approval gates unchanged.
- No new catalogue ports, AI, live diagnostics or private deployment data.

## 1.4 — Export all rules (review candidate)
- One-click draft Excel export of every connection in the current pack, with the count shown.
- Independent of active filters or selected rules; selected export and verified-only CSV preserved.
- Reuses the existing workbook generator; no new catalogue records or format changes.

## 1.3 — Potential impact analysis (review candidate)
- Separate incoming and outgoing connection impact and bounded, deduplicated two-step paths.
- Match intermediate role and zone, flag unknown zone continuity and suppress cycles involving the focus component.
- No confirmed outage or causal impact asserted; no catalogue or export changes.


## 1.1 — Official-source quality gate (private review candidate)
- Tightened the bundled reference catalogue to first-party product evidence and explicit conditional scope.
- Separated vendor-documented defaults from deployment approval; retained blank address fields and draft export safeguards.
- Catalogue expansion frozen; no release or deployment.

## 1.1 — Tenant checklist and PM export (review candidate)
- Added 24 generic conditional AAP-related patterns: API caller/receiver roles, automation mesh and internal services, delegated Windows management and scanner orchestration. AAP execution checklist includes only candidate rows; actual task origin and API configuration must be confirmed.
- Added 11 conditional Windows and RHEL direct AD-integration connections; 96 generic candidates, none deployment-approved.
- Added quick tenant VM checklist views with existing selections preserved; clarified optional agents, local logging, AD integration and WSUS paired metadata/content paths.
- Improved tenant service diagnostics and graph/search scope wording.
- Draft XLSX now opens on a concise PM Matrix, with Engineering Detail joined by stable rule ID and separate Instructions. Blank IP/CIDR fields only on PM Matrix.
- New workbook layout requires native Microsoft Excel review; physical handset remains pending.

## 1.0 — Public preview
- Owner-authorized public preview, MIT license, 61 generic candidate connections.
- Native Microsoft Excel and physical-phone checks remain pending; no live connection monitoring or real deployment approval.
- No confidential project data or architecture is represented.

## 0.3 — Unreleased public reference preview
- Generic candidate catalogue and direct dependency graph.
- Search, selection, draft XLSX export, and explicit verified-rule gate.
- Separated editable catalogue source from generated standalone offline HTML.
- Added dependency-free build, core tests and validation-only CI.
- Public publication pending evidence review, security review, interactive browser/mobile testing and native Excel testing. No deployment performed.

### Launch-review candidate
- Reviewed primary-source evidence for the initial catalogue; distinguished general role/port support from conventional defaults needing further verification.
- Tightened references for AAP remote execution, gateway LDAPS and external PostgreSQL, SEP and Tenable.
- Added browser smoke test to validation-only CI, including offline file navigation and Excel download; native Excel application behavior remains a separate check.

### Second-pass evidence review
- Addressed all 15 remaining general evidence candidates using product, integration-vendor or protocol sources; 59 candidate entries remain, none approved for a real deployment.
- Added explicit version/configuration qualifiers for Objects management, S3-compatible data access, NTP, DNF, GitLab, CCP and Splunk.
- Draft Excel export now includes affected function/story and possible first-level failure impact, plus additional space for conditions. Source/destination IP fields remain blank.
- Added optional generic HEC and configured TCP syslog patterns, 61 candidates total. Differentiated Universal Forwarder data forwarding from deployment server configuration updates.
- Verified exported draft workbook using a LibreOffice XLSX round-trip; Microsoft Excel remains untested.


### v1.2 review candidate
Adds two generic RFC syslog transport examples and HTTPS evidence links. Protocol evidence is distinct from product evidence. Local review only; production approval and browser validation pending.

### v1.2 — Generic API use cases (local review)
- Reuse existing GitLab, Tenable, Prism and AAP endpoint records with illustrative automation use cases rather than duplicate firewall rules.
- Add conditional Calm and NetBackup endpoint examples; confirm version and interface before use. CCP remains pending stronger first-party endpoint evidence.

### v1.2 product coverage batch (staged)
- Add eight generic vendor-documented WSUS, Tenable and Carbon Black candidates. No project configuration.
- Carbon Black internal cluster ports held pending explicit transport confirmation; other product coverage remains pending.

### Distributed component coverage
Added ten conditional vendor-reference connections for EDR Solr, Splunk clustering and SolarWinds polling. No deployment-specific rules.

## v1.2 — Planning intelligence (local candidate)
- Added editable requirement labels and filter; all bundled examples remain Conditional, legacy imports default Unassessed.
- Draft Excel groups exact logical role/zone/port/transport matches after TCP/UDP expansion, preserving contributing record IDs and conditions in Engineering Detail. No range merging or IP-level assumptions.
- Local core and workbook grouping checks passed; browser and native Excel review pending.

### Mobile usability (staged)
- Compact direct dependency list on narrow screens, full labels, direction and ports; tap to refocus. Desktop graph retained. Core tests passed; local Chromium navigation blocked by administrator policy.
