import { CheckIcon, Loader2Icon, RotateCcwIcon } from "lucide-react"

import type { RunStep } from "@/hooks/use-runs"
import { cn } from "@/lib/utils"

type Props = {
  steps: RunStep[]
  // The last step is still in progress while the agent works.
  active: boolean
}

export function RunSteps({ steps, active }: Props) {
  return (
    <ol className="grid gap-1.5">
      {steps.map((step, i) => {
        const current = active && i === steps.length - 1
        return (
          <li
            key={step.id}
            className={cn(
              "flex items-start gap-2 text-xs text-muted-foreground",
              current && "text-foreground",
            )}
          >
            <StepIcon stage={step.stage} current={current} />
            <span className="min-w-0 break-words">{step.message}</span>
          </li>
        )
      })}
    </ol>
  )
}

function StepIcon({ stage, current }: { stage: RunStep["stage"]; current: boolean }) {
  const className = "mt-px size-3.5 shrink-0"
  if (current) return <Loader2Icon className={cn(className, "animate-spin")} />
  if (stage === "revising") return <RotateCcwIcon className={className} />
  return <CheckIcon className={className} />
}
