import { describe, expect, it } from "vitest";
import { generateVcardQrSvg } from "../../../core/engines/barcodeQrEngine";
describe("vcard-qr", () => {
  it("runs local engine logic cleanly", async () => {
    const out = await generateVcardQrSvg({
      firstName: "Jordan",
      lastName: "Patel",
      phone: "555-0100",
      email: "j@example.com",
    });
    expect(out.payload).toContain("BEGIN:VCARD");
    expect(out.svg).toContain("<svg");
  });
});
