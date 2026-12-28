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
