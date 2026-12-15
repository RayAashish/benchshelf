import { useState } from "react";
import {
  estimatePasswordStrength,
  generateSecurePassword,
} from "../../../core/engines/securityEngine";
import type { Tool } from "../../../core/types";
import {
  MoreOptions,
  PrimaryButton,
  ResultBar,
  SegmentedChoice,
  StepLabel,
  ToolLayout,
} from "../../../core/ui";

function PasswordGeneratorView() {
  const [lengthPreset, setLengthPreset] = useState<"12" | "16" | "24" | "32">("16");
  const [uppercase, setUppercase] = useState(true);
  const [lowercase, setLowercase] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [password, setPassword] = useState(() =>
    generateSecurePassword({
      length: 16,
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
    })
  );

  const regenerate = (
    opts?: Partial<{ len: number; u: boolean; l: boolean; n: boolean; s: boolean }>
  ) => {
    setError(null);
    setCopied(false);
    try {
      const next = generateSecurePassword({
        length: opts?.len ?? Number(lengthPreset),
        uppercase: opts?.u ?? uppercase,
        lowercase: opts?.l ?? lowercase,
        numbers: opts?.n ?? numbers,
        symbols: opts?.s ?? symbols,
      });
      setPassword(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate password.");
    }
  };

  const strength = estimatePasswordStrength(password);

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-center shadow-[var(--shadow-card)]">
          <div
            data-testid="generated-password"
            className="break-all font-mono text-xl font-semibold tracking-wide text-[var(--text)]"
          >
            {password}
          </div>
          <div className="mt-2 text-xs font-medium text-[var(--muted)]">
            Strength: {strength.label} (~{strength.entropyBits} bits of entropy)
          </div>
        </div>

        <div>
          <StepLabel step={1} label="LENGTH" />
          <SegmentedChoice<"12" | "16" | "24" | "32">
            ariaLabel="Password length"
            value={lengthPreset}
            onChange={(val) => {
              setLengthPreset(val);
              regenerate({ len: Number(val) });
            }}
            options={[
              { value: "12", label: "12 chars" },
              { value: "16", label: "16 chars" },
              { value: "24", label: "24 chars" },
              { value: "32", label: "32 chars" },
            ]}
          />
        </div>

        <MoreOptions label="Character types">
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: "Uppercase (A–Z)", val: uppercase, key: "u" as const, set: setUppercase },
              { label: "Lowercase (a–z)", val: lowercase, key: "l" as const, set: setLowercase },
              { label: "Numbers (2–9)", val: numbers, key: "n" as const, set: setNumbers },
              { label: "Symbols (!@#$)", val: symbols, key: "s" as const, set: setSymbols },
            ].map((item) => (
              <label
                key={item.key}
                className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm text-[var(--text)]"
              >
                <input
                  type="checkbox"
                  checked={item.val}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    item.set(checked);
                    regenerate({ [item.key]: checked });
                  }}
                  className="h-4 w-4 rounded"
                />
                {item.label}
              </label>
            ))}
          </div>
        </MoreOptions>

        <PrimaryButton onClick={() => regenerate()}>Generate new password</PrimaryButton>

        <ResultBar
          headline="Generated locally on your computer"
          detail="Never stored or sent anywhere"
          actionLabel={copied ? "Copied" : "Copy"}
          onAction={() => {
            void navigator.clipboard?.writeText(password);
            setCopied(true);
          }}
        />
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "password",
  name: "Password Generator",
  category: "security",
  description: "Create strong, random passwords offline using your computer's CSPRNG.",
  status: "ready",
  keywords: ["password", "random", "security", "strong", "generator", "secret"],
  guide: {
    whatItDoes:
      "Creates strong random passwords and memorable diceware-style passphrases completely offline.",
    steps: [
      "Choose length and character options (letters, numbers, symbols, or words).",
      "Press Generate password.",
      "Click Copy to put it on your clipboard.",
    ],
    tips: ["Passphrases of 4–5 random words are both easy to type and strong."],
    goodToKnow: "Uses local cryptographic randomness and is never saved to history or disk.",
  },

  component: PasswordGeneratorView,
};

export default tool;
