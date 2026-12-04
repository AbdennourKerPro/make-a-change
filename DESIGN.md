---
name: Make a Change (MaC)
description: A private daily tracking notebook built like a weightlifting competition platform, graphite plates, brass board numerals, referee lights.
colors:
  bg: "#0d0f12"
  well: "#090a0c"
  plate: "#16191e"
  plate-raised: "#1d2128"
  edge: "#2b3139"
  edge-strong: "#3a414b"
  fg: "#e8e6e1"
  muted: "#a1a7b0"
  faint: "#6f7680"
  brass: "#c9a35f"
  brass-bright: "#dcb978"
  brass-deep: "#8f7036"
  on-brass: "#17120a"
  light-on: "#f4f1ea"
  light-off: "#22272e"
  danger: "#e5484d"
  series-in: "#cfcac0"
  series-out: "#7f97ad"
  series-raw: "#7c838c"
typography:
  display:
    fontFamily: "Archivo Variable, system-ui, sans-serif"
    fontSize: "clamp(4rem, 22vw, 6rem)"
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
  sm: "4px"
  md: "6px"
  lg: "10px"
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

**Creative North Star: "Plateau de compétition"**

Every day is a judged lift. The interface is the competition platform seen from the athlete's side: a graphite brushed-titanium floor, machined plates bolted onto it, an attempt board whose condensed brass numerals carry the one number that matters, and three referee lights that give the day its verdict. The lights are the signature, and they travel: full size on Today, compact on the Journal, single lenses on achieved milestones.

The system is dark, dense and quiet. Surfaces are frosted brushed metal: every plate is translucent graphite over a softly lit floor (brass and steel-blue ambient pools), blurred behind with `backdrop-filter` (18px, 28px for the header, bottom bar, menu and dialog), and carries a fine horizontal brushed grain (stretched SVG turbulence) under one broad diagonal sheen, a 1px machined highlight on its top edge, and a soft drop below. Inputs and the light bar are the opposite gesture, recessed wells cut into the plate. Colour is almost absent; chalk on graphite does the work, brass is reserved and red only ever means a fault. One column, phone first, thumb-reachable actions in a fixed bottom bar.

Motion is mechanical and short (220ms, a decisive ease-out), and stops entirely under reduced motion. The one celebratory move is the "good lift": when all three lights turn white they fire once, left to right.

**Key Characteristics:**
- Graphite brushed-titanium plates with a machined top highlight; recessed wells for inputs and the light bar.
- Brass appears only on board numerals and the primary action (the brass + and the form submit button).
- Archivo variable on its width axis: condensed (72%) for numerals, semi-condensed (85%) for labels and headings, normal width for body.
- Tabular figures everywhere.
- Referee lights (white valid, red over budget, unlit pending) as the recurring verdict device.
- Chalk meters, chalk links, chalk active-tab indicator; no coloured accent fills.

## Colors

A near-monochrome graphite and chalk palette with one warm metal (brass) and one alarm (red), each with a single job.

### Primary
- **Board Brass** (`brass`): Today's attempt-board numerals (remaining kcal) and, as the brushed brass surface gradient (`brass-bright` to `brass` to a darker brass), the primary action fill. Its pressed edge is **Deep Brass** (`brass-deep`), used as the border of every brass control; text on brass is **Brass Shadow** (`on-brass`), a near-black warm brown.

### Secondary
- **Lamp White** (`light-on`): the lit referee lamp, the active tab indicator bar, the focus ring, the checkbox accent and the loading pulse. It is the "valid" colour of the system.
- **Fault Red** (`danger`): an over-budget lamp, the over-budget meter fill, form errors, the destructive button and the alert box (with a 14% red wash behind it). Nothing decorative is ever red.

### Neutral
- **Graphite Floor** (`bg`): the page ground, lit from above by a faint radial glow.
- **Machined Well** (`well`): recessed fields: inputs, the light bar, the segmented control track.
- **Titanium Plate** (`plate`) and **Raised Plate** (`plate-raised`): the two plate tones; in practice each is painted as a vertical gradient under the brushed grain (plate `#1c2027` to `#15181d`, raised `#252a32` to `#1b1f25`).
- **Edge** (`edge`) and **Strong Edge** (`edge-strong`): 1px plate borders, row dividers, table rules, chart grid; strong edge on raised controls, dialogs, menus and hovered inputs.
- **Chalk** (`fg`): all primary text, links, meter fill (as a chalk gradient to `#b9b4aa`), the weight trend line.
- **Steel Muted** (`muted`): secondary text, labels, units, inactive tabs (7.6:1 on the floor, 6.4:1 on a plate).
- **Faint Steel** (`faint`): non-text marks only: chevrons, link underlines, lamp bezel ring, goal reference lines, unachieved milestones.
- **Unlit Lens** (`light-off`): the unlit lamp glass and the empty meter track.

### Data series
- **Chalk Bars** (`series-in`) for calories eaten, **Steel Blue** (`series-out`) for calories burned, **Steel Dots** (`series-raw`) for raw weigh-ins; the 7-day weight trend is a 2.5px chalk line; goals are dashed (6 4) faint-steel reference lines.

### Named Rules
**The Brass Is Earned Rule.** Brass is for board numerals and the primary action only. Meters, links, tab indicators, focus rings, chart series and icons are never brass. If a screen has two brass controls, one of them is wrong.

**The Red Means Fault Rule.** Red marks a fault the user can act on: over budget, an error, a destructive action. It is never used for emphasis, decoration or a negative-but-normal number (a weight gain is shown in muted steel, not red).

**The Three Lights Rule.** The verdict states are white (valid), red (invalid) and unlit (pending). No green, no amber, no partial states.

## Typography

**Display Font:** Archivo Variable (with system-ui, sans-serif)
**Body Font:** Archivo Variable, same family
**Label Font:** Archivo Variable, same family, semi-condensed

**Character:** One grotesque on its width axis does every job. Condensed and heavy it becomes the attempt board; semi-condensed and tracked it becomes the engraved plate labels; at normal width it reads as plain coach talk.

### Hierarchy
- **Display** (700, `clamp(4rem, 22vw, 6rem)`, line-height 0.9, width 72%, -0.02em, brass, tabular lining figures): the board number, one per screen; in brass only for Today's remaining kcal. The MaC mark on login borrows this style at `clamp(4.5rem, 26vw, 6rem)`, line-height 0.85, but it is a wordmark, so it is chalk.
- **Figure** (700, 2.25rem, line-height 1, width 72%, chalk): secondary board figures: latest weight, streak count, the big numeric input on weight entry.
- **Headline** (700, 1.625rem, line-height 1.15, width 85%, -0.01em, balanced wrap): page titles (h1).
- **Title** (600, 1.25rem, line-height 1.3, width 85%): the coach line, the board unit ("kcal restantes"), board sub-figures, add-menu items. The wordmark is this size at 800 weight and 72% width.
- **Body** (400, 1rem, line-height 1.5, tabular figures): everything else, rows, leads, form text.
- **Label** (600, 0.875rem, width 85%, 0.08em, uppercase, muted): plate section headings (h2), which are the real headings of their plates.
- **Label small** (600, 0.75rem, same treatment): board figure captions, referee-light captions, table column heads. Tab labels sit just below at 0.6875rem, 600, width 85%, sentence case.

### Named Rules
**The Width Axis Rule.** Hierarchy comes from width and weight on one family, not from a second typeface: 72% for numbers that are read from a distance, 85% for labels and headings, 100% for sentences.

**The Tabular Rule.** Every figure is tabular (`font-variant-numeric: tabular-nums` on body), so numbers never jitter as they change.

## Layout

A single centred column, max 640px, with a 1rem side gutter; the page reads identically on desktop, just centred on the lit graphite floor. Main content flows as a vertical stack with 1.5rem between blocks; inside a plate, children are spaced 0.75rem apart and the plate pads 1rem. A thin sticky header (wordmark left, date right, 1px edge below) sits at the top; a fixed bottom tab bar (4.25rem tall, five equal columns, the brass + centred and lifted 1.25rem above the bar) carries navigation, and main content reserves its height plus 2rem of bottom padding. Safe-area insets are respected at both ends.

Spacing follows a 4px-based scale (0.25, 0.5, 0.75, 1, 1.5, 2, 3rem). Grids are small and functional: three equal columns for the board figures and the referee lights, two columns for milestones, auto-fit columns of at least 6.5rem for paired form fields. Every touch target is at least 44px; list rows are at least 3.25rem.

## Elevation & Depth

Depth is physical and machined: surfaces are either raised plates (a 1px white highlight inset along the top edge, a 1px dark ledge below, then a long soft fall-off) or recessed wells (an inset top shadow plus a faint inset bottom highlight). Shadows are always offset downward and always end soft; nothing glows except a lit lamp.

### Shadow Vocabulary
- **Plate** (`inset 0 1px 0 rgba(255,255,255,0.07), 0 1px 0 rgba(0,0,0,0.5), 0 10px 24px -14px rgba(0,0,0,0.9)`): content plates.
- **Raised** (`inset 0 1px 0 rgba(255,255,255,0.1), 0 2px 0 rgba(0,0,0,0.55), 0 12px 20px -10px rgba(0,0,0,0.85)`): buttons, the active segment, achieved milestones; dialogs and the add menu add a further long drop (`0 24px 40px -12px` to `0 30px 60px -20px`, black at 0.9).
- **Well** (`inset 0 2px 4px rgba(0,0,0,0.6), inset 0 -1px 0 rgba(255,255,255,0.04)`): inputs, the light bar, the meter track, the segmented track.
- **Lamp glow** (`0 2px 18px 4px` in lamp white at 0.32, or red at 0.38): only on lit lamps.

### Named Rules
**The Brushed Metal Rule.** Every plate and raised control is painted with the brushed grain (horizontal fractal-noise tiles plus a 100deg sheen band) over its tonal gradient. Flat fills are reserved for wells, which are cut into the metal.

**The Ledge, Not The Block Rule.** The 1-3px dark ledge under a raised surface always travels with a long soft fall-off; a solid offset shadow on its own does not belong here.

## Shapes

Machined, not pillowy. Corners are small and consistent: 10px for plates, dialogs and menus; 6px for buttons, inputs, the light bar, segments, disclosures and milestones; 4px for focus outlines. Only two things are round: referee lamps (and the milestone lenses that echo them) and the brass + button. Borders are 1px, edge-coloured; the lamp's bezel is a 2px faint-steel ring inside a 4px near-black ring.

## Components

### Buttons
Tactile machined keys that press down 1px.
- **Shape:** gently squared (6px), at least 44px tall; block buttons are full width and 3.25rem tall.
- **Primary:** the brushed brass surface with a deep-brass border and near-black warm text at 700. Used once per form for its submit, plus the brass +.
- **Secondary (default):** raised brushed plate, strong-edge border, chalk text at 600, semi-condensed.
- **Ghost:** transparent, no shadow, muted text; gains chalk text and an edge border on hover.
- **Danger:** default button with red text and a 45% red border, full red border on hover.
- **Hover / Focus / Active:** hover brightens brass by 6% or moves the border to faint steel; focus is a 2px floor gap then a 2px lamp-white ring; active translates down 1px; disabled drops to 45% opacity.

### Chips
- **Style:** favourite meals as horizontal, snap-scrolling secondary buttons, two lines (name, then a 0.75rem muted sub-line), at least 3.25rem tall.

### Cards / Containers (Plates)
- **Corner Style:** 10px.
- **Background:** brushed plate surface, translucent, with an 18px backdrop blur (solid graphite fallback when `backdrop-filter` is unsupported).
- **Shadow Strategy:** Plate shadow (see Elevation & Depth).
- **Border:** 1px edge.
- **Internal Padding:** 1rem, 0.75rem between children; a plate head row puts the label heading left and a chalk underlined link right.

### Inputs / Fields
- **Style:** machined well, 1px edge border, 6px corners, at least 3rem tall, 0.75rem padding; labels sit above in muted 0.875rem 600; hints below in muted 0.875rem. Selects use a muted chevron.
- **Focus:** border moves to muted steel and a 3px chalk halo at 14% joins the well shadow.
- **Error / Disabled:** red border with a red 0.875rem message below. The big numeric field (weight entry) uses Figure type at 4rem tall.

### Navigation
- **Bottom bar:** smoked-glass bar (`surface-bar`, 28px backdrop blur; the sticky header uses the same), 1px edge on top, inset highlight and an upward soft shadow; five columns: four tabs (lucide icon 22px at stroke 1.75 over a 0.6875rem label) and the centred brass + (3.5rem circle, plus icon at stroke 2.25, which rotates 45deg when its menu is open).
- **States:** inactive tabs muted; hover and current tab chalk; the current tab carries a 1.5rem by 2px lamp-white bar above its icon.
- **Add menu:** a raised plate (10px) that rises 8px into place above the +, with 3.25rem rows at Title size and muted icons.
- **Header:** sticky floor-coloured strip, condensed 800 wordmark left, muted semi-condensed date right.

### Segmented control
- A well track with 3px inset; segments are transparent muted buttons; the pressed segment becomes a raised plate with chalk text.

### Rows
- Dividing lines only (1px edge between items), no row cards. A muted 20px lucide icon, a title with optional muted sub-line, a right-aligned semi-condensed 600 value and a faint chevron; hover adds a 2.5% white wash.

### Meter
- A 6px recessed track in unlit lens grey with the well shadow; the fill is a chalk gradient, red when over budget.

### Streak and coach line
- On Today, directly under the board plate, the streak line comes first: the count in Figure type in chalk ("5 j"), then "de série · record 57 j" in muted 600 at 85% width, baseline-aligned. The coach sentence follows in Title type. The coach line never repeats the count; the streak line already carries it.

### Referee Lights (signature)
- Three equal columns in a recessed light bar (well background, well shadow, 6px corners). On the Today board, a 1rem step separates the bar from the budget meter above it. Each lamp is a 2.5rem glass lens with a highlight at 35%/30%, set in a machined bezel; its caption is Label small below it.
- **Unlit (pending):** dark lens, inset shadow, muted caption. **Valid:** white lens with a soft white glow, chalk caption. **Invalid:** red lens with a red glow, chalk caption.
- On Today each light is a link to the action that lights it. When all three are valid they play "good lift" once: each lamp dims then flares (900ms, 120ms stagger left to right). Disabled under reduced motion.
- **Compact:** 1.25rem lenses with a 1.5px bezel, caption beside the lamp, no bar; used per day in the Journal. Achieved milestones reuse a 0.875rem lit lens on a raised plate; unachieved ones stay faint on a bordered flat tile.
- The verdict sentence sits centred below the lights at 600, semi-condensed.

### Charts
- Recharts themed from tokens: muted 11px axis ticks, edge axis and dashed (2 4) horizontal grid, raised-plate tooltip with strong edge and 6px corners, faint dashed (6 4) goal line, 2px top radius on bars. Legend swatches are 0.625rem squares (round for dots, a dashed line for the goal). No chart animation.

## Do's and Don'ts

### Do:
- **Do** paint every plate and raised control with the brushed grain over its tonal gradient, with the 1px machined top highlight.
- **Do** keep brass to the board numerals and the primary action; one brass action per screen plus the brass +.
- **Do** set numbers in Archivo at 72% width and tabular figures; labels at 85% width, uppercase, 0.08em tracking.
- **Do** express a day's status with the three referee lights (white, red, unlit) and reuse the lens for any per-day or per-goal verdict.
- **Do** recess inputs and tracks as wells (inset shadow, darkest graphite).
- **Do** keep touch targets at 44px or more and motion at 220ms with the out-expo ease, cut to zero under reduced motion.
- **Do** use lucide icons at stroke 1.75 (20px in rows, 22px in the tab bar), muted unless active.

### Don't:
- **Don't** use brass for meters, links, focus rings, tab indicators, icons or chart series.
- **Don't** use red for anything other than over budget, errors and destructive actions.
- **Don't** introduce green or amber status colours, or partial verdict states.
- **Don't** use activity rings or stacked pillowy rounded cards; corners stay at 10px or less, and only lamps and the brass + are round.
- **Don't** add a second typeface; hierarchy comes from width and weight on Archivo.
- **Don't** use flat untextured fills on plates, or glow on anything but a lit lamp.
