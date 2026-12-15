// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../src/App";
import { PIN_LIMIT } from "../src/core/constants";
import { getAllTools } from "../src/core/registry";
import { AppStateProvider, useAppState } from "../src/core/state/appState";

function PinHarness({ onReady }: { onReady?: () => void }) {
  const state = useAppState();
  if (onReady && state.hydrated) onReady();
  return (
    <div>
      <div data-testid="pinned-ids">{JSON.stringify(state.pinnedIds)}</div>
      <div data-testid="recent-ids">{JSON.stringify(state.recentIds)}</div>
      <div data-testid="pin-notice">{state.pinNotice ?? ""}</div>
      <button
        type="button"
        onClick={() => {
          const all = getAllTools();
          for (let i = 0; i < PIN_LIMIT; i++) {
            state.togglePin(all[i].id);
          }
        }}
      >
        Pin 20 tools
      </button>
      <button
        type="button"
        onClick={() => {
          const tool21 = getAllTools()[PIN_LIMIT];
          state.togglePin(tool21.id);
        }}
      >
        Try 21st pin
      </button>
      <button type="button" onClick={() => state.movePin(state.pinnedIds[1], "up")}>
        Move second up
      </button>
      <button
        type="button"
        onClick={() => {
          const all = getAllTools();
          for (let i = 0; i < 10; i++) state.recordRecent(all[i].id);
        }}
      >
        Record 10 recents
      </button>
      <button type="button" onClick={() => void state.clearAllLocalData()}>
        Clear data
      </button>
    </div>
  );
}

describe("welcome tour, pinning (max 20), recents, and local data cleanup", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = "#/";
  });

  it("shows first-run 3-screen Welcome tour once, persists dismissal, and reopens from Help", async () => {
    const firstRender = render(<App />);

    await waitFor(() => {
      expect(screen.getByTestId("welcome-modal")).toBeInTheDocument();
    });
    expect(screen.getByText("Meet Benchshelf")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(
      screen.getByText("Your file → this computer → your result. Nothing in between.")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Three simple steps")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Start using Benchshelf" }));
    expect(screen.queryByTestId("welcome-modal")).not.toBeInTheDocument();

    // Remounting does not show it again
    firstRender.unmount();
    render(<App />);
    await waitFor(() => {
      expect(screen.getByTestId("home-tool-count")).toBeInTheDocument();
    });
    expect(screen.queryByTestId("welcome-modal")).not.toBeInTheDocument();

    // Reopenable via Help -> Welcome tour
    fireEvent.click(screen.getByRole("button", { name: "Help" }));
    fireEvent.click(screen.getByRole("button", { name: "Welcome tour" }));
    expect(screen.getByTestId("welcome-modal")).toBeInTheDocument();
  });

  it("enforces max 20 pins, rejects 21st, reorders cleanly, persists across restarts, and cleans invalid IDs", async () => {
    window.localStorage.setItem(
      "benchshelf.store.pinnedIds",
      JSON.stringify(["does-not-exist", "http-client"])
    );

    const view = render(
      <AppStateProvider>
        <PinHarness />
      </AppStateProvider>
    );

    // Invalid/excluded tools cleaned on load
    await waitFor(() => {
      expect(screen.getByTestId("pinned-ids").textContent).toBe("[]");
    });

    fireEvent.click(screen.getByRole("button", { name: "Pin 20 tools" }));
    const after20 = JSON.parse(screen.getByTestId("pinned-ids").textContent || "[]") as string[];
    expect(after20).toHaveLength(20);
    expect(screen.getByTestId("pin-notice").textContent).toBe("");

    // 21st pin rejected with friendly message
    fireEvent.click(screen.getByRole("button", { name: "Try 21st pin" }));
    expect(screen.getByTestId("pin-notice").textContent).toBe(
      "You can pin up to 20 tools. Unpin one to add another."
    );
    expect(JSON.parse(screen.getByTestId("pinned-ids").textContent || "[]")).toHaveLength(20);

    // Reorder second pin up to index 0
    const expectedFirst = after20[1];
    fireEvent.click(screen.getByRole("button", { name: "Move second up" }));
    const reordered = JSON.parse(screen.getByTestId("pinned-ids").textContent || "[]") as string[];
    expect(reordered[0]).toBe(expectedFirst);

    // Order persists across remount
    await waitFor(() => {
      expect(window.localStorage.getItem("benchshelf.store.pinnedIds")).toBe(
        JSON.stringify(reordered)
      );
    });
    view.unmount();
    render(
      <AppStateProvider>
        <PinHarness />
      </AppStateProvider>
    );
    await waitFor(() => {
      expect(screen.getByTestId("pinned-ids").textContent).toBe(JSON.stringify(reordered));
    });

    // Recent limit 8 & clear all local data
    fireEvent.click(screen.getByRole("button", { name: "Record 10 recents" }));
    expect(JSON.parse(screen.getByTestId("recent-ids").textContent || "[]")).toHaveLength(8);

    fireEvent.click(screen.getByRole("button", { name: "Clear data" }));
    await waitFor(() => {
      expect(screen.getByTestId("pinned-ids").textContent).toBe("[]");
      expect(screen.getByTestId("recent-ids").textContent).toBe("[]");
    });
  });
});
