import { type Locator, type Page } from "@playwright/test";

export type SearchBody = { data: { name: string }[]; last_page: number };

export class SearchPage {
  readonly searchBox: Locator;
  readonly searchButton: Locator;
  readonly productNames: Locator;

  constructor(private readonly page: Page) {
    this.searchBox = page.getByRole("textbox", { name: "Search" });
    this.searchButton = page.getByRole("button", { name: "Search", exact: true });
    this.productNames = page.getByRole("heading", { level: 5 });
  }

  async open(): Promise<void> {
    await this.page.goto("/");
    await this.productNames.first().waitFor();
  }

  /** Searches and returns the response the page received, so the caller can wait for it to render. */
  async search(term: string): Promise<SearchBody> {
    const responsePromise = this.page.waitForResponse(
      (r) => r.url().includes("/products/search") && r.request().method() !== "OPTIONS",
    );
    await this.searchBox.fill(term);
    await this.searchButton.click();
    const response = await responsePromise;
    return (await response.json()) as SearchBody;
  }
}
