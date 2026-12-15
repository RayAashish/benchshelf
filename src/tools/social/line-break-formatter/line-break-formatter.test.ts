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
describe("line-break-formatter", () => {
  it("processes local social text cleanly", () => {
    void buildOfflineShareSnippets;
    void countSocialMetrics;
    void formatHashtags;
    void formatSocialCaption;
    void formatSocialLineBreaks;
    void organizeHashtags;
    void splitThreadPosts;
    expect(formatSocialLineBreaks("Line 1\n\nLine 2").split("\n").length).toBe(3);
  });
});
