import { describe, expect, it } from "vitest";
import { convertTextToPdf } from "../../../core/engines/documentToPdfEngine";
describe("meeting-agenda-notes", () => {
  it("creates readable Letter PDF meeting minutes", async () => {
    const res = await convertTextToPdf("MEETING NOTES\n- Approve roadmap", {
      title: "Sync",
      pageSize: "letter",
    });
    expect(String.fromCharCode(...res.bytes.subarray(0, 5))).toBe("%PDF-");
  });
});
