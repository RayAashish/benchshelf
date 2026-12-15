import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { convertCsvDelimiter } from "../../../core/engines/dataToolsEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Convert delimiter"
      inputLabel="TABULAR DATA"
      exampleInput={"name;score;team\nMaya;95;Red\nLiam;88;Blue"}
      accept={tool.accepts ?? []}
      outputExt="csv"
      presetLabel="TARGET DELIMITER"
      defaultPreset=","
      presets={[
        { value: ",", label: "Comma (,)" },
        { value: ";", label: "Semicolon (;)" },
        { value: "	", label: "Tab" },
        { value: "|", label: "Pipe (|)" },
      ]}
      run={({ input, preset }) => {
        const delim = (preset === ";" || preset === "	" || preset === "|" ? preset : ",") as
          "," | ";" | "	" | "|";
        const res = convertCsvDelimiter(input, delim);
        return { output: res.output, summary: `Converted ${res.rowCount} rows` };
      }}
    />
  );
}

export const tool: Tool = {
  id: "csv-delimiter-converter",
  name: "CSV Delimiter Converter",
  category: "data",
  description: "Switch between comma, semicolon, tab, or pipe delimiters inside tabular data.",
  status: "ready",
  tier: "v2",
  accepts: [".csv", ".tsv", ".txt"],
  keywords: ["csv delimiter", "semicolon to comma", "pipe separated csv", "change separator"],
  guide: {
    whatItDoes: "Re-serializes CSV/TSV/PSV data with your chosen delimiter.",
    steps: [
      "Paste delimited text or load a file.",
      "Choose your target delimiter.",
      "Click Convert delimiter.",
    ],
    tips: ["Many European Excel exports use semicolons instead of commas."],
    goodToKnow: "Properly quotes cells containing the target separator.",
  },
  component: ToolView,
};
