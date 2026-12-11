# Toolshop 2.4 tests: product search, filter and sort

Playwright tests against the live Toolshop site and API, which stand in for release 2.4.

## Run the tests

```bash
npm ci
npx playwright install chromium
npx playwright test
```

Needs Node.js and internet access. No `.env` is needed for the default URLs.

## What the suite covers

| Test | Layer | Checks |
| --- | --- | --- |
| Smoke | UI | The home page loads |
| SR-02 | UI, with data from the API | Searching `hammer` shows every product with `hammer` in its name |
| SR-03 | API | `/products/search` and `/products?q=` return the same products for `hammer` |

## What it doesn't cover

- No automated tests for filtering or sorting, including the price boundary (FL-06).
- Search is automated for one term only (`hammer`), and rentals are left out of the comparison.
- Mobile, cross-browser, accessibility, load and security testing.
- SR-02 is marked as an expected failure, so it would not report a second missing product.

The release decision is in the [release recommendation](docs/release-recommendation.md).

Scenario-by-scenario status is in the [test plan](docs/test-plan.md#what-was-run).

## Known defects

| Defect | Severity | Problem | In the suite |
| --- | --- | --- | --- |
| [DEF-01](docs/defects.md) | High | Searching `hammer` misses Sledgehammer | SR-02 and SR-03, expected failures (`test.fail`) |
| [DEF-02](docs/defects.md) | High | The default price range hides products over $100 | Not automated. Found by hand (FL-13) |

While DEF-01 is present, the expected failures are reported as passed. Once it is fixed they are reported as failed: remove the `test.fail` line then.
