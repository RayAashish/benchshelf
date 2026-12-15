// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getLocale, setLocale, t } from "../src/core/i18n";
import {
  getLastSavedNativePath,
  pickDirectoryWithDialog,
  revealSavedFileInFinder,
  saveOutputFile,
  setSavePreferences,
  subscribeLastSavedPath,
} from "../src/core/runtime/fileTypes";
import { openBuyMeACoffee, openReportProblem } from "../src/core/runtime/opener";
import {
  clearAllStoreValues,
  readStoreValue,
  writeStoreValue,
} from "../src/core/storage/localStore";
import { BeforeAfterPreview } from "../src/core/ui/BeforeAfterPreview";

const mockInvoke = vi.fn();
const mockOpenDialog = vi.fn();
const mockSaveDialog = vi.fn();
const mockOpenUrl = vi.fn();
const storeMap = new Map<string, unknown>();

vi.mock("@tauri-apps/api/core", () => ({
  invoke: (...args: unknown[]) => mockInvoke(...args),
}));

vi.mock("@tauri-apps/plugin-dialog", () => ({
  open: (...args: unknown[]) => mockOpenDialog(...args),
  save: (...args: unknown[]) => mockSaveDialog(...args),
}));

vi.mock("@tauri-apps/plugin-opener", () => ({
  openUrl: (...args: unknown[]) => mockOpenUrl(...args),
}));

vi.mock("@tauri-apps/plugin-store", () => ({
  load: async () => ({
    get: async (k: string) => storeMap.get(k),
    set: async (k: string, v: unknown) => {
      storeMap.set(k, v);
    },
    delete: async (k: string) => storeMap.delete(k),
    clear: async () => {
      storeMap.clear();
    },
    save: async () => {},
  }),
}));

describe("core UI & runtime coverage helpers", () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
    mockInvoke.mockReset();
    mockOpenDialog.mockReset();
    mockSaveDialog.mockReset();
    mockOpenUrl.mockReset();
    storeMap.clear();
  });

  it("renders BeforeAfterPreview and adjusts split slider", () => {
    const prevCreate = URL.createObjectURL;
    const prevRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => "blob:mock");
    URL.revokeObjectURL = vi.fn();

    try {
      const a = new Uint8Array([1, 2, 3, 4]);
      const b = new Uint8Array([1, 2]);
      const view = render(
        <BeforeAfterPreview
          beforeBytes={a}
          afterBytes={b}
          beforeMeta="100 × 100"
          afterMeta="50 × 50"
        />
      );
      expect(screen.getByLabelText("Before and after preview")).toBeInTheDocument();
      const slider = screen.getByLabelText("Before and after comparison slider");
      fireEvent.change(slider, { target: { value: "75" } });
      expect(screen.getByText("75%")).toBeInTheDocument();
      view.unmount();
      expect(URL.revokeObjectURL).toHaveBeenCalled();
    } finally {
      URL.createObjectURL = prevCreate;
      URL.revokeObjectURL = prevRevoke;
    }
  });

  it("covers i18n, opener links, Tauri store, unique saving, and Reveal in Finder", async () => {
    expect(getLocale()).toBe("en");
    setLocale("en");
    expect(t("noSearchResultsTitle", { query: "xyz" })).toContain("“xyz”");

    const winOpen = vi.spyOn(window, "open").mockImplementation(() => null);
    await openBuyMeACoffee();
    await openReportProblem("0.2.0", "abc");
    expect(winOpen).toHaveBeenCalledTimes(2);
    winOpen.mockRestore();

    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {};
    await openBuyMeACoffee();
    await openReportProblem("0.2.0", "abc");
    expect(mockOpenUrl).toHaveBeenCalledTimes(2);

    await writeStoreValue("pinnedIds", ["image-compress"]);
    expect(await readStoreValue<string[]>("pinnedIds", [])).toEqual(["image-compress"]);
    await clearAllStoreValues(["pinnedIds"]);
    expect(await readStoreValue<string[]>("pinnedIds", [])).toEqual([]);

    mockOpenDialog.mockResolvedValueOnce("/Users/test/Exports");
    expect(await pickDirectoryWithDialog()).toBe("/Users/test/Exports");

    const listener = vi.fn();
    const unsub = subscribeLastSavedPath(listener);

    setSavePreferences({ defaultOutputDir: "/Users/test/Exports", askBeforeSaving: false });
    mockInvoke.mockResolvedValueOnce("/Users/test/Exports/photo-small.jpg");
    const okAuto = await saveOutputFile(new Uint8Array([1, 2]), "photo.jpg", "image/jpeg");
    expect(okAuto).toBe(true);
    expect(getLastSavedNativePath()).toBe("/Users/test/Exports/photo-small.jpg");
    expect(listener).toHaveBeenCalledWith("/Users/test/Exports/photo-small.jpg");

    setSavePreferences({ defaultOutputDir: "/Users/test/Exports", askBeforeSaving: true });
    mockSaveDialog.mockResolvedValueOnce("/Users/test/Exports/chosen.jpg");
    mockInvoke.mockResolvedValueOnce(undefined);
    expect(await saveOutputFile("hello", "chosen.txt", "text/plain")).toBe(true);

    mockInvoke.mockResolvedValueOnce(undefined);
    await revealSavedFileInFinder("/Users/test/Exports/chosen.jpg");
    expect(mockInvoke).toHaveBeenLastCalledWith("reveal_in_finder", {
      path: "/Users/test/Exports/chosen.jpg",
    });

    unsub();
    setSavePreferences({ defaultOutputDir: null, askBeforeSaving: true });
  });
});
