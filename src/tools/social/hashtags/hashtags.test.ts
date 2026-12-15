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
describe("hashtags", () => {
  it("processes local social text cleanly", () => {
    void buildOfflineShareSnippets;
    void countSocialMetrics;
    void formatHashtags;
    void formatSocialCaption;
    void formatSocialLineBreaks;
    void organizeHashtags;
    void splitThreadPosts;
    expect(organizeHashtags("#one #two #photographytools").uniqueCount).toBe(3);
  });
});
