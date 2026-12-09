import { test, expect, type APIRequestContext } from "@playwright/test";
import { SearchPage } from "./pages/SearchPage";

const API = process.env.TOOLSHOP_API_URL ?? "https://api.practicesoftwaretesting.com";

/** Every non-rental product name in the catalogue, read at run time. */
async function catalogueNames(request: APIRequestContext): Promise<string[]> {
  const products = new Map<string, string>();
  let lastPage = 1;
  for (let page = 1; page <= lastPage; page++) {
    const response = await request.get(`${API}/products?page=${page}`);
    expect(response.ok(), `catalogue page ${page}: HTTP ${response.status()}`).toBeTruthy();
    const body = await response.json();
    lastPage = body.last_page;
    for (const p of body.data) {
      if (!p.is_rental) products.set(p.id, p.name.trim());
    }
  }
  return [...products.values()];
}

// Expected: every product whose name contains the term is shown.
// Source: product owner answer "Does search match part of a name? Yes, anywhere in the name."
test("SR-02: search finds a term inside a longer product name", async ({ page, request }) => {
  const term = "hammer";
  const expected = (await catalogueNames(request)).filter((n) => n.toLowerCase().includes(term));
  expect(
    expected.some((n) => /\Bhammer/i.test(n)),
    "test data: a product with the term inside a longer word",
  ).toBeTruthy();

  const searchPage = new SearchPage(page);
  await searchPage.open();
  const body = await searchPage.search(term);
  expect(body.last_page, "this test reads one page of results").toBe(1);
  await expect(searchPage.productNames).toHaveCount(body.data.length);

  const shown = (await searchPage.productNames.allInnerTexts()).map((n) => n.trim());
  const missing = expected.filter((n) => !shown.includes(n));
  // DEF-01: searching "hammer" does not show Sledgehammer, although the product owner
  // says search matches anywhere in the name. Remove this mark when DEF-01 is fixed.
  test.fail(true, "DEF-01: search misses a term inside a longer name");
  expect(missing, `products containing "${term}" that the page did not show`).toEqual([]);
});
