import { FileSearchIcon } from "lucide-react"

import { StateMessage } from "@/components/feedback/state-message"
import { PromptSuggestion } from "@/components/ui/prompt-suggestion"

// A few of the analyst questions from docs/client-brief.md, as one-click starters.
const EXAMPLES = [
  "Across Apple's 2021–2025 10-Ks, how did the revenue mix between iPhone, Services, Mac, iPad, and Wearables change?",
  "For Amazon, compare AWS operating income and margin against North America and International from 2021–2025.",
  "For Apple and NVIDIA, what do the filings say about supplier concentration or dependence on third-party manufacturing?",
  "Do the filings prove that generative AI improved margins for any of these companies?",
]

// Shown on the new-chat screen and in a thread with no messages yet.
export function ChatEmptyState({ onPick, disabled }: { onPick: (q: string) => void; disabled?: boolean }) {
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6 px-4 py-10">
      <StateMessage
        icon={FileSearchIcon}
        title="Ask about the filings"
        description="10-Ks for Apple, Microsoft, NVIDIA, Amazon and Alphabet, 2021–2025. Every claim links to the passage it comes from."
      />
      <div className="grid gap-2 sm:grid-cols-2">
        {EXAMPLES.map((question) => (
          <PromptSuggestion
            key={question}
            disabled={disabled}
            onClick={() => onPick(question)}
            className="h-auto justify-start rounded-xl px-3 py-2.5 text-left text-sm font-normal whitespace-normal"
          >
            {question}
          </PromptSuggestion>
        ))}
      </div>
    </div>
  )
}
