# Recommendation: HOLD Toolshop 2.4 product search, filter and sort

**Final, Fri 11 Dec 2026.** Based on the release criteria in [section 7 of the test plan](test-plan.md#7-release-criteria).

Shoppers can miss products that are for sale, both when they search and when they have not filtered anything. This meets two of the Hold conditions ([DEF-01 and DEF-02](defects.md)).

## Evidence

- **DEF-01, search misses products (High).** Searching `hammer` does not return Sledgehammer, although the product owner says search matches anywhere in the name. `/products?q=hammer` does return it. [SR-02](../tests/search.spec.ts) (UI) and [SR-03](../tests/search-api.spec.ts) (API) failed as expected on 11 Dec.
- **DEF-02, the default price range hides products (High).** The slider starts at 1-100, which hides Wooden Workbench ($172.52) and Workbench with Drawers ($178.20). Found by hand, last seen 10 Dec: [slider at 100](evidence/FL-13-slider-100.png), [slider at 200](evidence/FL-13-slider-200.png). The expected result rests on assumption A20, which the product owner has not confirmed.

Details are in [defects.md](defects.md). The suite reports "3 passed", but two of those are expected failures for DEF-01. Only the [smoke test](../tests/smoke.spec.ts) passed normally.

## Release criteria

### Ship criteria (all must hold)

| Criterion | Met? | Why |
| --- | --- | --- |
| Search, category filter, price filter and sort return correct results | No | Search fails (DEF-01). Filters and sort are mostly untested ([what was run](test-plan.md#what-was-run)) |
| The same term returns the same products on every path | No | [SR-03](../tests/search-api.spec.ts) |
| No open defect where shoppers see wrong, missing or misordered products | No | [DEF-01, DEF-02](defects.md) |
| The live site is confirmed to match the release | No | Not confirmed. The footer shows v2.5 ([plan, section 6](test-plan.md#6-test-data-and-environment)) |

### Hold conditions (any one is enough)

| Condition | Status |
| --- | --- |
| Search results differ by request path | **Triggered** ([DEF-01](defects.md), [SR-03](../tests/search-api.spec.ts)) |
| An unchosen price range hides products | **Triggered** ([DEF-02](defects.md), [screenshot](evidence/FL-13-slider-100.png), rests on A20) |
| Price filter wrong at a boundary | Not tested |
| Sort wrong, or only sorts one page | None seen. [Partly tested by hand](test-plan.md#what-was-run) |
| Combined search, category and price breaks a criterion | Not fully tested |
| UI disagrees with the API for the same query | Not tested |
| Special characters or odd input break the page | Not tested |
| No results shows a blank page | Not seen. [A message was shown](test-plan.md#what-was-run) |
| Regularly much slower than about 2 seconds | Not measured |

## What was not tested

Of 43 planned scenarios, 2 were automated, 1 was run fully by hand, 8 were partly seen by hand and 32 were skipped. See [what was run](test-plan.md#what-was-run).

## Biggest remaining risk

**The price filter at its boundaries (R2, FL-06) has no result at all** ([not run](test-plan.md#what-was-run)). If a product priced exactly at the minimum or maximum is left out, shoppers lose more products without knowing it.

## What would change my mind

I would move to **Ship with known risks** if all of these happen:

1. DEF-01 is fixed: SR-02 and SR-03 pass with `test.fail` removed.
2. DEF-02 is fixed, or the product owner confirms that the 1-100 default is intended.
3. FL-06 (price boundary) and FL-10 (search, category and price together) pass.
4. The remaining defects, if any, are only Medium or Low.

If the live site still cannot be confirmed as release 2.4, the recommendation stays conditional. A full **Ship** also needs that confirmation and passing results for category filter, price filter and sort.
