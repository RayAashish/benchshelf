import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { signJwtHs256 } from "../../../core/engines/devCodecsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Sign JWT"
      inputLabel="JSON CLAIMS PAYLOAD"
      exampleInput={'{"sub":"user_123","role":"editor","iss":"local"}'}
      defaultPreset="HS256"
      presets={[
        { value: "HS256", label: "HS256" },
        { value: "HS384", label: "HS384" },
        { value: "HS512", label: "HS512" },
      ]}
      paramFields={[
        {
          id: "secret",
          label: "HMAC secret",
          type: "text",
          defaultValue: "local-dev-secret-change-me",
        },
      ]}
      run={async ({ input, preset, params }) => {
        const jwt = await signJwtHs256(
          input,
          String(params.secret ?? ""),
          preset as "HS256" | "HS384" | "HS512"
        );
        return { output: jwt, summary: `Signed ${preset} JWT` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "jwt-generator",
  name: "JWT Generator / Signer",
  category: "developer",
  description: "Sign test JSON claims into valid HS256/HS384/HS512 JSON Web Tokens offline.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["jwt sign", "create jwt token", "hs256 generator"],
  guide: {
    whatItDoes: "Signs any JSON payload locally using WebCrypto HMAC SHA-256/384/512.",
    steps: ["Edit the JSON claims payload.", "Enter an HMAC signing secret.", "Click Sign JWT."],
    tips: ["Inspect generated tokens anytime with JWT Decoder."],
    goodToKnow: "Useful strictly for local dev and integration testing.",
  },
  component: ToolView,
};
