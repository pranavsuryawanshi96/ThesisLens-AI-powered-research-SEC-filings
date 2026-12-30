import { useCallback, useReducer } from "react"

import type { RunStatus } from "@/lib/citations"

export type RunStep = RunStatus & { id: string }

export type Run = { steps: RunStep[]; startedAt: number; finishedAt: number | null }

export function durationLabel(ms: number): string {
  const seconds = Math.max(0, Math.round(ms / 1000))
  if (seconds < 60) return `${seconds}s`
  return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`
}

type State = { live: Run | null; byMessage: Record<string, Run> }

type Action =
  | { type: "start"; at: number }
  | { type: "step"; step: RunStep }
  | { type: "finish"; messageId: string; at: number }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "start":
      return { ...state, live: { steps: [], startedAt: action.at, finishedAt: null } }
    case "step": {
      // Covers a resumed stream re-sending a step; ids are unique within a turn.
      if (!state.live || state.live.steps.some((s) => s.id === action.step.id)) return state
      return { ...state, live: { ...state.live, steps: [...state.live.steps, action.step] } }
    }
    case "finish": {
      if (!state.live) return state
      const run = { ...state.live, finishedAt: action.at }
      return { live: null, byMessage: { ...state.byMessage, [action.messageId]: run } }
    }
  }
}

// Status steps are transient (never stored), so a turn's run lives only in this
// session: live while the agent works, then kept against the finished message.
export function useRuns() {
  const [state, dispatch] = useReducer(reducer, { live: null, byMessage: {} })
  return {
    live: state.live,
    byMessage: state.byMessage,
    start: useCallback(() => dispatch({ type: "start", at: Date.now() }), []),
    addStep: useCallback((step: RunStep) => dispatch({ type: "step", step }), []),
    finish: useCallback(
      (messageId: string) => dispatch({ type: "finish", messageId, at: Date.now() }),
      [],
    ),
  }
}
