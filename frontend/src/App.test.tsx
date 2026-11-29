import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { axe } from "vitest-axe";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "./App";

function renderApp(path = "/") {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("app shell", () => {
  it("has header, nav, main and footer landmarks", () => {
    renderApp();

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("navigation")).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("shows the contact links in the footer", () => {
    renderApp();

    const footer = within(screen.getByRole("contentinfo"));
    expect(
      footer.getByRole("list", { name: "Contact" }),
    ).toBeInTheDocument();
    expect(footer.getAllByRole("link")).toHaveLength(3);
  });

  it("reaches the contact links by keyboard, after the nav", async () => {
    const user = userEvent.setup();
    renderApp();

    // Skip link, then Home, About, Blog, then the three contact links.
    for (let press = 0; press < 7; press++) await user.tab();

    expect(screen.getByRole("link", { name: "Email" })).toHaveFocus();
  });

  it("has a skip link as the first focusable element that moves focus to main", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.tab();
    const skipLink = screen.getByRole("link", { name: /skip to content/i });
    expect(skipLink).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(screen.getByRole("main")).toHaveFocus();
  });

  it("lists Home, About and Blog in the nav, and nothing else", () => {
    renderApp();

    const links = within(screen.getByRole("navigation")).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      "Home",
      "About",
      "Blog",
    ]);
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/",
      "/about",
      "/blog",
    ]);
  });

  it("does not link to /admin anywhere", () => {
    renderApp();

    const hrefs = screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"));
    expect(hrefs.some((href) => href?.startsWith("/admin"))).toBe(false);
  });

  it.each([
    ["/", "Home"],
    ["/about", "About"],
    ["/blog", "Blog"],
  ])("shows the %s placeholder and marks its nav link as current", (path, name) => {
    renderApp(path);

    expect(screen.getByRole("heading", { level: 1, name })).toBeInTheDocument();

    const nav = within(screen.getByRole("navigation"));
    expect(nav.getByRole("link", { name })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(nav.getAllByRole("link", { current: "page" })).toHaveLength(1);
  });

  it("keeps the health page reachable at /health but out of the nav", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(Response.json({ status: "UP" }))),
    );
    renderApp("/health");

    expect(await screen.findByText(/API status: UP/)).toBeInTheDocument();
    expect(
      within(screen.getByRole("navigation")).queryByRole("link", {
        name: /health/i,
      }),
    ).not.toBeInTheDocument();
  });

  it.each(["/", "/about", "/blog"])("has no axe violations on %s", async (path) => {
    const { container } = renderApp(path);

    expect(await axe(container)).toHaveNoViolations();
  });
});
