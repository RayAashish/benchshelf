import { APP_VERSION, GIT_COMMIT, PRIVACY_LINE } from "../core/constants";
import { getAllTools } from "../core/registry";
import { openBuyMeACoffee, openReportProblem } from "../core/runtime/opener";
import { BrandLogo } from "../core/ui";
import type { AppRoute } from "./router";

interface AboutPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const readyCount = getAllTools().length;

  return (
    <main className="mx-auto max-w-[720px] px-5 pt-8 pb-16">
      <div className="mb-6 flex items-center gap-3.5">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-tint)]">
          <BrandLogo className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
            What is Benchshelf?
          </h1>
          <p className="mt-1 text-base text-[var(--muted)]">
            A calm desk app with {readyCount} everyday file and document tools built to stay
            private.
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
        <p className="text-sm leading-relaxed text-[var(--text)]">
          Benchshelf gives you quick, reliable tools for photos, official application forms, PDFs,
          videos, text, and everyday numbers without hunting through ad-filled websites or uploading
          sensitive files to strangers.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            {
              title: "Local only",
              body: "Files are processed on your Mac using Rust and local web engines.",
            },
            {
              title: "No sign-up",
              body: "Open the app and start right away — zero accounts or paywalls.",
            },
            {
              title: "Works offline",
              body: "Every tool, font, and OCR language pack is bundled inside the app.",
            },
            {
              title: "Free & open source",
              body: "Released under the MIT licence so anyone can inspect or contribute.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4"
            >
              <div className="text-sm font-semibold text-[var(--text)]">{item.title}</div>
              <p className="mt-1 text-xs text-[var(--muted)]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
        <h2 className="text-lg font-semibold text-[var(--text)]">How it works</h2>
        <ol className="list-decimal space-y-2 pl-5 text-sm text-[var(--text)]">
          <li>Drop any file on the home screen (or press ⌘K to search in plain words).</li>
          <li>Pick a simple preset or target size and run the tool on your computer.</li>
          <li>Save the result safely without overwriting your original file.</li>
        </ol>
        <p className="pt-2 text-xs text-[var(--muted)]">{PRIVACY_LINE}</p>
      </section>

      <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
        <div>
          <div className="text-sm font-semibold text-[var(--text)]">
            Benchshelf v{APP_VERSION} ({GIT_COMMIT})
          </div>
          <div className="mt-0.5 text-xs text-[var(--muted)]">MIT Licence</div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate({ name: "privacy" })}
            className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
          >
            Privacy details
          </button>
          <button
            type="button"
            onClick={() => void openReportProblem(APP_VERSION, GIT_COMMIT)}
            className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
          >
            Report a problem
          </button>
          <button
            type="button"
            onClick={() => void openBuyMeACoffee()}
            className="min-h-[44px] cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-text)] hover:bg-[var(--accent-hover)]"
          >
            Buy me a coffee
          </button>
        </div>
      </section>
    </main>
  );
}
