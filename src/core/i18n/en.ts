export const enMessages = {
  appName: "Benchshelf",
  privacyLine: "Everything works on your computer. Your files are never uploaded.",
  privacyChipLabel: "On your computer",
  privacyPopoverBody:
    "Everything runs on this computer. No uploads, no accounts, no tracking. It works with Wi-Fi turned off.",
  privacyLearnMore: "Learn more",
  toolScreenPrivacyLine: "Your file stays on this computer.",
  allTools: "All tools",
  searchPlaceholder: "Search tools",
  homeHeading: "What would you like to do?",
  orPickATask: "OR PICK A TASK",
  browseAllCategories: "Browse all categories",
  pinnedHeading: "Pinned",
  recentHeading: "Recently used",
  clearRecent: "Clear",
  pinLimitMessage: "You can pin up to 20 tools. Unpin one to add another.",
  buyMeACoffee: "Buy me a coffee",
  howToUseHeading: "How to use this tool",
  tryExample: "Try an example",
  welcomeShowAgain: "Welcome tour",
  noSearchResultsTitle:
    "No tool found for “{query}”. Try a simpler word, like “resize” or “merge”.",
  settingsTitle: "Settings",
  aboutTitle: "What is Benchshelf?",
  helpTitle: "Help & tool guides",
  privacyTitle: "100% on your computer",
} as const;

export type MessageKey = keyof typeof enMessages;
