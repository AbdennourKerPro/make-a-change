# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

One person: the owner (Abdennour), tracking their own nutrition, training and weight. No other audience is planned; the interface can assume an informed, daily user and does not need beginner pedagogy beyond a first-run onboarding.

## Product Purpose

Make a Change (MaC) is a personal tracking notebook that turns daily logging (meals and calories, workouts and calories burned, weight) into motivation: streaks, milestones, a smoothed weight trend and progress toward a goal. Success means logging stays effortless enough to happen every day, and the data visibly shows the change happening.

## Positioning

A private, single-user log built around one person's own goal and calorie target, with motivation derived from their own data (streaks, milestones, 7-day weight trend) rather than a social feed, food database or subscription upsell.

## Operating Context

- Mostly used on the phone, in the moment: at the table after a meal, at the gym after a session, on the scale in the morning. Entries are quick, often one-handed, a few seconds each.
- Installed as a PWA from the home screen; the backend database sleeps when idle, so the first load after a pause can take a moment.
- Review happens on the same phone: Today screen, day journal, progress charts; occasional CSV export.

## Capabilities and Constraints

- Screens: login by 6-digit email code, onboarding (profile, BMR/TDEE, suggested calorie target), Today, Journal (per day), meal form with favourites, workout form with MET calorie estimate, weight log with trend chart, Progress (weight and calorie charts, weekly comparison, milestones), Settings (profile, favourites, CSV export, sign-out).
- French UI, units kg / kcal / min, local calendar dates.
- Stack: React + TypeScript (Vite), GitHub Pages at mac.abdennour.tech, Neon (Postgres + Data API + Managed Better Auth). Charts use Recharts.
- All colours and spacing go through CSS tokens (`src/styles/tokens.css`).

## Brand Commitments

- Name: Make a Change, short name MaC.
- Voice: demanding coach, informal "tu". Direct and sporty, pushes toward performance and consistency, never humiliating. (Confirmed by the owner, replacing the earlier gentle tone.)
- Visual direction requested by the owner: dark theme with a premium brushed-metal feel; ergonomic and elegant.

## Evidence on Hand

Only the owner's own logged data. No testimonials, users, press or benchmarks exist; none may be invented.

## Product Principles

1. Logging takes seconds: the most frequent actions (add a meal, a workout, a weigh-in) are always one tap away and usable one-handed.
2. Numbers first: today's calories, remaining budget and weight trend are readable at a glance.
3. The trend matters more than the day: smoothed curves and streaks frame progress, single bad days are not dramatised.
4. Push, don't shame: the coach voice demands consistency without guilt-tripping.
5. Private by default: one person's data, never shared.

## Accessibility & Inclusion

No specific requirement beyond good practice: readable contrast on the dark theme (WCAG AA), touch targets sized for one-handed phone use, reduced-motion respected.
