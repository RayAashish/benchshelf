// @vitest-environment jsdom
import fs from "node:fs";
import path from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../src/App";
import { getAllTools } from "../src/core/registry";

describe("local privacy visibility across UI & routes", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem("benchshelf.store.welcomeCompleted", "true");
    window.location.hash = "#/";
  });

  it("renders the always-visible header chip, opens popover, and navigates to the Privacy page", () => {
    render(<App />);

    const chip = screen.getByTestId("header-privacy-chip");
    expect(chip).toHaveTextContent("On your computer");

    fireEvent.click(chip);
    expect(
      screen.getByText(
        "Everything runs on this computer. No uploads, no accounts, no tracking. It works with Wi-Fi turned off."
      )
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Learn more" }));
    expect(screen.getByRole("heading", { name: "100% on your computer" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "How to check this yourself" })).toBeInTheDocument();
  });

  it("shows dynamic ready tool count on Home and privacy line on every tool screen", () => {
    render(<App />);

    const count = getAllTools().length;
    expect(screen.getByTestId("home-tool-count")).toHaveTextContent(
      `${count} tools, all on your computer`
    );

    window.location.hash = "#/tool/image-compress";
    fireEvent(window, new HashChangeEvent("hashchange"));
    expect(screen.getByTestId("tool-privacy-line")).toHaveTextContent(
      "Your file stays on this computer."
    );
    expect(screen.getByRole("button", { name: /How to use this tool/i })).toBeInTheDocument();
  });

  it("restricts report-problem template from asking users to attach private files", () => {
    const openerSrc = fs.readFileSync(
      path.join(process.cwd(), "src/core/runtime/opener.ts"),
      "utf8"
    );
    const constantsSrc = fs.readFileSync(path.join(process.cwd(), "src/core/constants.ts"), "utf8");
    expect(openerSrc).toContain("DO NOT attach private");
    expect(constantsSrc).toContain("https://buymeacoffee.com/benchshelf");
    expect(constantsSrc).toContain("https://github.com/RayAashish/benchshelf/issues/new");
  });
});
