# Official-source release gate

Bundled records must have first-party product documentation or vendor knowledge-base evidence (including Microsoft) supporting the logical roles, destination port, transport and relevant feature or conditional default. Generic vendor endpoint examples must be identified as such, rather than treated as proof of a named project integration. Standards and conventional defaults by themselves are not product evidence. A related port number is not sufficient evidence of a connection.

Each bundled candidate has a source URL and evidence scope. Confirm actual installed versions, configured direction, network boundary, encryption, endpoint and applicability before requesting clearance. No bundled record is owner verified. Catalogue expansion is frozen.

The project is a generic educational reference, not a deployment inventory. Do not publish internal port lists, custom mappings, project topology or private audit registers. Evidence is not exhaustive and cannot establish the status of a real connection. No merge or deployment without explicit approval.

Historical reviews are superseded by this quality gate. Independent release review and native Excel and physical handset checks remain pending.


### v1.2 review candidate
Adds two generic RFC syslog transport examples and HTTPS evidence links. Protocol evidence is distinct from product evidence. Local review only; production approval and browser validation pending.

### Generic API use cases
Illustrative automation and CI use cases do not establish a named integration or actual deployment. Calm and NetBackup examples are scoped to their cited vendor examples; verify the applicable release and listener. Existing endpoint evidence was reused, not independently refreshed in this batch. CCP is held pending first-party endpoint evidence.

Product coverage batch: Microsoft WSUS hierarchy, Tenable Security Center 6.2 port requirements, Broadcom KB 287336. Eight conditional candidates; no actual deployment verification. Broadcom cluster service port list reviewed but transport not explicit in retrieved text.

Distributed coverage: Broadcom KB 289594 explicitly confirms TCP 8080 between primary and minions; other EDR ports held pending transport confirmation. Splunk 10.2/10.6 and SolarWinds 2024.4/current documentation support conditional component examples.

## v1.5 error interpretation evidence (no new connection records)
The initial curated examples apply only to the matching reference identities or, for TCP, to generic socket failures if reported by the client. They do not assert that every product emits these strings or that an error proves firewall causation.
- DNS NXDOMAIN: https://www.rfc-editor.org/rfc/rfc9499.html
- Generic socket connect errors (ETIMEDOUT / ECONNREFUSED): https://www.man7.org/linux/man-pages/man2/connect.2.html
- Ansible WinRM operation vs read timeout: https://docs.ansible.com/projects/ansible/latest/collections/ansible/builtin/winrm_connection.html
- GitLab Runner TLS CA trust: https://docs.gitlab.com/runner/configuration/tls-self-signed/
- SQL Server 18456: https://learn.microsoft.com/en-us/sql/relational-databases/errors-events/mssqlserver-18456-database-engine-error
- LDAP invalidCredentials 49: https://www.rfc-editor.org/rfc/rfc4511.html
- libcurl resolver/connect errors (if curl used): https://curl.se/libcurl/c/libcurl-errors.html
- HTTP 401 and 403: https://www.rfc-editor.org/rfc/rfc9110.html
Use-case labels are editorial planning aids derived from the existing documented roles and purposes, not additional vendor requirements. No project-specific submissions are part of these annotations.
