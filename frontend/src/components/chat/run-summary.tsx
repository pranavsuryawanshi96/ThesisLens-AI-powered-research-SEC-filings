import { ChevronRightIcon } from "lucide-react"

import { RunSteps } from "@/components/chat/run-steps"
import { durationLabel, type Run } from "@/hooks/use-runs"

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`
}

function summarize(run: Run): string {
  const count = (stage: string) => run.steps.filter((s) => s.stage === stage).length
  const parts = [plural(count("searching"), "search")]
  if (count("reading")) parts.push(plural(count("reading"), "passage read"))
  if (count("revising")) parts.push(plural(count("revising"), "revision"))
  if (run.finishedAt !== null) parts.push(durationLabel(run.finishedAt - run.startedAt))
  return parts.join(" · ")
}

// The finished turn's steps, collapsed: how the answer was researched.
export function RunSummary({ run }: { run: Run }) {
  return (
    <details className="group text-xs text-muted-foreground">
      <summary className="flex cursor-pointer list-none items-center gap-1 select-none hover:text-foreground">
        <ChevronRightIcon className="size-3.5 transition-transform group-open:rotate-90" />
        {summarize(run)}
      </summary>
      <div className="pt-2 pl-4.5">
        <RunSteps steps={run.steps} active={false} />
      </div>
    </details>
  )
}
