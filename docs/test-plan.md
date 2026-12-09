# Test Plan: Toolshop 2.4, Product Search, Filter and Sort

**Status:** v0.2 DRAFT, Wed 9 Dec 2026. Built from the brief, UI exploration and Network tab observations. Assumptions are checked against the product owner's answers on Thu 10 Dec.
**Author:** QA
**Release:** Friday. The live site stands in for the release (see section 6).

---

## 1. Scope

| # | Brief statement | In scope |
|---|---|---|
| S1 | Shoppers can search for a product by name | Search box in the UI, search request in the API |
| S2 | Shoppers can narrow results by category and by price range | Category filter (one and several), price range filter, combined with each other and with search |
| S3 | Shoppers can sort results by name and by price | Name A-Z and Z-A, price low-high and high-low, combined with search and filters, across pages |
| S4 | Results should be accurate, quick and easy to understand | Result correctness, UI and API agreement, result count and no-result message, response time as one observed user |

Also in scope:
- Pagination while search, filter or sort is active.
- Consistency of results between the two request paths the UI uses (see Assumptions A17).
- Basic robustness of the search box and price inputs with odd values.

## 2. Exclusions

| Excluded | Reason |
|---|---|
| Cart, checkout, login, registration | Not part of release 2.4 per the brief |
| CO₂ Rating sort | In the UI but not in the brief. Scope unconfirmed (Question 5). Tested only if the product owner confirms |
| Rentals page and the `is_rental` filter beyond what search and filter send | Not in the brief |
| Load and stress testing | "Quick" has no number and no load tooling is planned |
| Mobile and cross-browser | No requirement stated, three days available |
| Accessibility audit | No requirement stated. Recorded as a follow-up |
| Security testing beyond odd-input checks | Outside the brief and QA scope for this release |
| Testing a release candidate | Not available. The live site stands in, so the recommendation is conditional |

## 3. Assumptions

Each is checked against the product owner's answers tomorrow. "Q" refers to the question list in `docs/questions-for-product-owner.md`.

| ID | Unclear point | Assumption | Status today |
|---|---|---|---|
| A1 | Case sensitivity of search | Case-insensitive | Confirmed in UI (`hammer` and `HAMMER` both gave 6) |
| A2 | Partial matches | A term inside a longer name matches, so `hammer` should return Sledgehammer | Contradicted by the search path (Q1) |
| A3 | What search covers | Product name only (the brief says "by name") | Unconfirmed (Q3) |
| A4 | Empty search | Returns the full unfiltered list | Not tested |
| A5 | No results | A clear message is shown | Confirmed in UI |
| A6 | Price range boundaries | Inclusive of min and max | Unconfirmed (Q8) |
| A7 | Invalid price input (min above max, negative, non-numeric) | Handled without an error or wrong results | Not tested |
| A8 | How search, category and price combine | A product must satisfy every control that is applied | Search plus filter disagrees with search alone (Q4) |
| A9 | Default order with no sort chosen | Fixed and stable | Unconfirmed (Q6) |
| A10 | Sort by name | Alphabetical, case-insensitive | Confirmed on one list |
| A11 | Sort stays when filters change | Yes | Confirmed with the slider at 0-200 |
| A12 | Several categories | Results from either (OR) | Confirmed in UI, intent unconfirmed (Q7) |
| A13 | Sort applies across pages | Yes, across all results | Confirmed for price sort at one page break |
| A14 | "Quick" | Under 2 seconds | Unconfirmed (Q12) |
| A15 | "Easy to understand" | Result count, visible filters, a clear empty message | Count missing on category pages (Q10) |
| A16 | Live site equals the release | Yes | Doubtful, footer says v2.5 while the brief says 2.4 (Q11) |
| A17 | Same search term, same result | `hammer` returns the same products whichever request path the UI uses | Contradicted: 6 via the search path, 7 via the filtered path |
| A18 | Parent category | Choosing it includes its subcategories | Ticking Hand Tools sent 8 category ids |
| A19 | Slider after a search | The slider does not change by itself | Contradicted: it moved from 1-200 to 0-100 after searching |
| A20 | Default price range on page load | The page starts with the full price range, so no product is hidden unless the shopper chooses a range | Contradicted: loaded at 1-100 and hid products over $100 (Q14) |
| A21 | Result count | The count shown equals the number of products listed across all pages | Not tested |
| A22 | Rentals | Search and filter treat rentals the same way. The filtered request sends `is_rental=false`, the search request does not | Unconfirmed, to ask the product owner |

## 4. Risks (ranked, riskiest first)

| # | Risk | Likelihood | Impact | Why | Test idea |
|---|---|---|---|---|---|
| R1 | The same search term returns different products depending on the request path used | High | High | `hammer` gave 6 (no Sledgehammer) via search and 7 via the filtered request. Shoppers miss products | Compare both paths for several terms |
| R8 | The price slider shows or applies a range the shopper did not choose, hiding products | High | High | Slider changed from 1-200 to 0-100 after a search, and loaded at 1-100 untouched. A name sort then left out products over $100, confirmed by moving the slider to 200 | Reload with the slider untouched, sort by name, check the last page for products above the slider maximum |
| R2 | Price filter wrong exactly at the boundary | Medium | High | Boundaries are where range bugs hide, prices are money. Not tested yet | Use a real product price P, set min = max = P |
| R3 | Search misses products that contain the term | Medium | High | Sledgehammer not returned for `hammer` | Search terms that sit inside longer names |
| R4 | UI and API disagree for the same query | Medium | High | Evidence of a mismatch already | Same query in both, compare names and order |
| R5 | Live site is not the release (v2.5 vs 2.4) | Medium | High | Findings may not apply to what ships | Ask the product owner, state in the recommendation |
| R6 | Sort wrong across pages (gaps, repeats, wrong order) | Low | High | Passed at one page break, not tested at all of them | Walk every page of a price sort |
| R7 | Combined search, category and price returns products that break a criterion | Medium | High | Combination logic is where filters fail | Apply all and check each result against each criterion |
| R9 | Parent category and subcategory handling is wrong | Medium | Medium | Hand Tools sent 8 ids | Compare results for a parent against its subcategories |
| R10 | Invalid price input causes errors or wrong results | Low | Medium | Slider limits input but the API may not | Odd values through the API |
| R11 | Catalogue changes break tests and results | High | Medium | Catalogue and ids changed during the day | Read data from the API at test time |
| R12 | Sort is ignored in some search states | Low | High | One early run showed no change, a re-check passed | Search, sort without touching the slider |
| R13 | Inconsistent display (no count on category pages, $46.5 vs $46.50) | High | Low | Seen in exploration, hurts "easy to understand" | Visual check |
| R14 | Unrequested CO₂ sort behaves incorrectly | Medium | Low | Not in the brief | Ask the product owner |

## 5. Scenarios

**Sources:** Brief (S1-S4), Assumption (A#), Product owner (answers due Thu, so `PO` entries are provisional), API documentation (Swagger, not read yet).
**Observed API parameters (Network tab, to confirm in Swagger):** `q`, `by_category` (comma-separated ids), `between=price,min,max`, `sort=field,direction` such as `price,asc`, `page` (starts at 0), `is_rental`. Search goes through `/products/search?q=`, filters through `/products`. The method shows as QUERY. These describe how to run a check, not what the right answer is.
**Expected results never use "what the app does today" as the source.**

### Search

| ID | Scenario | Steps | Expected result | Source | Layer | Automate |
|---|---|---|---|---|---|---|
| SR-01 | Exact name (positive) | Read a product name from the API at runtime, search it | That product is in the results, and the page shows a count | Brief S1 | UI | Y |
| SR-02 | Term inside a longer name | Search `hammer` | Sledgehammer is included, since its name contains the term | A2, PO Q1 | API | Y |
| SR-03 | Same term, both request paths | Search `hammer` via search, then via `/products` with `q` | Same set of products | A17, Brief S4 | API | Y |
| SR-04 | Partial name | Search the first three letters of a known product | The known product is included | A2 | API | Y |
| SR-05 | Case insensitivity | Search lower, UPPER and Mixed case | Identical results | A1 | API | Y |
| SR-06 | No match (negative) | Search `zzqxj` | Zero results, a clear message and a count of 0 | A5, Brief S4 | UI | Y |
| SR-07 | Empty search (boundary) | Submit an empty search | Full list, no error | A4 | UI and API | N |
| SR-08 | Spaces around the term | Search `" hammer "` | Same results as `hammer` | A1 | API | N |
| SR-09 | Special characters and a very long term | `%`, `'`, `<b>`, 500 characters | No error page, a sensible result | A7 | API | N |
| SR-10 | Slider after a search | Search `hammer`, read the slider | Slider unchanged from before the search | A19, Q4 | UI | N |

### Filter

| ID | Scenario | Steps | Expected result | Source | Layer | Automate |
|---|---|---|---|---|---|---|
| FL-01 | One category | Take a category id from the categories data at runtime, filter by it | Every result belongs to that category, and the list is not empty | Brief S2 | API | Y |
| FL-02 | Category in the UI | Pick a category from the menu | Results match the category, same products as FL-01 | Brief S2, S4 | UI | Y |
| FL-03 | Parent category | Filter by a parent, then by each of its subcategories | Parent results include every subcategory's products | A18 | API | N |
| FL-04 | Two categories | Tick two categories | Results from either, no duplicates | A12 | UI | N |
| FL-05 | Price range, typical | Filter with min and max in the middle of the price range | Every price inside [min, max] | Brief S2 | API | Y |
| FL-06 | Boundary: price equals min and max | Take a real product price P, filter min = max = P | That product is included | A6, Q8 | API | Y |
| FL-07 | Boundary: just outside | Filter max = P minus 0.01 | That product is excluded | A6 | API | N |
| FL-08 | Invalid range: min above max | Min 100, max 10 | Empty result or a clear message, no error | A7 | UI and API | N |
| FL-09 | Negative and non-numeric price | `-5`, `abc` | No error, no wrong results | A7 | API | N |
| FL-10 | Search plus category plus price | Apply all three | Every result satisfies all three | A8, Brief S1-S2 | API | Y |
| FL-11 | Filter that matches nothing | A range containing no products | A clear no-results message | A5 | UI | N |
| FL-12 | Reset | Apply filters, then reset | Full list returns | A15 | UI | N |
| FL-13 | Default price range hides nothing | Load the page, change nothing, sort by name, walk to the last page | No product is hidden by a range the shopper did not choose: products above the slider maximum are either shown or the slider clearly states the range | Brief S4, A15, PO Q14 | UI and API | Y |

### Sort

| ID | Scenario | Steps | Expected result | Source | Layer | Automate |
|---|---|---|---|---|---|---|
| SO-01 | Name A-Z | Choose Name (A - Z) | Names in alphabetical order, case-insensitive | Brief S3, A10 | UI | Y |
| SO-02 | Name Z-A | Choose Name (Z - A) | Reverse of SO-01 | Brief S3, A10 | API | Y |
| SO-03 | Price low-high | Choose Price (Low - High) | Prices never decrease | Brief S3 | UI | Y |
| SO-04 | Price high-low | Choose Price (High - Low) | Prices never increase | Brief S3 | API | Y |
| SO-05 | Sort across pages | Price sort, collect every page | The whole sequence is ordered, not only each page | A13, Brief S3 | API | Y |
| SO-06 | No repeats or gaps across pages | Walk every page of a sort | Each product exactly once, total matches the reported total | Brief S4 | API | Y |
| SO-07 | Sort plus search plus filters | Apply all, then sort | Results satisfy the filters and are ordered | A8, A11 | API | Y |
| SO-08 | Sort persists after a filter change | Sort, then change category | Sort still applied | A11 | UI | N |
| SO-09 | Sort without touching the slider | Search `hammer`, choose a sort | Results reorder | A11, R12 | UI | N |
| SO-10 | Default order is stable | Load the list twice | Same order both times | A9 | API | N |

### Quality attributes

| ID | Scenario | Steps | Expected result | Source | Layer | Automate |
|---|---|---|---|---|---|---|
| QA-01 | UI versus API for the same filters | Same category, price and sort in both | Same products and order | Brief S4 | UI and API | Y |
| QA-02 | Result count on every results page | Search, then a category page | A count is visible on both | A15, Q10 | UI | N |
| QA-03 | Response time | Time search, filter and sort calls, five runs | Under 2 seconds each | A14, Q12 | API | N |
| QA-04 | Out-of-stock handling | Find an out-of-stock product, search and sort it | Behaves like any product, clearly marked | Q13 | UI | N |
| QA-05 | Category list versus categories data | Compare the menu with the categories data | Same categories | Brief S2 | UI and API | N |

### Added after the gap review

| ID | Scenario | Steps | Expected result | Source | Layer | Automate |
|---|---|---|---|---|---|---|
| SO-11 | Equal prices across pages | Price sort where several products share a price (read prices at runtime), walk every page | Each product exactly once, none skipped at a page break | Brief S3, A13 | API | N |
| FL-14 | Page beyond the last, and a negative page | Request `page` past `last_page`, then `page=-1` | An empty list or a clear error, never an error page or repeated products | A7 | API | N |
| SR-11 | Multi-word search | Search `claw hammer` | Products matching both words are returned, no error | A2, A3, PO Q3 | API | N |
| QA-06 | Count matches the list | Search and filter, compare the count shown with `total` and the products across all pages | The numbers are equal | A21, Brief S4 | UI and API | N |
| QA-07 | Rentals treated consistently | Compare search and filter results for a term that has rental products | Same treatment on both paths | A22, PO | API | N |

## 6. Test data and environment

**Environment:** the live Toolshop site and its API. No release candidate is available, so everything rests on the live site matching release 2.4. The footer shows v2.5, built 2026-11-26, so this is stated in the recommendation and put to the product owner (Q11). If it cannot be confirmed, the recommendation is conditional.

**Test data rules:**
- No hard-coded product counts or ids. The catalogue and its ids changed during the day.
- Each test reads current products and categories from the API first, then derives its expected values (a known name, a real price, a real category id).
- Boundary tests use a price read from a live product.
- Expected sort order is computed in the test from the returned data, never from a fixed list.
- Ignore test-looking products (for example "TDO ..." at $49.99) when picking data. Do not delete or change them.

**Tools:** browser and its Network tab for exploration, TypeScript tests for UI and API on Thursday, screenshots and request and response evidence for every defect.

**Environment risks:** a shared public site, so other users or a data reset may change results mid-run. Mitigation: derive data at runtime, rerun before calling something a failure.

## 7. Release criteria

**Ship** only if all of these hold:
- Brief-sourced scenarios pass: search, category filter, price filter and name and price sort all return correct results.
- The same search term returns the same products on every path the UI uses.
- No open defect where shoppers see wrong, missing or wrongly ordered products.
- The product owner's answers confirm or adjust assumptions without invalidating results, and the live site is confirmed to match the release.

**Ship with known risks** if:
- Only Medium and Low defects remain (a missing count on a page, price formatting, odd-input handling), each written up with a workaround or follow-up.
- Or the live site could not be confirmed as the release. Then the recommendation is conditional and says so.

**Hold** if any of these is true:
- A search returns different products depending on the request path (R1, R3), for example `hammer` missing Sledgehammer, and the product owner confirms the missing product should appear.
- The page applies a price range the shopper did not choose and hides products because of it (R8, A20), for example the default 1-100 hiding products over $100.
- The price filter includes or excludes products wrongly at a boundary.
- A sort gives the wrong order, or only sorts one page.
- Search, category and price combined returns a product that breaks a criterion.
- The UI shows results that disagree with the API for the same query.
- Odd input causes an error page.
- Response time makes the feature unusable.

---

## Appendix: automation shortlist for Thursday (draft)

| Pick | Scenario | Why | Next most important, left out |
|---|---|---|---|
| 1 | SR-03 same term, both request paths (API) | Top-ranked risk R1, repeatable, derived from runtime data | SR-10 slider change: UI behaviour still unexplained |
| 2 | FL-06 price boundary (API) | Highest-impact boundary risk, data-driven | FL-07 just-outside check: depends on how the boundary question is answered |
| 3 | SO-05 and SO-06 sort and paging (API) | Core requirement, expected order can be computed | SO-08 sort persistence: UI state, flakier to automate |
| 4 | FL-10 search plus category plus price (API) | Combined-filter risk R7 | FL-03 parent category: depends on the data layout |
| 5 | SR-01 search by name (UI) | Main shopper journey, stable | SR-04: the same idea as SR-02, which API covers |
| 6 | SO-03 price sort in the UI | Confirms the UI is wired to sorting | SO-01: name sort, covered in the API by SO-02 |

## Open items
- Confirm the parameter names in Swagger (read from the Network tab so far).
- Confirm the request method for the search call.
- Confirm the sort value for CO₂ rating. Name sort is confirmed: `name,asc` and `name,desc`.
- Update assumptions after the product owner's answers.
