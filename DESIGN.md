---
name: Make a Change (MaC)
description: A private daily tracking notebook in clear amber glass, stopwatch dials that count down the day's calories and macros, yellow light on warm black, referee lights.
colors:
  bg: "#0e0c07"
  well: "rgba(0, 0, 0, 0.28)"
  plate: "rgba(255, 232, 160, 0.06)"
  plate-raised: "rgba(40, 34, 18, 0.92)"
  edge: "rgba(255, 221, 120, 0.14)"
  edge-strong: "rgba(255, 221, 120, 0.28)"
  fg: "#fdf8ea"
  muted: "#c9bfa5"
  faint: "#857a60"
  brass: "#ffcc33"
  brass-bright: "#ffe27a"
  brass-deep: "#c7940f"
  on-brass: "#1c1500"
  light-on: "#fff3c4"
  light-off: "rgba(255, 232, 160, 0.08)"
  danger: "#ff5d52"
  series-in: "#ffcc33"
  series-out: "#ff9f2e"
  series-raw: "#a89a76"
typography:
  display:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "clamp(3.25rem, 16vw, 4.5rem)"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.02em"
    fontFeature: "tnum, lnum"
    fontVariation: "'wdth' 72"
  figure:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
    fontVariation: "'wdth' 72"
  headline:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
    fontVariation: "'wdth' 85"
  title:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    fontVariation: "'wdth' 85"
  body:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: "tnum"
  label:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    letterSpacing: "0.08em"
    fontVariation: "'wdth' 85"
  label-sm:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.08em"
    fontVariation: "'wdth' 85"
rounded:
  sm: "6px"
  md: "10px"
  lg: "18px"
  full: "50%"
spacing:
  "1": "0.25rem"
  "2": "0.5rem"
  "3": "0.75rem"
  "4": "1rem"
  "5": "1.5rem"
  "6": "2rem"
  "7": "3rem"
  gutter: "1rem"
components:
  button-primary:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.on-brass}"
    rounded: "{rounded.md}"
    padding: "0 1rem"
    height: "44px"
  button-primary-block:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.on-brass}"
    rounded: "{rounded.md}"
    height: "3.25rem"
    width: "100%"
  button-secondary:
    backgroundColor: "{colors.plate-raised}"
    textColor: "{colors.fg}"
    rounded: "{rounded.md}"
    padding: "0 1rem"
    height: "44px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    rounded: "{rounded.md}"
    padding: "0 1rem"
    height: "44px"
  button-danger:
    backgroundColor: "{colors.plate-raised}"
    textColor: "{colors.danger}"
    rounded: "{rounded.md}"
    height: "44px"
  add-button:
    backgroundColor: "{colors.brass}"
    textColor: "{colors.on-brass}"
    rounded: "{rounded.full}"
    size: "3.5rem"
  plate:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.fg}"
    rounded: "{rounded.lg}"
    padding: "1rem"
  input:
    backgroundColor: "{colors.well}"
    textColor: "{colors.fg}"
    rounded: "{rounded.md}"
    padding: "0.75rem"
    height: "3rem"
  segmented:
    backgroundColor: "{colors.well}"
    textColor: "{colors.muted}"
    rounded: "{rounded.md}"
    padding: "3px"
  segmented-active:
    backgroundColor: "{colors.plate-raised}"
    textColor: "{colors.fg}"
  nav-link:
    textColor: "{colors.muted}"
    height: "4.25rem"
  nav-link-active:
    textColor: "{colors.fg}"
  gauge:
    backgroundColor: "{colors.brass}"
    rounded: "{rounded.full}"
    size: "min(17rem, 78vw)"
  gauge-sm:
    backgroundColor: "{colors.brass}"
    rounded: "{rounded.full}"
    size: "7.5rem"
  lamp:
    backgroundColor: "{colors.light-off}"
    rounded: "{rounded.full}"
    size: "2.5rem"
  lamp-valid:
    backgroundColor: "{colors.light-on}"
  lamp-invalid:
    backgroundColor: "{colors.danger}"
---

# Design System: Make a Change (MaC)

## Overview

**Creative North Star: "Verre ambré"**

The day is a countdown. Today opens on a stopwatch: one large dial for calories and three small ones for protein, carbohydrates and fat, each starting full and emptying as meals are logged, until the recommended dose is used up. Everything sits on clear glass panes floating over a warm black floor lit by yellow light. The three referee lights still give the day its verdict, and they travel: full size on Today, compact on the Journal, single lenses on achieved milestones.

The system is dark, warm and see-through. Panes carry no texture: a thin warm film (white-yellow at 9% fading to 3%), a 1px glint along the top edge, a 20px backdrop blur (30px for the header, bottom bar, menu and dialog) and a soft, far shadow. The floor behind them is lit by four radial pools in sun yellow, amber and pale lemon, so the glass always has light to bend. Inputs and the light bar are darker glass. Yellow carries figures, dials and the primary action; red only ever means a fault. One column, phone first, thumb-reachable actions in a fixed bottom bar.

Motion is short (220ms, a decisive ease-out); dial arcs glide over 700ms. Everything stops under reduced motion. The one celebratory move is the "good lift": when all three lights are lit they fire once, left to right.

**Key Characteristics:**
- Clear glass panes with a warm film, a top-edge glint and backdrop blur; no metal, no grain.
- Stopwatch gauges that count down calories and macros.
- Shades of yellow, from pale lemon to amber, on warm black, with warm white text.
- Archivo variable on its width axis: condensed (72%) for numerals, semi-condensed (85%) for labels and headings, normal width for body.
- Tabular figures everywhere.
- Referee lights (yellow-white valid, red over budget, unlit pending) as the recurring verdict device.

## Colors

Warm black, warm white and a family of yellows, plus one alarm (red).

### Primary
- **Sun Yellow** (`brass`): the dial arcs, the large calorie figure, meter fills, the focus ring and, as a vertical gradient from **Pale Lemon** (`brass-bright`) to sun yellow to a deeper gold, the primary action fill. **Amber** (`brass-deep`) borders yellow controls and rims the dial tip; text on yellow is **Yellow Shadow** (`on-brass`), a near-black brown.

### Secondary
- **Lamp Light** (`light-on`): a pale yellow-white; the lit referee lamp (as a gradient into sun yellow), the dial tip, the active tab indicator.
- **Fault Red** (`danger`): an over-budget lamp or dial figure, the over-budget meter fill, form errors, the destructive button and the alert box (with a 14% red wash behind it). Nothing decorative is ever red.

### Neutral
- **Warm Black** (`bg`): the page ground, lit by the yellow pools.
- **Dark Glass** (`well`): black at 28%; inputs, the light bar, the segmented control track.
- **Glass** (`plate`): warm film at 6%, painted as a 9% to 3% gradient; **Raised Glass** is the same at 16% to 6% for buttons and the active segment. Chart tooltips use an opaque dark amber (`plate-raised`) so they stay readable over data.
- **Edge** (`edge`) and **Strong Edge** (`edge-strong`): yellow at 14% and 28%; pane borders, row dividers, table rules, chart grid, dial rims.
- **Warm White** (`fg`): primary text and the weight trend line.
- **Sand** (`muted`): secondary text, labels, units, inactive tabs (10:1 on the floor).
- **Faint Sand** (`faint`): non-text marks only: unlit dial ticks, chevrons, link underlines, lamp rings, goal reference lines.
- **Unlit Lens** (`light-off`): the unlit lamp glass and the empty meter track.

### Data series
- **Sun Yellow bars** (`series-in`) for calories eaten, **Amber bars** (`series-out`) for calories burned, **Sand dots** (`series-raw`) for raw weigh-ins; the 7-day weight trend is a 2.5px warm-white line; goals are dashed (6 4) faint-sand reference lines.

### Named Rules
**The Red Means Fault Rule.** Red marks a fault the user can act on: over budget, an error, a destructive action. It is never used for emphasis, decoration or a negative-but-normal number.

**The Warm Only Rule.** Every tint is warm: yellows, ambers, sands and warm white. No cool greys, no blue, no green.

**The Three Lights Rule.** The verdict states are lit (valid), red (invalid) and unlit (pending). No partial states.

## Typography

**Display Font:** Archivo Variable (with system-ui, sans-serif)
**Body Font:** Archivo Variable, same family
**Label Font:** Archivo Variable, same family, semi-condensed

**Character:** One grotesque on its width axis does every job. Condensed and heavy it becomes the stopwatch readout; semi-condensed and tracked it becomes the labels; at normal width it reads as plain coach talk.

### Hierarchy
- **Display** (700, `clamp(3.25rem, 16vw, 4.5rem)`, line-height 0.9, width 72%, -0.02em, sun yellow, tabular lining figures): the calorie dial readout, one per screen. The MaC mark on login borrows this style in warm white.
- **Figure** (700, 2.25rem, line-height 1, width 72%, warm white): latest weight, streak count, the big numeric input on weight entry. Macro dial readouts use the same style at 1.25rem.
- **Headline** (700, 1.625rem, line-height 1.15, width 85%, -0.01em, balanced wrap): page titles (h1).
- **Title** (600, 1.25rem, line-height 1.3, width 85%): the coach line, board sub-figures, add-menu items. The wordmark is this size at 800 weight and 72% width.
- **Body** (400, 1rem, line-height 1.5, tabular figures): everything else.
- **Label** (600, 0.875rem, width 85%, 0.08em, uppercase, muted): pane section headings (h2).
- **Label small** (600, 0.75rem, same treatment): figure captions, macro dial names, referee-light captions, table column heads. Tab labels sit just below at 0.6875rem, 600, width 85%, sentence case.

### Named Rules
**The Width Axis Rule.** Hierarchy comes from width and weight on one family, not from a second typeface: 72% for numbers, 85% for labels and headings, 100% for sentences.

**The Tabular Rule.** Every figure is tabular, so numbers never jitter as they change.

## Layout

A single centred column, max 640px, with a 1rem side gutter. Main content flows as a vertical stack with 1.5rem between blocks; inside a pane, children are spaced 0.75rem apart and the pane pads 1rem. A thin sticky glass header (wordmark left, date right, 1px edge below) sits at the top; a fixed glass bottom tab bar (4.25rem tall, five equal columns, the yellow + centred and lifted 1.25rem above the bar) carries navigation. Safe-area insets are respected at both ends.

Spacing follows a 4px-based scale (0.25, 0.5, 0.75, 1, 1.5, 2, 3rem). Grids are small and functional: three equal columns for the macro dials, the board figures and the referee lights, two columns for milestones, auto-fit columns of at least 6.5rem for paired form fields. Every touch target is at least 44px; list rows are at least 3.25rem.

## Elevation & Depth

Glass floats: depth comes from blur, a top-edge glint and soft, far shadows, never from hard ledges.

### Shadow Vocabulary
- **Pane** (`inset 0 1px 0 rgba(255,244,210,0.22), 0 18px 40px -24px rgba(0,0,0,0.85)`): content panes.
- **Raised** (`inset 0 1px 0 rgba(255,248,220,0.3), 0 10px 24px -12px rgba(0,0,0,0.8)`): buttons, the active segment, achieved milestones; dialogs and the add menu add a further long drop.
- **Well** (`inset 0 1px 3px rgba(0,0,0,0.45), inset 0 -1px 0 rgba(255,236,170,0.06)`): inputs, the light bar, the meter track, the segmented track.
- **Glow**: only lit lamps (sun yellow at 0.4, or red) and the dial arcs (a 6px sun-yellow drop-shadow at 0.45).

### Named Rules
**The Clear Glass Rule.** Panes are see-through: a warm film, a glint and a blur, never a texture or an opaque fill. Where `backdrop-filter` is unsupported they fall back to solid dark amber so text stays readable.

## Shapes

Soft glass. Corners are 18px for panes, dialogs and menus; 10px for buttons, inputs, the light bar, segments and milestones; 6px for focus outlines. Round things: the dials, referee lamps (and the milestone lenses that echo them) and the yellow + button.

## Components

### Stopwatch gauges (signature)
- **Large (calories):** a `min(17rem, 78vw)` dial at the top of Today. A faint glass face, 60 minute ticks around the rim (every fifth one longer), a small crown at 12 o'clock, a 12px track and a sun-yellow arc that starts at 12 o'clock and runs clockwise over the share of the budget still available (target plus calories burned). A lamp-light dot rides the end of the arc. Ticks under the remaining share are lit in pale lemon; the rest stay faint. The readout in the centre is the remaining kcal in Display type over "kcal restantes".
- **Small (macros):** three equal 7.5rem dials under the large one, for protein, carbohydrates and fat, with a 16px arc, only the twelve major ticks and no tip or crown. The readout is the grams left; below sits the macro name in Label small and "eaten / dose g" in muted 0.75rem.
- **Doses:** protein 1.8 g per kg of body weight (at most 35% of the calorie target; 25% when no weight is known), fat 30% of the target, carbohydrates the rest. Without a calorie target the macro dials are hidden and the calorie dial shows kcal eaten on an empty ring.
- **Over the dose:** the arc is gone, the track turns red-washed and the readout turns red with "de trop".
- **Accessibility:** each dial is a `role="meter"` with a spoken label ("Protéines : 61 g restants sur 147"). Arc changes glide over 700ms, off under reduced motion.

### Buttons
- **Shape:** 10px corners, at least 44px tall; block buttons are full width and 3.25rem tall.
- **Primary:** the yellow gradient with an amber border and near-black text at 700. Used once per form for its submit, plus the yellow +.
- **Secondary (default):** raised glass, strong-edge border, warm-white text at 600, semi-condensed.
- **Ghost:** transparent, muted text; gains warm-white text and an edge border on hover.
- **Danger:** default button with red text and a red border.
- **Focus / Active:** focus is a 2px floor gap then a 2px sun-yellow ring; active translates down 1px; disabled drops to 45% opacity.

### Panes (cards)
- 18px corners, glass surface with 20px backdrop blur, pane shadow, 1px edge border, 1rem padding, 0.75rem between children; a pane head row puts the label heading left and an underlined link right.

### Inputs / Fields
- Dark glass well, 1px edge border, 10px corners, at least 3rem tall, 0.75rem padding; labels above in muted 0.875rem 600; hints below. Focus adds a 3px sun-yellow halo at 18%. Errors use a red border and a red 0.875rem message.

### Navigation
- **Bottom bar:** smoked glass (`surface-bar`, 30px backdrop blur; the sticky header uses the same), 1px edge on top; four tabs (lucide icon 22px at stroke 1.75 over a 0.6875rem label) and the centred yellow + (3.5rem circle, rotates 45deg when its menu is open).
- **States:** inactive tabs muted; current tab warm white with a 1.5rem by 2px lamp-light bar above its icon.
- **Add menu:** a raised glass pane that rises 8px into place above the +.

### Meter
- A 6px dark-glass track; the fill is a sun-yellow to pale-lemon gradient, red when over budget. Used for weight progress.

### Referee Lights
- Three equal columns in a dark-glass light bar. Each lamp is a 2.5rem lens: unlit is a faint warm glass lens in a faint ring; valid is a yellow-white lens with a sun-yellow glow; invalid is red with a red glow. Captions in Label small below.
- On Today each light links to the action that lights it. When all three are valid they play "good lift" once (900ms, 120ms stagger). Compact 1.25rem lenses are used per day in the Journal.

### Charts
- Recharts themed from tokens: muted 11px axis ticks, edge axis and dashed grid, opaque dark-amber tooltip, faint dashed goal line. No chart animation.

## Do's and Don'ts

### Do:
- **Do** keep panes clear: warm film, top glint, backdrop blur, soft far shadow.
- **Do** show daily budgets as countdown dials that empty as the day fills.
- **Do** keep every tint warm: yellows, ambers, sands, warm white.
- **Do** set numbers in Archivo at 72% width with tabular figures; labels at 85% width, uppercase, 0.08em tracking.
- **Do** keep touch targets at 44px or more and stop motion under reduced motion.

### Don't:
- **Don't** bring back metal: no brushed grain, no sheen bands, no machined ledges.
- **Don't** use red for anything other than over budget, errors and destructive actions.
- **Don't** use cool greys, blue or green.
- **Don't** make dials fill up as you eat; they always count down what is left.
- **Don't** add a second typeface.
