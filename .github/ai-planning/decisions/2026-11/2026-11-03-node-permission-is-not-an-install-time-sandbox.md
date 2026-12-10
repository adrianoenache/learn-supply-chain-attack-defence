### 2026-11-03 — Node --permission is not an install-time sandbox

- **Decision:** Do not adopt Node's Permission Model (`--permission`, stable
  since v22.13/v23.5) as a sandbox for untrusted `npm install` lifecycle
  scripts. If ever used, position it as runtime hardening for already-vetted
  code, paired with OS-level isolation.
- **Context:** Node's own documentation states the feature "does not protect
  against malicious code"; it has symlink-escape and file-descriptor
  limitations, worker threads do not inherit it reliably, and the October
  2026 security release patched two permission-model bypass CVEs
  (CVE-2026-106071 wildcard over-grant, CVE-2026-106073 realpathSync gap).
- **Rejected alternative:** Wrap `npm install`/`npm update` in `--permission`
  as the sandbox called for by the P3 "optional sandbox mode" idea — that
  would teach a control its own vendor disclaims, right after it was
  exploited twice.
- **Consequences:** The P3 sandbox idea, if pursued, must use OS-level
  isolation (containers, namespaces, bubblewrap); the permission model may
  only ever be a complementary layer for running vetted code, and this ADR is
  the reference when the topic resurfaces.
