import { APP_VERSION, GITHUB_REPO_URL, GIT_COMMIT, PRIVACY_LINE } from "../core/constants";
import { LockIcon } from "../core/ui";
import type { AppRoute } from "./router";

interface PrivacyPageProps {
  onNavigate: (route: AppRoute) => void;
}

const ENFORCED_CSP =
  "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' blob: data: asset: http://asset.localhost; media-src 'self' blob: data: asset: http://asset.localhost; connect-src 'self' ipc: http://ipc.localhost; object-src 'none'; base-uri 'self'; form-action 'self'";

export function PrivacyPage({ onNavigate }: PrivacyPageProps) {
  return (
    <main className="mx-auto max-w-[720px] px-5 pt-8 pb-16">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--success-surface)] text-[var(--success-text)]">
          <LockIcon className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text)]">
            100% on your computer
          </h1>
          <p className="mt-1 text-base text-[var(--muted)]">{PRIVACY_LINE}</p>
        </div>
      </div>

      <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
        <h2 className="text-lg font-semibold text-[var(--text)]">What this means</h2>
        <p className="text-sm leading-relaxed text-[var(--text)]">
          Every photo, PDF, video, document, password, and text snippet you open in Benchshelf is
          processed directly on your Mac. Nothing is uploaded to any cloud server, there are no user
          accounts or analytics, and Benchshelf never checks the network for updates.
        </p>
        <p className="text-sm leading-relaxed text-[var(--muted)]">
          The only time Benchshelf asks your operating system to open an external link in your web
          browser is if you explicitly click <strong>Buy me a coffee</strong> or{" "}
          <strong>Report a problem</strong>.
        </p>
      </section>

      <section className="mt-6 space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]">
        <h2 className="text-lg font-semibold text-[var(--text)]">How to check this yourself</h2>
        <ol className="list-decimal space-y-2.5 pl-5 text-sm text-[var(--text)]">
          <li>
            <strong>Turn off Wi-Fi</strong> or disconnect Ethernet, then compress a photo, merge a
            PDF, extract text with OCR, or trim a video. Every tool keeps working identically.
          </li>
          <li>
            <strong>Watch network activity</strong> with macOS Activity Monitor (Network tab),
            Little Snitch, or Wireshark while using the app — you will see zero outbound
            connections.
          </li>
          <li>
            <strong>Inspect the Content Security Policy (CSP)</strong> compiled into the app shell,
            which blocks remote scripts, fonts, images, and connections:
            <pre
              tabIndex={0}
              aria-label="Enforced Content Security Policy"
              className="mt-2 overflow-x-auto rounded-xl bg-[var(--surface-subtle)] p-3 font-mono text-xs text-[var(--muted)]"
            >
              {ENFORCED_CSP}
            </pre>
          </li>
          <li>
            <strong>Read the source code:</strong> Benchshelf is MIT open source ({GITHUB_REPO_URL}
            ). Every build runs automated checks failing on network APIs, telemetry packages, or
            broad capabilities.
          </li>
        </ol>
      </section>

      <section className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm">
        <div className="space-y-1">
          <div className="font-semibold text-[var(--text)]">Build information</div>
          <div className="text-xs text-[var(--muted)]">
            Version {APP_VERSION} · Commit {GIT_COMMIT} · Local storage: preferences &amp; pins only
            (never files)
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate({ name: "settings" })}
          className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text)] hover:border-[var(--input-border)]"
        >
          Manage your data
        </button>
      </section>
    </main>
  );
}
