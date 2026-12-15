import { BUY_ME_A_COFFEE_URL, GITHUB_ISSUES_URL } from "../constants";
import { isTauri } from "./env";

async function openExternalUrl(url: string): Promise<void> {
  if (isTauri()) {
    const { openUrl } = await import("@tauri-apps/plugin-opener");
    await openUrl(url);
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

/**
 * Opens the Buy me a coffee page in the user's default browser.
 * Must only ever be invoked in response to an explicit user click.
 */
export async function openBuyMeACoffee(): Promise<void> {
  await openExternalUrl(BUY_ME_A_COFFEE_URL);
}

/**
 * Opens a pre-filled GitHub issue template in the default browser on explicit click.
 * Never includes user files and reminds the user not to attach private files.
 */
export async function openReportProblem(appVersion: string, gitCommit: string): Promise<void> {
  const body = [
    "IMPORTANT: Everything in Benchshelf runs locally. Please DO NOT attach private documents, photos, or sensitive files to this public issue.",
    "",
    "**What happened?**",
    "",
    "**Steps to reproduce**",
    "1. ",
    "2. ",
    "",
    "**App info**",
    `- Version: ${appVersion}`,
    `- Build: ${gitCommit}`,
  ].join("\n");

  const url = `${GITHUB_ISSUES_URL}?title=${encodeURIComponent("[Bug]: ")}&body=${encodeURIComponent(body)}`;
  await openExternalUrl(url);
}
