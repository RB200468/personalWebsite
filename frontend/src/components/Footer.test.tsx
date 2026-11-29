import { render, screen, within } from "@testing-library/react";
import { axe } from "vitest-axe";
import { describe, expect, it } from "vitest";
import { contactLinks } from "../config/contactLinks";
import Footer from "./Footer";

function contactList() {
  return screen.getByRole("list", { name: "Contact" });
}

describe("Footer", () => {
  it("is the page footer landmark", () => {
    render(<Footer />);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("lists GitHub, LinkedIn and Email links in a list labelled Contact", () => {
    render(<Footer />);

    const links = within(contactList()).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      "GitHub",
      "LinkedIn",
      "Email",
    ]);
  });

  it("takes every link target from the contact links config", () => {
    render(<Footer />);

    for (const { label, href } of contactLinks) {
      expect(
        within(contactList()).getByRole("link", { name: label }),
      ).toHaveAttribute("href", href);
    }
  });

  it("uses a mailto: link for email and https links for the rest", () => {
    const byLabel = Object.fromEntries(
      contactLinks.map(({ label, href }) => [label, href]),
    );

    expect(byLabel.Email).toMatch(/^mailto:.+@.+/);
    expect(byLabel.GitHub).toMatch(/^https:\/\/github\.com\//);
    expect(byLabel.LinkedIn).toMatch(/^https:\/\/(www\.)?linkedin\.com\//);
  });

  it("opens links normally, with no new tab", () => {
    render(<Footer />);

    for (const link of within(contactList()).getAllByRole("link")) {
      expect(link).not.toHaveAttribute("target");
    }
  });

  it("has no axe violations", async () => {
    const { container } = render(<Footer />);

    expect(await axe(container)).toHaveNoViolations();
  });
});
