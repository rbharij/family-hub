-- ── Meal planner: house rules ────────────────────────────────────────────────
-- A list of rules the planner must follow, edited from the plan page.
-- Each rule: {"id": "...", "text": "Rice no more than once a week", "enabled": true,
--             "keyword": "rice", "max_per_week": 1}
-- keyword and max_per_week are optional; they let the app check the plan too.
alter table public.meal_planner_settings
  add column if not exists meal_rules jsonb not null default '[]';
