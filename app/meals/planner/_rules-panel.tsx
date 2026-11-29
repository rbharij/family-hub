"use client"

import { useState } from "react"
import { Plus, Trash2, Loader2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"
import { limitRuleText, type MealRule } from "@/lib/meal-planner"

const SELECT_CLASS = "h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

/** One-tap starting points; each can be edited or removed afterwards. */
const SUGGESTIONS: Omit<MealRule, "id" | "enabled">[] = [
  { text: limitRuleText("rice", 1), keyword: "rice", max_per_week: 1 },
  { text: limitRuleText("pasta", 1), keyword: "pasta", max_per_week: 1 },
  { text: limitRuleText("noodles", 1), keyword: "noodles", max_per_week: 1 },
  { text: limitRuleText("potato", 2), keyword: "potato", max_per_week: 2 },
  { text: "No two dinners from the same cuisine in a row" },
  { text: "Include fish at least once a week" },
  { text: "Keep weeknight dinners under 40 minutes" },
]

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now() + Math.random())
}

export function RulesPanel({ rules, onChange, onApply, applying, className }: {
  rules: MealRule[]
  /** Called with the full new list; the parent saves it */
  onChange: (rules: MealRule[]) => void
  /** Optional: replan this week with the rules (plan page only) */
  onApply?: () => void
  applying?: boolean
  className?: string
}) {
  const [keyword, setKeyword] = useState("")
  const [max, setMax]         = useState(1)
  const [custom, setCustom]   = useState("")

  const has = (text: string) => rules.some((r) => r.text.trim().toLowerCase() === text.toLowerCase())

  function add(rule: Omit<MealRule, "id" | "enabled">) {
    if (has(rule.text)) return
    onChange([...rules, { id: newId(), enabled: true, ...rule }])
  }

  function addLimit() {
    const k = keyword.trim()
    if (!k) return
    add({ text: limitRuleText(k, max), keyword: k.toLowerCase(), max_per_week: max })
    setKeyword("")
  }

  function addCustom() {
    const t = custom.trim()
    if (!t) return
    add({ text: t })
    setCustom("")
  }

  const suggestions = SUGGESTIONS.filter((s) => !has(s.text))

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {rules.length === 0 ? (
        <p className="text-[14px] text-muted-foreground">No rules yet. Add one below or tap a suggestion.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {rules.map((r) => (
            <li key={r.id} className="flex items-center gap-3 rounded-xl border border-border bg-background/70 px-3 py-2">
              <Switch
                checked={r.enabled}
                onCheckedChange={(v) => onChange(rules.map((x) => (x.id === r.id ? { ...x, enabled: Boolean(v) } : x)))}
                aria-label={`${r.enabled ? "Turn off" : "Turn on"}: ${r.text}`}
              />
              <span className={cn("flex-1 text-[14.5px]", !r.enabled && "text-muted-foreground line-through")}>{r.text}</span>
              <Button variant="ghost" size="icon-sm" aria-label={`Remove rule: ${r.text}`} onClick={() => onChange(rules.filter((x) => x.id !== r.id))}>
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] text-muted-foreground">Limit</span>
        <Input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") addLimit() }}
          placeholder="e.g. rice"
          className="h-10 w-36"
        />
        <span className="text-[13px] text-muted-foreground">to</span>
        <select className={SELECT_CLASS} value={max} onChange={(e) => setMax(Number(e.target.value))} aria-label="Times a week">
          {[0, 1, 2, 3].map((n) => <option key={n} value={n}>{n === 0 ? "none" : n === 1 ? "once" : `${n} times`}</option>)}
        </select>
        <span className="text-[13px] text-muted-foreground">a week</span>
        <Button variant="outline" className="h-10 rounded-xl gap-1.5" onClick={addLimit} disabled={!keyword.trim()}>
          <Plus className="size-4" /> Add
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") addCustom() }}
          placeholder="Or write your own rule, e.g. no fried food two nights running"
          className="h-10"
        />
        <Button variant="outline" className="h-10 rounded-xl gap-1.5 shrink-0" onClick={addCustom} disabled={!custom.trim()}>
          <Plus className="size-4" /> Add
        </Button>
      </div>

      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button
              key={s.text}
              type="button"
              onClick={() => add(s)}
              className="rounded-full border border-border bg-background px-3 py-1 text-[13px] hover:bg-secondary transition-colors"
            >
              + {s.text}
            </button>
          ))}
        </div>
      )}

      {onApply && (
        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-3">
          <Button className="h-10 rounded-xl gap-2" onClick={onApply} disabled={applying}>
            {applying ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
            {applying ? "Replanning…" : "Replan unlocked meals with these rules"}
          </Button>
          <p className="text-[13px] text-muted-foreground">Rules save as you change them. Locked meals stay as they are.</p>
        </div>
      )}
    </div>
  )
}
