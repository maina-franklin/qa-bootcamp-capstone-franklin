# Test Plan: Toolshop 2.4, Product Search, Filter and Sort

**Status:** v0.4, Fri 11 Dec 2026. Updated to show what was automated, tested by hand and skipped (see [What was run](#what-was-run)).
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

Checked against the product owner's answers on 10 Dec. "PO" means settled by those answers. "Q" refers to the question list in `docs/questions-for-product-owner.md`. Observations are from 9 Dec.

| ID | Unclear point | Assumption | Status |
|---|---|---|---|
| A1 | Case sensitivity of search | Case-insensitive | Confirmed by PO. Matches UI (`hammer` and `HAMMER` both gave 6) |
| A2 | Partial matches | A term anywhere in a name matches, so `hammer` returns Sledgehammer | Confirmed by PO: matches anywhere in the name. The search path contradicts this |
| A3 | What search covers | Product name only (the brief says "by name") | Open, not answered (Q3) |
| A4 | Empty search | Returns the full unfiltered list | Confirmed by PO: shows the full catalogue. Not tested |
| A5 | No results | A clear message is shown | Confirmed by PO: clear message, never a blank page. Seen in UI |
| A6 | Price range boundaries | Inclusive of min and max | Confirmed by PO: both ends included. Not tested on a boundary |
| A7 | Invalid price input (min above max, negative, non-numeric) | Handled without an error or wrong results | Open, not answered. Not tested |
| A8 | How search, category and price combine | A product must satisfy every control that is applied | Confirmed by PO: all apply together. Search plus filter on 9 Dec returned more than search alone |
| A9 | Default order with no sort chosen | Fixed and stable | Open, not answered (Q6) |
| A10 | Sort by name | Alphabetical, case-insensitive | Open, not answered. Matched on one list |
| A11 | Sort stays when filters change | Yes | Open, not answered. Held with the slider at 0-200 |
| A12 | Several categories | Results from either (OR) | Open, not answered (Q7). OR seen in UI |
| A13 | Sort applies across pages | Yes, across all results | Confirmed by PO: all results. Passed for price sort at one page break |
| A14 | "Quick" | About 2 seconds or less under normal conditions | Confirmed by PO: about 2 seconds under normal conditions |
| A15 | "Easy to understand" | Result count, visible filters, a clear empty message | Partly confirmed by PO (empty message). Count and visible filters open (Q10) |
| A16 | Live site equals the release | Yes | Open, not answered (Q11). Footer says v2.5 |
| A17 | Same search term, same result | `hammer` returns the same products whichever request path the UI uses | Supported by PO (A2): Sledgehammer belongs in `hammer` results. Observed 6 on one path, 7 on the other |
| A18 | Parent category | Choosing it includes its subcategories | Open, not answered |
| A19 | Slider after a search | The slider does not change by itself | Open, not answered (Q4) |
| A20 | Default price range on page load | The page starts with the full price range, so no product is hidden unless the shopper chooses a range | Open, not answered (Q14). Observed: loaded at 1-100 and hid products over $100 |
| A21 | Result count | The count shown equals the number of products listed across all pages | Open, not answered. Not tested |
| A22 | Rentals | Search and filter treat rentals the same way. The filtered request sends `is_rental=false`, the search request does not | Open, not answered |
| A23 | Two products with the same price | Any order between them is acceptable, but each appears exactly once across all pages | PO: not decided |
| A24 | Mobile and accessibility | Not tested for this release, recorded as a follow-up | PO: not decided |
| A25 | Maximum search length | No limit is required. A very long term must not break the page | PO: not decided (the no-break rule is from the special-characters answer, applied to length) |
| A26 | Out-of-stock products | Appear like any other product, clearly marked | Open, not answered (Q13) |

## 4. Risks (ranked, riskiest first)

| # | Risk | Likelihood | Impact | Why | Test idea |
|---|---|---|---|---|---|
| R1 | The same search term returns different products depending on the request path used | High | High | `hammer` gave 6 (no Sledgehammer) via search and 7 via the filtered request. PO: matches anywhere in the name, so 6 is wrong | Compare both paths for several terms |
| R8 | The price slider shows or applies a range the shopper did not choose, hiding products | High | High | Slider changed from 1-200 to 0-100 after a search, and loaded at 1-100 untouched. A name sort then left out products over $100, confirmed by moving the slider to 200 | Reload with the slider untouched, sort by name, check the last page for products above the slider maximum |
| R2 | Price filter wrong exactly at the boundary | Medium | High | Boundaries are where range bugs hide, prices are money. Not tested yet | Use a real product price P, set min = max = P |
| R3 | Search misses products that contain the term | High | High | Sledgehammer not returned for `hammer`, which breaks the PO's partial-match answer | Search terms that sit inside longer names |
| R4 | UI and API disagree for the same query | Medium | High | Evidence of a mismatch already | Same query in both, compare names and order |
| R5 | Live site is not the release (v2.5 vs 2.4) | Medium | High | Findings may not apply to what ships | Ask the product owner, state in the recommendation |
| R6 | Sort wrong across pages (gaps, repeats, wrong order) | Low | High | Passed at one page break, not tested at all of them | Walk every page of a price sort |
| R7 | Combined search, category and price returns products that break a criterion | Medium | High | Combination logic is where filters fail | Apply all and check each result against each criterion |
| R15 | Special characters or surrounding spaces break the page or change results | Medium | High | PO: spaces are ignored and special characters must never break the page. Not tested | Search with spaces, `%`, `'`, `<b>` in the UI and API |
| R9 | Parent category and subcategory handling is wrong | Medium | Medium | Hand Tools sent 8 ids | Compare results for a parent against its subcategories |
| R10 | Invalid price input causes errors or wrong results | Low | Medium | Slider limits input but the API may not | Odd values through the API |
| R11 | Catalogue changes break tests and results | High | Medium | Catalogue and ids changed during the day | Read data from the API at test time |
| R12 | Sort is ignored in some search states | Low | High | One early run showed no change, a re-check passed | Search, sort without touching the slider |
| R13 | Inconsistent display (no count on category pages, $46.5 vs $46.50) | High | Low | Seen in exploration, hurts "easy to understand" | Visual check |
| R14 | Unrequested CO₂ sort behaves incorrectly | Medium | Low | Not in the brief | Ask the product owner |

## 5. Scenarios

**Sources:** Brief (S1-S4), Assumption (A#), Product owner (`PO`, answers received Thu 10 Dec), API documentation (Swagger, not read yet).
**Observed API parameters (Network tab, to confirm in Swagger):** `q`, `by_category` (comma-separated ids), `between=price,min,max`, `sort=field,direction` such as `price,asc`, `page` (starts at 0), `is_rental`. Search goes through `/products/search?q=`, filters through `/products`. The method shows as QUERY. These describe how to run a check, not what the right answer is.
**Expected results never use "what the app does today" as the source.**

### Search

| ID | Scenario | Steps | Expected result | Source | Layer | Automate |
|---|---|---|---|---|---|---|
| SR-01 | Exact name (positive) | Read a product name from the API at runtime, search it | That product is in the results, and the page shows a count | Brief S1 | UI | Y |
| SR-02 | Term inside a longer name | Search `hammer` | Sledgehammer is included, since its name contains the term | PO (A2) | UI | Y |
| SR-03 | Same term, both request paths | Search `hammer` via search, then via `/products` with `q` | Same set of products | PO (A2), A17, Brief S4 | API | Y |
| SR-04 | Partial name | Search the first three letters of a known product | The known product is included | PO (A2) | API | Y |
| SR-05 | Case insensitivity | Search lower, UPPER and Mixed case | Identical results | PO (A1) | API | Y |
| SR-06 | No match (negative) | Search `zzqxj` | Zero results, a clear message and a count of 0 | PO (A5), A15 | UI | Y |
| SR-07 | Empty search (boundary) | Submit an empty search | The full catalogue is shown, with no product held back by an untouched price range | PO (A4) | UI and API | N |
| SR-08 | Spaces around the term | Search `" hammer "` | Same results as `hammer` | PO | API | N |
| SR-09 | Special characters and a very long term | `%`, `'`, `<b>`, 500 characters | Characters are treated as plain text and the page never breaks | PO, A25 | UI and API | N |
| SR-10 | Slider after a search | Search `hammer`, read the slider | Slider unchanged from before the search | A19, Q4 | UI | N |

### Filter

| ID | Scenario | Steps | Expected result | Source | Layer | Automate |
|---|---|---|---|---|---|---|
| FL-01 | One category | Take a category id from the categories data at runtime, filter by it | Every result belongs to that category, and the list is not empty | Brief S2 | API | Y |
| FL-02 | Category in the UI | Pick a category from the menu | Results match the category, same products as FL-01 | Brief S2, S4 | UI | Y |
| FL-03 | Parent category | Filter by a parent, then by each of its subcategories | Parent results include every subcategory's products | A18 | API | N |
| FL-04 | Two categories | Tick two categories | Results from either, no duplicates | A12 | UI | N |
| FL-05 | Price range, typical | Filter with min and max in the middle of the price range | Every price inside [min, max] | Brief S2 | API | Y |
| FL-06 | Boundary: price equals min and max | Take a real product price P, filter min = max = P | That product is included | PO (A6) | API | Y |
| FL-07 | Boundary: just outside | Filter max = P minus 0.01 | That product is excluded | PO (A6) | API | N |
| FL-08 | Invalid range: min above max | Min 100, max 10 | Empty result or a clear message, no error | PO (A5), A7 | UI and API | N |
| FL-09 | Negative and non-numeric price | `-5`, `abc` | No error, no wrong results | A7 | API | N |
| FL-10 | Search plus category plus price | Apply all three | Every result satisfies all three | PO (A8), Brief S1-S2 | API | Y |
| FL-11 | Filter that matches nothing | A range containing no products | A clear no-results message | PO (A5) | UI | N |
| FL-12 | Reset | Apply filters, then reset | Full list returns | A15 | UI | N |
| FL-13 | Default price range hides nothing. **Run by hand 10 Dec: FAIL (DEF-02).** Slider loaded at 1-100 and the list ended at Wood Saw. [At 100](evidence/FL-13-slider-100.png), [at 200](evidence/FL-13-slider-200.png) | Load the page, change nothing, sort by name, walk to the last page | No product is hidden by a range the shopper did not choose | Brief S4, A15, A20 | UI and API | Y |

### Sort

| ID | Scenario | Steps | Expected result | Source | Layer | Automate |
|---|---|---|---|---|---|---|
| SO-01 | Name A-Z | Choose Name (A - Z) | Names in alphabetical order, case-insensitive | Brief S3, A10 | UI | Y |
| SO-02 | Name Z-A | Choose Name (Z - A) | Reverse of SO-01 | Brief S3, A10 | API | Y |
| SO-03 | Price low-high | Choose Price (Low - High) | Prices never decrease | Brief S3 | UI | Y |
| SO-04 | Price high-low | Choose Price (High - Low) | Prices never increase | Brief S3 | API | Y |
| SO-05 | Sort across pages | Price sort, collect every page | The whole sequence is ordered, not only each page | PO (A13), Brief S3 | API | Y |
| SO-06 | No repeats or gaps across pages | Walk every page of a sort | Each product exactly once, total matches the reported total | Brief S4, PO (A13), A23 | API | Y |
| SO-07 | Sort plus search plus filters | Apply all, then sort | Results satisfy the filters and are ordered | PO (A8), A11 | API | Y |
| SO-08 | Sort persists after a filter change | Sort, then change category | Sort still applied | A11 | UI | N |
| SO-09 | Sort without touching the slider | Search `hammer`, choose a sort | Results reorder | A11, R12 | UI | N |
| SO-10 | Default order is stable | Load the list twice | Same order both times | A9 | API | N |

### Quality attributes

| ID | Scenario | Steps | Expected result | Source | Layer | Automate |
|---|---|---|---|---|---|---|
| QA-01 | UI versus API for the same filters | Same category, price and sort in both | Same products and order | Brief S4 | UI and API | Y |
| QA-02 | Result count on every results page | Search, then a category page | A count is visible on both | A15, Q10 | UI | N |
| QA-03 | Response time | Time search, filter and sort calls, five runs | About 2 seconds or less each | PO (A14) | API | N |
| QA-04 | Out-of-stock handling | Find an out-of-stock product, search and sort it | Behaves like any product, clearly marked | A26 | UI | N |
| QA-05 | Category list versus categories data | Compare the menu with the categories data | Same categories | Brief S2 | UI and API | N |

### Added after the gap review

| ID | Scenario | Steps | Expected result | Source | Layer | Automate |
|---|---|---|---|---|---|---|
| SO-11 | Equal prices across pages | Price sort where several products share a price (read prices at runtime), walk every page | Each product exactly once, none skipped at a page break | Brief S3, PO (A13), A23 | API | N |
| FL-14 | Page beyond the last, and a negative page | Request `page` past `last_page`, then `page=-1` | An empty list or a clear error, never an error page or repeated products | A7 | API | N |
| SR-11 | Multi-word search | Search `claw hammer` | Products matching both words are returned, no error | PO (A2), A3 | API | N |
| QA-06 | Count matches the list | Search and filter, compare the count shown with `total` and the products across all pages | The numbers are equal | A21, Brief S4 | UI and API | N |
| QA-07 | Rentals treated consistently | Compare search and filter results for a term that has rental products | Same treatment on both paths | A22 | API | N |

## What was run

The "Automate" column above is the original intention. This is what happened.

| Status | Count | Scenarios |
|---|---|---|
| Automated | 2 | SR-02, SR-03 |
| By hand, complete | 1 | FL-13 |
| By hand, partly (seen during exploration) | 8 | SR-05, SR-06, SR-10, FL-04, SO-01, SO-05, SO-08, SO-09 |
| Skipped | 32 | SR-01, SR-04, SR-07, SR-08, SR-09, SR-11, FL-01, FL-02, FL-03, FL-05 to FL-12, FL-14, SO-02, SO-03, SO-04, SO-06, SO-07, SO-10, SO-11, QA-01 to QA-07 |

| ID | Result |
|---|---|
| SR-02 | Fails: DEF-01 |
| SR-03 | Fails: DEF-01 |
| FL-13 | Fails: DEF-02 |
| SR-05 | `hammer` and `HAMMER` both gave 6 in the UI. Mixed case and API not checked |
| SR-06 | No-results message seen. Count of 0 not recorded |
| SR-10 | Slider changed from 1-200 to 0-100 after a search. Expected result rests on A19 (open) |
| FL-04 | Results came from either category. Duplicates not recorded |
| SO-01 | Order matched on one list |
| SO-05 | Price sort passed at one page break only |
| SO-08 | Sort held with the slider at 0-200. Category change not recorded |
| SO-09 | A re-check passed after one early run showed no change |

A smoke test (home page loads) is also automated. It has no scenario ID.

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
- The live site is confirmed to match the release.

**Ship with known risks** if:
- Only Medium and Low defects remain (a missing count on a page, price formatting, odd input handled awkwardly without breaking the page), each written up with a workaround or follow-up.
- Or the live site could not be confirmed as the release. Then the recommendation is conditional and says so.

**Hold** if any of these is true:
- A search returns different products depending on the request path (R1, R3), for example `hammer` missing Sledgehammer. The PO's partial-match answer says it should appear, so on the 9 Dec evidence this criterion is met unless a re-run shows it fixed.
- The page applies a price range the shopper did not choose and hides products because of it (R8, A20), for example the default 1-100 hiding products over $100.
- The price filter includes or excludes products wrongly at a boundary.
- A sort gives the wrong order, or only sorts one page.
- Search, category and price combined returns a product that breaks a criterion.
- The UI shows results that disagree with the API for the same query.
- Special characters or odd input break the page.
- A search or filter with no results shows a blank page.
- Search, filter or sort regularly takes much longer than about 2 seconds under normal conditions.

---

## Appendix: automation order (riskiest first)

| Order | Scenario | Layer | Risk |
|---|---|---|---|
| 1 | SR-03 and SR-02: same term on both paths, term inside a longer name | API | R1, R3 |
| 2 | FL-13: untouched price range hides nothing (expected result rests on A20) | UI and API | R8 |
| 3 | FL-06: price boundary, min = max = a real price | API | R2 |
| 4 | FL-10: search plus category plus price | API | R7 |
| 5 | SO-05 and SO-06: price sort across all pages | API | R6 |
| 6 | SR-01: search by exact name | UI | Main shopper journey |

If time runs short, drop from the bottom.

## Open items
- Confirm the parameter names in Swagger (read from the Network tab so far).
- Confirm the request method for the search call.
- Confirm the sort value for CO₂ rating. Name sort is confirmed: `name,asc` and `name,desc`.
- Get answers to the open questions, above all Q14 (default price range) and Q11 (live site versus release).

## Changes after the product owner's answers (10 Dec)
- Assumptions settled: A1, A2, A4, A5, A6, A8, A13, A14. A15 partly.
- Added A23 to A25 for the "not decided" answers, and A26 for out-of-stock products.
- Risks: R3 likelihood raised to High. R15 added (special characters and spaces).
- Scenarios: sources moved to PO where settled. SR-07, SR-09 and QA-03 expected results tightened.
- Release criteria: the search mismatch Hold condition no longer waits on the product owner.
- Automation order: FL-13 moved to second, FL-10 ahead of the sort test.
