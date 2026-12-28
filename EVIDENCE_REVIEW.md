# Evidence review — public reference preview

All bundled records are generic candidates, not approved firewall rules. A reviewed source supports a general default or capability, not a particular deployment. Users must validate actual role, endpoint, version and configuration. Host and application variants may differ.

First-pass vendor review groups: Microsoft AD/DNS/WSUS, Broadcom Carbon Black and SEP, Tenable Nessus/Security Center, SolarWinds agent modes, Splunk forwarding, Ansible remote execution, AAP 2.6 containerized network roles, GitLab LDAP, generic LDAPS and Prism API. The public catalogue now distinguishes records with a supporting general role/port from entries where a related reference or conventional default still requires exact verification. Some product-specific variants remain unverified, including Linux SEP support, configured API listeners and optional topology.

Outstanding: complete every remaining candidate and exact-version review; validate browser/mobile and Excel behavior; independent publication/privacy review. There is no assertion of deployment-specific validation.

## Selected primary references
- https://docs.redhat.com/en/documentation/red_hat_ansible_automation_platform/2.6/plan-assembly_network_ports_protocols
- https://docs.redhat.com/en/documentation/red_hat_ansible_automation_platform/2.6/secure-proc_controller_set_up_ldap
- https://docs.ansible.com/projects/ansible-core/devel/os_guide/windows_winrm.html
- https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/config-firewall-for-ad-domains-and-trusts
- https://learn.microsoft.com/windows-server/identity/ad-ds/configure-ldap-signing-certificates
- https://knowledge.broadcom.com/external/article/287336/
- https://knowledge.broadcom.com/external/article?legacyId=TECH102682
- https://docs.tenable.com/security-center/director/Content/PortRequirements.htm
- https://documentation.solarwinds.com/en/success_center/orionplatform/content/core-agent-communication-modes.htm
- https://docs.gitlab.com/administration/auth/ldap/
- https://help.splunk.com/en/data-management/onboard-data-to-splunk-enterprise/forwarding-and-receiving-data/9.4/configure-forwarders/configure-the-universal-forwarder-using-configuration-files

## Second-pass review (28 December 2026)
All 59 candidates now have general product, integration-vendor or protocol evidence for their conditional port/role. This does not establish exact-version support across every variant or deployment applicability. No candidate is approved. The 15 previously pending entries are addressed as follows:

- Windows Time UDP 123: Microsoft Windows Time settings. RHEL and generic hosts: chrony documentation and IANA NTP registration. OpenShift node NTP: 4.22 bare-metal guide.
- DNF repositories: configured URL, not fixed OS ports; HTTP/HTTPS defaults are defined in RFC 9110; legacy RHEL HTTP example is not a current RHEL 9 product-specific validation.
- GitLab API and Runner: configured GitLab URL; GitLab Linux package HTTPS default 443. AAP 2.6 gateway HTTPS: network-ports table.
- CyberArk CCP: Tenable integration documents client default 443; actual CCP IIS listener and version must be verified.
- Splunk forwarding: 9.4 outputs.conf TCP example 9997. Syslog: RFC 5425 and 5426.
- Nutanix Objects management: v4.0 SDK configuration explicitly gives port 9440 and HTTPS; S3-compatible data access separately depends on configured service, with HTTPS default 443 as a protocol example.

Primary source links are in the corresponding catalogue entries. RFC 9110: https://www.rfc-editor.org/rfc/rfc9110.html . The earlier first-pass outstanding list is historical; independent publication review, exact-version applicability and native Microsoft Excel remain open.

## Generic logging extension
Added two conditional application-level patterns: HEC TCP 8088 (documented Splunk Enterprise default) and configured TCP syslog 514 (example listener only, not a protocol default). Generic Universal Forwarder entries distinguish ingestion loss from deployment-app/configuration update loss; actual destinations are configured, not assumed. Splunk warns against direct TCP/UDP collection on Splunk in production; use an approved collector. The general catalogue now contains 61 candidates, with no actual project topology.

## 1.1 tenant checklist review
- Eleven conditional direct AD entries distinguish Windows password-change/GC/LDAPS and optional RHEL 9 SSSD integration. Microsoft AD firewall guidance and Red Hat RHEL 9 SSSD port table support the roles; not evidence any project uses them. DNS and NTP are already separate endpoint roles.
- Updated WSUS metadata and content guidance per Microsoft TLS configuration. No new firewall requirement inferred for local Sysmon or audit collection.
- 72 public generic candidates; no owner-approved requirements. Native Excel and exact deployment applicability remain pending.

## 1.1 AAP integration extension
- 24 additional conditional role-to-role examples, including API calls from locally executing jobs, external HTTP clients to AAP gateway, internal mesh/database/cache and remote Windows administration. AAP 2.6 network ports and browsable gateway API support general listener roles. NetBackup REST example 1556 is documented for a vSphere plugin (443 for older variants); confirm actual primary API endpoint, not assumed AAP-specific. Tenable documents scanner 8834 and Security Center 443; Calm and Prism APIs document 9440 examples. Vendor references show general API capabilities, not deployment applicability. No actual integration topology or project inventory is represented. Total 96 generic candidate connections; zero owner verified.
