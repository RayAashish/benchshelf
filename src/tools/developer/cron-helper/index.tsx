import type { Tool } from "../../../core/types";
import { TextTransformView } from "../../../core/ui";
import { explainCronAndNextRuns } from "../../../core/engines/devWebSqlEngine";

function ToolView() {
  return (
    <TextTransformView
      toolId={tool.id}
      title={tool.name}
      description={tool.description}
      actionLabel="Explain cron"
      inputLabel="CRON EXPRESSION (5 FIELDS)"
      exampleInput="*/15 9-17 * * 1-5"
      run={({ input }) => {
        const res = explainCronAndNextRuns(input);
        return {
          output: `${res.summary}\n\nNext 5 runs (UTC):\n${res.nextRuns.join("\n")}`,
          summary: res.summary,
        };
      }}
    />
  );
}

export const tool: Tool = {
  id: "cron-helper",
  name: "Cron Expression Helper",
  category: "developer",
  description: "Decode 5-part cron schedules into plain summary fields and preview upcoming runs.",
  status: "ready",
  tier: "v2",
  accepts: [],
  keywords: ["cron expression", "crontab next run", "cron schedule parser"],
  guide: {
    whatItDoes:
      "Parses standard 5-field cron expressions and calculates the next 5 trigger timestamps.",
    steps: ["Enter a 5-field cron schedule (e.g. */15 9-17 * * 1-5).", "Click Explain cron."],
    tips: ["Fields represent: minute hour day-of-month month day-of-week (0=Sun)."],
    goodToKnow: "Upcoming timestamps compute locally from your system clock.",
  },
  component: ToolView,
};
