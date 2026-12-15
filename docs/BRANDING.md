# Benchshelf — Branding & Identity

## Why the Rename

"Toolbox" was a generic placeholder name. For Round 2, we needed a distinct, friendly, memorable name (without "kit" or "box") that feels approachable to non-technical users and communicates that every tool stays calmly on your own computer.

## Candidates Evaluated

Web searches, DNS checks (`.com` / `.app`), and GitHub repository/user lookups were carried out during development to rule out naming conflicts:

| Candidate | Findings | Verdict |
| --- | --- | --- |
| **Toolnest** | Existing browser utility sites (`tool-nest.net`) and multiple GitHub tool collections | Rejected |
| **Homebench** | Commercial iOS HomeKit app (`homebench.app`) plus LLM evaluation projects (`david-g-3654/homebench`, `BITHLP/HomeBench`) | Rejected |
| **Pocketshop** | Multiple GitHub e-commerce apps (`PocketShop`) | Rejected |
| **Benchly** | Existing Danish public-bench app (`benchly.app`) and `.NET` benchmark tool (`bitfaster/benchly`) | Rejected |
| **Stashworks** | Stash Financial corporate product name (`stashworks.app`) | Rejected |
| **Handyhive** | Commercial Flutter handyman service app template (`handyhive.app`) | Rejected |
| **Deskbench** | Existing client-side PDF/image browser tools (`deskbench.app`) | Rejected |
| **Handybench** | Existing browser developer/utility tool site (`handybench.com`) | Rejected |
| **Toolnook** | Existing browser utility workspace (`toolnook.app` / `toolnook.net`) | Rejected |
| **Toolpeg / Toolpegs** | Existing browser utility collection (`toolpeg.com`) | Rejected |
| **Benchshelf** | `.com` (`NXDOMAIN`), `.app` (`NXDOMAIN`), `0` matching GitHub repositories, `0` GitHub user/org accounts (`HTTP 404`), and `0` software trademark conflicts | **Chosen** |

## Name & Tone

- **Name**: **Benchshelf** (two crisp, everyday words joined cleanly; easy to spell and say).
- **Bundle identifier**: `app.benchshelf.desktop`
- **Idea**: Like a quiet wooden workbench and overhead shelf right in your own room — everything sits within reach on your computer, nothing gets sent away.

## Logo Mark

The Benchshelf mark is a simple geometric silhouette designed for clarity from `16 px` menu-bar sizes up to `1024 px` macOS app icons:

- Two balanced horizontal shelves — a compact upper accent shelf and a sturdy main workbench surface — resting on angled outward craft legs anchored to a calm baseline.
- No letters, boxes, emoji, or generic wrench/gear clichés.
- Variants shipped in the repository:
  - Light mode (`#2F5BEA` accent top shelf + `#1B1B1A` bench frame)
  - Dark mode (`#3B66F0` / `#7CA0FF` accent top shelf + `#F2F1ED` bench frame)
  - Monochrome (`currentColor` / template PNG for macOS menu bar & inline chips)
  - Full macOS `.icns`, Windows `.ico`, and multi-size PNG set under `src-tauri/icons/` generated with `pnpm tauri icon`.
