import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { validateXmlText } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Validate XML"
      inputLabel="XML SOURCE"
      exampleInput="<catalog><book id='1'>Benchshelf</book></catalog>"
      accept={tool.accepts ?? []}
      run={({ input }) => ({ output: validateXmlText(input), summary: "XML passed validation" })}
    />
  );
}

export const tool: Tool = {
  id: "xml-validator",
  name: "XML Validator",
  category: "developer",
  description: "Check XML syntax for unclosed tags, mismatched closing tags, or parse errors.",
  status: "ready",
  tier: "v2",
  accepts: [".xml", ".svg", ".txt"],
  keywords: ["validate xml", "check xml syntax", "xml linter"],
  guide: {
    whatItDoes: "Checks XML document structure locally without loading external DTDs.",
    steps: ["Paste XML or load an .xml file.", "Click Validate XML."],
    tips: ["Catches missing closing tags cleanly."],
    goodToKnow: "Runs locally via DOMParser / structural stack checks.",
  },
  component: ToolView,
};
