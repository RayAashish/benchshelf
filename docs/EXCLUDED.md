# Excluded Tools (`docs/EXCLUDED.md`)

Benchshelf is 100% local and never makes runtime network requests. Any manifest entry whose core purpose requires connecting to external servers is intentionally excluded and will not be implemented.

| Tool Slug | Category | Reason for Exclusion |
| --- | --- | --- |
| `http-client` | `developer` | Sends outbound HTTP requests to remote servers by design, violating the strict local-only / zero-network rule (`default-src 'self'` CSP, no `plugin-http`). Local snippet generators (`curl`, `fetch`, `axios` text-only formatters when implemented in Wave D) generate code text offline without sending requests. |

Note: Financial calculators and unit converters run using offline formulas only; currency exchange-rate tools are not included because live rates require network lookups.
