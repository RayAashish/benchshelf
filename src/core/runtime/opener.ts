import { BUY_ME_A_COFFEE_URL } from "../constants";
import { isTauri } from "./env";

/**
 * Opens the Buy me a coffee page in the user's default browser.
 * Must only ever be invoked in response to an explicit user click.
 */
export async function openBuyMeACoffee(): Promise<void> {
  if (isTauri()) {
    const { openUrl } = await import("@tauri-apps/plugin-opener");
    await openUrl(BUY_ME_A_COFFEE_URL);
    return;
  }
  window.open(BUY_ME_A_COFFEE_URL, "_blank", "noopener,noreferrer");
}
