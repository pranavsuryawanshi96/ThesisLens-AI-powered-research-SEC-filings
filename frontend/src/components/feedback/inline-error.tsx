import { CircleAlertIcon } from "lucide-react"

import { Alert, AlertAction, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

type Props = {
  message: string
  onRetry?: () => void
  className?: string
}

// An error inside a view, with a way forward when one exists.
export function InlineError({ message, onRetry, className }: Props) {
  return (
    <Alert variant="destructive" className={className}>
      <CircleAlertIcon />
      <AlertDescription>{message}</AlertDescription>
      {onRetry && (
        <AlertAction>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Retry
          </Button>
        </AlertAction>
      )}
    </Alert>
  )
}
