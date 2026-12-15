import { useState } from "react";
import { decodeJwtToken } from "../../../core/engines/codecs";
import type { Tool } from "../../../core/types";
import { PrimaryButton, ResultBar, StepLabel, ToolLayout } from "../../../core/ui";

function JwtDecoderView() {
  const [token, setToken] = useState("");
  const [copied, setCopied] = useState(false);

  let decoded: ReturnType<typeof decodeJwtToken> | null = null;
  let error: string | null = null;
  if (token.trim()) {
    try {
      decoded = decodeJwtToken(token);
    } catch (err) {
      error = err instanceof Error ? err.message : "Could not decode that JWT.";
    }
  }

  return (
    <ToolLayout title={tool.name} description={tool.description} error={error}>
      <div className="space-y-6">
        <div>
          <StepLabel step={1} label="YOUR JWT TOKEN" />
          <textarea
            aria-label="JWT token input"
            rows={4}
            value={token}
            onChange={(e) => {
              setCopied(false);
              setToken(e.target.value);
            }}
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
            className="w-full rounded-2xl border border-[var(--input-border)] bg-[var(--surface)] p-3.5 font-mono text-xs text-[var(--text)]"
          />
        </div>

        <PrimaryButton
          onClick={() =>
            setToken(
              "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSBMb3ZlbGFjZSIsImlhdCI6MTcwMDAwMDAwMH0.signature"
            )
          }
        >
          Try an example
        </PrimaryButton>

        {decoded && (
          <div className="space-y-4">
            <ResultBar
              headline="Decoded locally (your token never left this device)"
              detail={
                decoded.expiresAt
                  ? `${decoded.isExpired ? "Expired" : "Valid until"} ${decoded.expiresAt}`
                  : "Signature is not verified without the secret key"
              }
              actionLabel={copied ? "Copied payload" : "Copy payload"}
              onAction={() => {
                void navigator.clipboard?.writeText(JSON.stringify(decoded!.payload, null, 2));
                setCopied(true);
              }}
            />

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="mb-1.5 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
                Header
              </div>
              <pre className="overflow-auto font-mono text-xs text-[var(--text)]">
                {JSON.stringify(decoded.header, null, 2)}
              </pre>
            </div>

            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <div className="mb-1.5 text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
                Payload
              </div>
              <pre className="overflow-auto font-mono text-xs text-[var(--text)]">
                {JSON.stringify(decoded.payload, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}

export const tool: Tool = {
  id: "jwt-decoder",
  name: "JWT Decoder",
  category: "developer",
  description: "Inspect a JSON Web Token's header and claims safely on your own computer.",
  status: "ready",
  keywords: ["jwt", "token", "decode", "json", "claims", "bearer", "auth"],
  guide: {
    whatItDoes:
      "Inspects JWT authentication token headers, payload claims, and expiry timestamps locally.",
    steps: [
      "Paste your JWT string (header.payload.signature) or press Try an example.",
      "Read the decoded JSON Header and Payload below.",
      "Click Copy payload if you want to inspect it elsewhere.",
    ],
    tips: ["Tokens with an exp claim automatically show whether they are expired or still valid."],
    goodToKnow:
      "Never send real auth tokens to web pages — everything here stays offline and does not verify secret signatures.",
  },

  component: JwtDecoderView,
};

export default tool;
