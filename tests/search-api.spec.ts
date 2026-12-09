import { test, expect, type APIRequestContext } from "@playwright/test";

const API = process.env.TOOLSHOP_API_URL ?? "https://api.practicesoftwaretesting.com";

type Product = { id: string; name: string; is_rental: boolean };

/** Reads every page of a product list and returns each non-rental product once. */
async function allProducts(request: APIRequestContext, path: string): Promise<Product[]> {
  const products = new Map<string, Product>();
  let lastPage = 1;
  for (let page = 1; page <= lastPage; page++) {
    const url = `${API}${path}${path.includes("?") ? "&" : "?"}page=${page}`;
    const response = await request.get(url);
    expect(response.ok(), `${url}: HTTP ${response.status()}`).toBeTruthy();
    const body = await response.json();
    lastPage = body.last_page;
    for (const p of body.data as Product[]) {
      if (!p.is_rental) products.set(p.id, p);
    }
  }
  return [...products.values()];
}

const names = (products: Product[]) => products.map((p) => p.name.trim()).sort();

// Expected: both paths return the same products for the same term.
// Source: product owner answer "search matches anywhere in the name" and assumption A17.
test("SR-03: the same term gives the same products on both request paths", async ({ request }) => {
  const term = "hammer";
  const catalogue = await allProducts(request, "/products");
  const viaSearch = await allProducts(request, `/products/search?q=${term}`);
  const viaList = await allProducts(request, `/products?q=${term}`);

  expect(viaSearch.length, "test data: the search path returns something").toBeGreaterThan(0);
  expect(viaList.length, "the list path applied the term").toBeLessThan(catalogue.length);
  // DEF-01: /products/search misses Sledgehammer for "hammer", while /products?q=hammer
  // returns it. Remove this mark when DEF-01 is fixed.
  test.fail(true, "DEF-01: search misses a term inside a longer name");

  expect(names(viaSearch), "search path compared with list path").toEqual(names(viaList));
});
