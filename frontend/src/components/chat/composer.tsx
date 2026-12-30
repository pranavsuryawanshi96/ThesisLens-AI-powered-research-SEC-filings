import { ArrowUpIcon, SquareIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  PromptInput,
  PromptInputAction,
  PromptInputActions,
  PromptInputTextarea,
} from "@/components/ui/prompt-input"

type Props = {
  busy: boolean
  onSend: (text: string) => void
  onStop?: () => void
}

// The question box: grows with the text, Enter sends, Shift+Enter adds a line.
export function Composer({ busy, onSend, onStop }: Props) {
  const [value, setValue] = useState("")
  const canSend = value.trim() !== "" && !busy

  function submit() {
    if (!canSend) return
    onSend(value.trim())
    setValue("")
  }

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-1.5 px-4 pb-3">
      <PromptInput
        value={value}
        onValueChange={setValue}
        onSubmit={submit}
        isLoading={busy}
        className="rounded-2xl"
      >
        <PromptInputTextarea
          aria-label="Message"
          placeholder="Ask about a filing…"
          autoFocus
        />
        <PromptInputActions className="justify-end pt-1">
          {busy && onStop ? (
            <PromptInputAction tooltip="Stop">
              <Button size="icon" className="rounded-full" onClick={onStop} aria-label="Stop">
                <SquareIcon className="size-3.5 fill-current" />
              </Button>
            </PromptInputAction>
          ) : (
            <PromptInputAction tooltip="Send (Enter)">
              <Button
                size="icon"
                className="rounded-full"
                onClick={submit}
                disabled={!canSend}
                aria-label="Send"
              >
                <ArrowUpIcon />
              </Button>
            </PromptInputAction>
          )}
        </PromptInputActions>
      </PromptInput>
      <p className="text-center text-xs text-muted-foreground">
        Answers come only from the 2021–2025 10-K filings. Check the cited sources.
      </p>
    </div>
  )
}
