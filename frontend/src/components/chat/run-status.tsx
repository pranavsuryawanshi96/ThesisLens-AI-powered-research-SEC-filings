import { useEffect, useState } from "react"

import { RunSteps } from "@/components/chat/run-steps"
import { TextShimmerLoader } from "@/components/ui/loader"
import { durationLabel, type Run } from "@/hooks/use-runs"

// Live progress while the agent searches and verifies; the answer only streams
// once its citations check out, so this is all the analyst sees until then.
export function RunStatus({ run }: { run: Run }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const current = run.steps.at(-1)?.message ?? "Researching the filings…"

  return (
    <div role="status" aria-live="polite" className="grid gap-2.5 rounded-xl border px-3.5 py-3">
      <div className="flex items-center justify-between gap-3">
        <TextShimmerLoader text={current} size="sm" className="truncate" />
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {durationLabel(now - run.startedAt)}
        </span>
      </div>
      {run.steps.length > 1 && <RunSteps steps={run.steps.slice(0, -1)} active={false} />}
    </div>
  )
}
