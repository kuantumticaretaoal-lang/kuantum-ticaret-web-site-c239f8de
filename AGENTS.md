# Reliability and security rules
- Use the guarded browserStorage adapter for app-owned preferences so blocked browser storage cannot crash the storefront; do not edit generated auth storage.
- Validate persisted JSON before it reaches React state because syntactically valid stale preferences may have the wrong shape.
- Isolate optional global widgets with error boundaries so a widget failure does not remove shopping routes.
- Recover stale lazy imports with at most one automatic reload per tab and a visible fallback; never clear auth or cart data to recover a page.
- Initialize denied-storage fallback before generated auth imports to keep restricted browsers usable without deleting real sessions.
- Guest carts stay browser-local; import them atomically and idempotently into the verified account, validating selections and accessory prices server-side.
- Missing signup metadata becomes empty profile fields, never invented customer details; checkout still validates address completeness.
- Use formula-neutralizing CSV cells for every untrusted administrative export to keep downloaded spreadsheets inert.
- The global presence hook owns the online-user channel; admin views observe its updates without re-subscribing, and asynchronous setup is cancelled on unmount.