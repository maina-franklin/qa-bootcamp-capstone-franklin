# Defects

## DEF-01: Search misses products with the term inside a longer name
- Severity: High. Shoppers do not see a product that matches their search.
- Environment: live Toolshop site and API, standing in for release 2.4.
- Steps: search "hammer" in the UI, or send GET /products/search?q=hammer.
- Expected: every product with "hammer" in its name, including Sledgehammer. Source: product owner answer, search matches anywhere in the name.
- Actual: Sledgehammer is missing. GET /products?q=hammer does return it.
- Evidence: seen by hand on 9 Dec (reproduced three times). On 10 Dec, tests SR-02 (UI, tests/search.spec.ts) and SR-03 (API, tests/search-api.spec.ts) both failed on the missing Sledgehammer before being marked test.fail().
