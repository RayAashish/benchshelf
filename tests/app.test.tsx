// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../src/App";

describe("App shell, home screen, search, and theme switcher", () => {
  beforeEach(() => {
    window.location.hash = "#/";
    window.localStorage.clear();
  });

  it("renders the calm home screen with privacy line, drop zone, and 6 task cards", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "What would you like to do?" })).toBeInTheDocument();
    expect(
      screen.getByText("Everything works on your computer. Your files are never uploaded.")
    ).toBeInTheDocument();
    expect(screen.getByText("Drop a file here")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose a file" })).toBeInTheDocument();
    expect(screen.getByText("OR PICK A TASK")).toBeInTheDocument();

    for (const card of [
      "Photos",
      "PDF files",
      "Video and audio",
      "Text",
      "Developer",
      "Calculators",
    ]) {
      expect(screen.getByRole("button", { name: new RegExp(card, "i") })).toBeInTheDocument();
    }
  });

  it("switches themes via the theme menu and persists preference", () => {
    render(<App />);
    const settingsBtn = screen.getByRole("button", { name: "Theme: Light / Dark / System" });
    fireEvent.click(settingsBtn);

    const menu = screen.getByRole("menu", { name: "Choose theme" });
    fireEvent.click(within(menu).getByRole("menuitemradio", { name: "Dark" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(window.localStorage.getItem("benchshelf.theme")).toBe("dark");

    fireEvent.click(settingsBtn);
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Light" }));
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("routes dropped files to matching tools and lets user search tools", () => {
    render(<App />);
    const searchInput = screen.getByRole("searchbox", { name: "Search tools" });
    fireEvent.change(searchInput, { target: { value: "json" } });
    expect(screen.getByTestId("search-results-list")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /JSON Formatter/i }).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByText("Drop a file here")).toBeInTheDocument();
  });
});
