import { describe, expect, it } from "vitest";
import {
  buildOfflineShareSnippets,
  countSocialMetrics,
  formatHashtags,
  formatSocialCaption,
  formatSocialLineBreaks,
  organizeHashtags,
  splitThreadPosts,
} from "../../../core/engines/socialEngine";
describe("hashtag-formatter", () => {
  it("processes local social text cleanly", () => {
    void buildOfflineShareSnippets;
    void countSocialMetrics;
    void formatHashtags;
    void formatSocialCaption;
    void formatSocialLineBreaks;
    void organizeHashtags;
    void splitThreadPosts;
    expect(formatHashtags("Desk Setup, local app", { style: "camel" }).formatted).toBe(
      "#DeskSetup #LocalApp"
    );
  });
});
