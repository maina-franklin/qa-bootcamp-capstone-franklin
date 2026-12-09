# Defects

## Defect: DEF-01, search misses products with the term inside a longer name
- **Where:** home page search box, and GET /products/search
- **Environment:** Playwright Chromium, 10 Dec 2026 (also seen by hand on 9 Dec). https://practicesoftwaretesting.com and https://api.practicesoftwaretesting.com, standing in for release 2.4
- **Steps to repeat:**
  1. Open https://practicesoftwaretesting.com
  2. Search for "hammer"
  3. Look for Sledgehammer in the results
  4. API: compare GET /products/search?q=hammer with GET /products?q=hammer
- **Expected:** every product with "hammer" in its name is returned, including Sledgehammer (source: product owner answer, search matches anywhere in the name)
- **Actual:** Sledgehammer is missing from the search page and from /products/search. /products?q=hammer does return it
- **Evidence:** tests [SR-02](../tests/search.spec.ts) and [SR-03](../tests/search-api.spec.ts). Before they were marked test.fail(), SR-02 reported "Sledgehammer" as not shown, and SR-03 showed it in the /products list but not in the search list
- **Severity:** High, because shoppers searching by name do not see a product that is for sale and may think it is not stocked

## Defect: DEF-02, the default price range hides products
- **Where:** home page, price range slider
- **Environment:** Brave, 10 Dec 2026 (also seen on 9 Dec). https://practicesoftwaretesting.com, standing in for release 2.4
- **Steps to repeat:**
  1. Open https://practicesoftwaretesting.com and leave the price slider alone
  2. Sort by Name (A - Z) and go to the last page
  3. Move the slider maximum to 200 and go to the last page again
- **Expected:** no product is hidden unless the shopper chooses a price range (source: assumption A20 and the brief, "accurate". The product owner has not answered this)
- **Actual:** the slider starts at 1-100 and the list ends at Wood Saw (5 pages). At 1-200 there are 6 pages, with Wooden Workbench ($172.52) and Workbench with Drawers ($178.20)
- **Evidence:** [slider at 100](evidence/FL-13-slider-100.png), [slider at 200](evidence/FL-13-slider-200.png)
- **Severity:** High, because shoppers miss products without having filtered anything
