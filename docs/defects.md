# Defects

## DEF-01: Search misses products with the term inside a longer name
- Severity: High. Shoppers do not see a product that matches their search.
- Environment: live Toolshop site and API, standing in for release 2.4.
- Steps: search "hammer" in the UI, or send GET /products/search?q=hammer.
- Expected: every product with "hammer" in its name, including Sledgehammer. Source: product owner answer, search matches anywhere in the name.
- Actual: Sledgehammer is missing. GET /products?q=hammer does return it.
- Evidence: seen by hand on 9 Dec (reproduced three times). On 10 Dec, tests SR-02 (UI, tests/search.spec.ts) and SR-03 (API, tests/search-api.spec.ts) both failed on the missing Sledgehammer before being marked test.fail().

## DEF-02: The default price range hides products
- Severity: High. Shoppers do not see products they did not choose to filter out.
- Environment: live Toolshop site, standing in for release 2.4.
- Steps: open the home page, leave the price slider alone, sort by Name (A - Z), go to the last page.
- Expected: no product is hidden unless the shopper chooses a range. Source: assumption A20 and the brief ("accurate"). The product owner has not answered this.
- Actual: the slider is at 1-100 and the list ends at Wood Saw. With the maximum moved to 200, Wooden Workbench ($172.52) and Workbench with Drawers ($178.20) appear.
- Evidence: [slider at 100](evidence/FL-13-slider-100.png), [slider at 200](evidence/FL-13-slider-200.png). Seen on 9 and 10 Dec.
