import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { inferJsonSchema } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Generate schema"
      inputLabel="SAMPLE JSON"
      exampleInput={'{"id":1,"name":"Benchshelf","tags":["local"],"active":true}'}
      accept={tool.accepts ?? []}
      outputExt="json"
      run={({ input }) => ({ output: inferJsonSchema(input), summary: "Inferred JSON Schema" })}
    />
  );
}

export const tool: Tool = {
  id: "json-schema",
  name: "JSON Schema",
  category: "data",
  description:
    "Infer a clean JSON Schema specification automatically from any sample JSON payload.",
  status: "ready",
  tier: "v2",
  accepts: [".json", ".txt"],
  keywords: ["json schema generator", "infer json schema", "draft 2020-12"],
  guide: {
    whatItDoes:
      "Inspects field types, required keys, and array items to output a starter JSON Schema.",
    steps: ["Paste sample JSON.", "Click Generate schema.", "Copy or refine the generated schema."],
    tips: [
      "Pass a rich representative example so numbers, booleans, and nested objects are typed accurately.",
    ],
    goodToKnow:
      "Generates Draft 2020-12 compatible structure offline without external schema refs.",
  },
  component: ToolView,
};
