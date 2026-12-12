import { Provider } from "react-redux";
import { Router } from "react-router-dom";
import { createMemoryHistory } from "history";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { render, screen, userEvent } from "../../../testingLibraryUtils";
import i18n from "../../../i18n/i18n";
import createStore from "../../../store/createStore";
import UnitBrowserHeader from "../UnitBrowserHeader";

const renderHeaderAt = (url: string) => {
  const history = createMemoryHistory({ initialEntries: [url] });
  const { store } = createStore();

  render(
    <Provider store={store as never}>
      <Router history={history}>
        <UnitBrowserHeader onViewChange={vi.fn()} />
      </Router>
    </Provider>,
  );

  return history;
};

const searchFor = async (term: string) => {
  const input = screen.getByRole("combobox");
  await userEvent.type(input, `${term}{Enter}`);
};

describe("UnitBrowserHeader search", () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn(async () =>
      new Response(JSON.stringify({ results: [] }), {
        headers: { "Content-Type": "application/json" },
      }),
    ) as typeof fetch;
  });

  afterEach(async () => {
    await i18n.changeLanguage("fi");
  });

  it.each(["fi", "sv", "en"])(
    "opens the search results in the current language (%s) and keeps the search",
    async (language) => {
      await i18n.changeLanguage(language);
      const history = renderHeaderAt(`/${language}/?sport=ski`);

      await searchFor("latu");

      expect(history.location.pathname).toBe(`/${language}/search`);
      const params = new URLSearchParams(history.location.search);
      expect(params.get("q")).toBe("latu");
      expect(params.get("sport")).toBe("ski");
    },
  );

  it("does not change the language when searching", async () => {
    await i18n.changeLanguage("sv");
    renderHeaderAt("/sv/?sport=ski");

    await searchFor("latu");

    expect(i18n.language).toBe("sv");
  });
});
