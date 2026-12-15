# Passport, Visa, and ID Photo Presets (`docs/PRESETS.md`)

All presets in **Passport / ID photo maker** (`images/passport-photo-maker`) are stored statically inside `src/core/engines/passportPresets.ts`. Benchshelf **never** fetches rules over the network at runtime.

> **Important reminder shown in the app:** *"Always check the exact rules on your form."* Government portals update upload limits and paper sizes occasionally, and custom dimensions remain editable at any time.

## Verified Presets & Sources

| Preset | Dimensions | Target Pixels @ 300 DPI | Verified Official Source (at development time) | Notes |
| --- | --- | --- | --- | --- |
| **US Passport / Visa (Print & Digital)** | `2 × 2 in` (`51 × 51 mm`) | `600 × 600 px` | U.S. Department of State (`travel.state.gov/content/travel/en/passports/how-apply/photos.html`) | Digital upload requires square `600 × 600 px` to `1200 × 1200 px` at `300 ppi` when scanned; printed head height `1–1⅜ in` (`25–35 mm`). |
| **UK Online Digital Passport** | `4:5` ratio (`600 × 750 px` minimum) | `600 × 750 px` | HM Passport Office (`gov.uk/photos-for-passports`) | Online upload must be at least `600 px` wide × `750 px` tall, file size `50 KB` to `10 MB`, plain cream/light-grey background, unaltered. |
| **UK & EU / Schengen Print (`35 × 45 mm`)** | `35 × 45 mm` | `413 × 531 px` | HM Passport Office (`gov.uk/photos-for-passports`) & ICAO 9303 Doc standard | Standard `35 mm` wide × `45 mm` high paper print; UK paper crown-to-chin height `29–34 mm`. |
| **Canada Passport (Print)** | `50 × 70 mm` (`2 × 2¾ in`) | `591 × 827 px` | Immigration, Refugees and Citizenship Canada (`canada.ca/en/immigration-refugees-citizenship/services/canadian-passports/photos.html`) | Physical print `50 mm` wide × `70 mm` high; chin-to-crown face height `31–36 mm`. Check commercial photographer rules for Canadian paper submissions. |
| **India Passport / Visa (`2 × 2 in`)** | `2 × 2 in` (`51 × 51 mm`) | `600 × 600 px` | Passport Seva / Ministry of External Affairs & VFS Global (`passportindia.gov.in`) | `2 × 2 in` white background (`35 × 45 mm` / `630 × 810 px` also used by some portals — always confirm the exact portal notice). |
| **Custom size** | User-defined (`px`, `mm`, `cm`, `in`) | Computed at chosen DPI | User / Target portal form | Lets users match any local ID card, university, or exam upload requirement. |
