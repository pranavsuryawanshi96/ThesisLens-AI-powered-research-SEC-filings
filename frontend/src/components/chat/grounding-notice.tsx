import { CircleAlertIcon, CircleSlashIcon } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import type { GroundingStatus } from "@/lib/citations"

// Flags answers the filings don't fully support, so they aren't read as complete.
export function GroundingNotice({ status }: { status: GroundingStatus | null }) {
  if (status === "insufficient_evidence") {
    return (
      <Alert>
        <CircleAlertIcon />
        <AlertTitle>Not enough evidence</AlertTitle>
        <AlertDescription>
          The filings don't fully answer this. Any partial evidence is cited below.
        </AlertDescription>
      </Alert>
    )
  }
  if (status === "out_of_scope") {
    return (
      <Alert>
        <CircleSlashIcon />
        <AlertTitle>Outside the filings</AlertTitle>
        <AlertDescription>
          SEC filings can't answer this, for example investment advice or recommendations.
        </AlertDescription>
      </Alert>
    )
  }
  return null
}
