---
version: 1
slug: "src-features-today-todaypage-tsx"
primary_target: "src/features/today/TodayPage.tsx"
related_targets: ["src/App.tsx","src/styles/tokens.css"]
---

# MaC app shell (all screens)

Mode: Operate. Mobile-first PWA, one user, one-handed entries in seconds; review on the same phone.
Scope: every screen (login, onboarding, Today, Journal, meal/workout forms, Weight, Progress, Settings). Today is the primary surface.
Constraints: French copy, kg/kcal/min; all colours/spacing via tokens; standard web controls; Recharts charts themed by CSS variables; reduced motion respected; WCAG AA on dark.
Voice: demanding coach, "tu" (PRODUCT.md).

## Direction contract

THESIS: Each day is a judged lift. Today reads like the competition attempt board: one big number, then three referee lights giving the day's verdict. Refuses the category default of neon activity rings on stacked rounded cards.

OWN-WORLD: Graphite brushed-titanium ground (#0d0f12 to #2b3139) with a fine horizontal brushed grain on raised plates and a machined 1px top highlight; brass (#c9a35f) for the board numerals and the primary action only; chalk white (#e8e6e1) text; referee lights as white (valid) and unlit (pending), red (#e5484d) only for over budget. Archivo with tabular figures; condensed width for board numerals and labels, normal width for body.

STORY: Opening the app, the user reads remaining calories and the verdict at a glance, sees what is missing (an unlit light), taps the brass + with the thumb and logs it in seconds; the trend and milestones say the change is happening.

FIRST VIEWPORT: Thin header (MaC mark, date). Board plate full width: kicker RESTANTES, remaining kcal in large brass tabular numerals, eaten / burned / target row, budget bar; below it three referee lights labelled kcal, séance, pesée with the coach verdict line. Then weight plate (today's weight, gap to goal, progress) and streak. Fixed bottom tab bar, brass + centred as the primary action.

FORM: Plateau de compétition, candidate 3 of 7 (assigned), seed:f61c26e778d10ab9. Signature move: the three referee lights (day verdict) and board numerals, reused as verdict dots in Journal and milestones.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
