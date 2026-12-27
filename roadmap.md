# Site recovery and security
- [x] Reproduce site failure and harden startup against browser storage and stale lazy bundles.
- [x] Inspect available attack/error logs and document evidence and limitations.
- [x] Upgrade vulnerable dependencies and verify regression tests.
- [x] Keep guest carts locally and merge into the verified account on sign-in; eliminate header-based cart access.
- [x] Verify desktop/mobile routes and prepare the recovery update for publication.
- [x] Address confirmed administrative CSV injection and missing-metadata signup failures; report unresolved audit findings accurately.
- [x] Protect guest support history with server-verified private credentials while keeping guest chat available.
- [x] Remediate selected account recovery, checkout pricing, premium and administrative AI access findings with authenticated checks.
- [ ] Public contact, product review and aggregate analytics findings remain active; changing legitimate public visibility requires the owner's decision.

# Selected security remediation
- [x] Enforce account-owned recovery and balance operations, secure recovery redirects and email-only recovery.
- [x] Move checkout pricing, premium, coupons and loyalty to one verified server transaction.
- [x] Require administrator identity and validated messages for the security advisor.
- [x] Validate newsletter/filter submissions and bind storage uploads/listing to ownership.
- [x] Verify selected fixes and update only their scanner statuses: 19 tests passed; one unrelated guest-support test skipped; test records removed.
- [ ] One selected Security-tab issue group remains active (seven public-read policies): explicit approval is required before hiding contact details, catalog variants/files, reviews/questions, counters or feature settings used by the storefront.
