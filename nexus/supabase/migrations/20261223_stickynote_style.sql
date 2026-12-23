-- Each item on a sticky-notes board can be a note, a text label or a pen drawing, with its own
-- text size, alignment and lock. All of that lives in one JSON column.
--   { "kind": "note" | "text" | "draw", "size": 16, "align": "left" | "center", "locked": false,
--     "path": "M0 0 L10 10", "vw": 120, "vh": 80 }   (path, vw and vh only for drawings)
alter table public.project_stickynotes add column if not exists style jsonb;
