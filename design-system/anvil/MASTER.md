# Anvil · Design System (Master)

> **LOGIC:** When building a specific screen, first check `design-system/anvil/pages/[screen].md`.
> If that file exists, its rules **override** this Master file. Otherwise, follow these rules strictly.

**Project:** Anvil
**Visual direction:** Brutalist Performance · Paper + Ink (monochrome)
**Closest matched styles:** Minimalist Monochrome (mobile) · E-Ink/Paper · Neo Brutalism (mobile)
**Stack:** React Native + Expo SDK 52 + Expo Router 4 + NativeWind 4
**Platforms:** Android (primary) + Web PWA (secondary)

---

## 1. Voice & visual principles

| Principle | Means |
|---|---|
| **Tools, not toys** | Reads like a piece of equipment, not a wellness app. No gamified confetti, no rounded corners begging to be liked. |
| **Monochromatic by default** | 90% of every screen is paper + ink. Brand restraint is the design — no rainbow of feature colors. |
| **Numbers are heroes** | The weight, the reps, the volume — these are the largest things on every screen. Type scale leads with data. |
| **Accent is status only** | A single brick color (#B23A1F / #D67250) appears ONLY on: PR badges, RPE meter fill, deload warnings, live indicator dot. Never on a button. |
| **Hard edges** | `border-radius: 0` everywhere (one exception: round chips/pills, `999`). 2px solid ink borders define every surface. |
| **Mechanical interaction** | Press states use translate-X/Y matching a 4px hard offset shadow, simulating a button being pressed *into* the page. No fade, no bounce. |
| **Inversion as primary action** | The primary CTA is the inverted page: ink bg + paper text (light) / paper bg + ink text (dark). |
| **Type as voice** | UPPERCASE labels with tracking, big display weights, mono digits. The typography does most of the design work. |

### Anti-patterns

- ❌ Gradients (except in rare data visualizations)
- ❌ Soft drop shadows with blur (use only hard offset shadows)
- ❌ Rounded buttons / cards (radius 0)
- ❌ Decorative emojis or sticker icons (always SVG via Lucide)
- ❌ Bright accent colors used as primary CTAs
- ❌ More than one accent color
- ❌ Animating layout-bound properties (use transform + opacity only)
- ❌ Layout shift on press (mechanical translate only)

---

## 2. Color tokens

Anvil's palette is **paper + ink** — deliberately monochromatic so the interface reads like a tool, not a wellness app. The accent is **status-only**: PR badges, RPE meters, deload warnings, live indicators. It never appears on a button background. Primary CTAs are always the inverted page (ink on paper / paper on ink).

### Light mode (Paper · default)

| Token | Hex | Usage |
|---|---|---|
| `bg` | `#F1EFE6` | App background — cream paper |
| `surface` | `#FBF9F1` | Card / sheet surface (slight lift) |
| `surface-2` | `#E3DFD0` | Muted surface, dividers, hover wash |
| `fg` | `#0A0A0A` | Primary text + 2px ink borders |
| `muted-fg` | `#6B6863` | Secondary text — pencil grey (warm) |
| `accent` | `#B23A1F` | **STATUS ONLY** — PR badge, RPE meter fill, "DELOAD" pill |
| `accent-fg` | `#F1EFE6` | Text on accent |
| `success` | `#15803D` | Streak complete, target hit (muted forest) |
| `warning` | `#B45309` | Deload prompt, recovery low (burnt amber) |
| `destructive` | `#991B1B` | Delete confirmations (deep red) |
| `border` | `#0A0A0A` | Hard ink borders (same as `fg`) |

### Dark mode (Inverted Paper)

| Token | Hex | Usage |
|---|---|---|
| `bg` | `#0A0A0A` | Ink black canvas |
| `surface` | `#161616` | Card / sheet surface |
| `surface-2` | `#1F1F1F` | Muted surface |
| `fg` | `#F1EFE6` | Primary text — **cream ink** (warmer than pure white, fits paper aesthetic) |
| `muted-fg` | `#8A8580` | Secondary text |
| `accent` | `#D67250` | Lighter brick for dark-mode visibility |
| `accent-fg` | `#0A0A0A` | Text on accent |
| `success` | `#65A30D` | |
| `warning` | `#D97706` | |
| `destructive` | `#DC2626` | |
| `border` | `#F1EFE6` | Cream borders on black canvas |

### Where each token actually appears

| Surface | Light mode | Dark mode |
|---|---|---|
| Page background | cream paper (#F1EFE6) | ink black (#0A0A0A) |
| Card surface | cream surface, ink border | dark surface, cream border |
| Primary CTA | **ink bg, cream text** (inverted page) | **cream bg, ink text** (inverted page) |
| Secondary CTA | transparent, ink border + ink text | transparent, cream border + cream text |
| Destructive CTA | deep red bg, cream text | deep red bg, cream text |
| Tab bar active | ink (`fg`) | cream (`fg`) |
| Tab bar inactive | pencil grey (`muted-fg`) | dim cream (`muted-fg`) |
| PR badge | **brick bg, cream text** | brick bg, ink text |
| Live dot (active session) | brick | brick |

**Contrast verification:** All foreground/background pairs meet WCAG AA (4.5:1) — most meet AAA (7:1) because of the pure ink-on-paper contrast.

---

## 3. Typography

Triple-stack: Display + Sans + Mono. No serif. (Matches the brutalist mockup we picked.)

| Role | Font | Weights |
|---|---|---|
| Display (headlines, hero numbers) | **Archivo Black** | 900 |
| Sans (UI, body, buttons, exercise names) | **Space Grotesk** | 400 / 500 / 700 |
| Mono (numbers, labels, timer, codes) | **JetBrains Mono** | 400 / 500 / 700 |

**Google Fonts:**
```
https://fonts.googleapis.com/css2?family=Archivo+Black&family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;500;700&display=swap
```

### Type scale

| Token | Size · LH · Tracking | Font | Usage |
|---|---|---|---|
| `display-xl` | 64 / 58 / -2.5 | Archivo Black | Hero numbers (1RM, total volume) |
| `display-l` | 48 / 44 / -1.5 | Archivo Black | Screen titles |
| `heading-1` | 28 / 30 / -0.5 | Space Grotesk 700 | Section headings |
| `heading-2` | 20 / 24 / -0.2 | Space Grotesk 700 | Subsection / card title |
| `body` | 16 / 24 / 0 | Space Grotesk 400 | Body text, descriptions |
| `body-sm` | 14 / 20 / 0 | Space Grotesk 400 | Secondary copy |
| `label` | 12 / 16 / +1.8 UPPERCASE | Space Grotesk 700 | Buttons, tab labels, badges |
| `caption` | 11 / 14 / +2.0 UPPERCASE | Space Grotesk 500 | Eyebrow, meta |
| `num-xl` | 92 / 78 / -5 | Archivo Black | "100 KG" lockup on session screen |
| `num-l` | 56 / 50 / -2 | Archivo Black | Set log readouts |
| `num-mono` | 14 / 18 / 0 tabular | JetBrains Mono 500 | Set/rep/weight rows |

### Rules

- All buttons, tab labels, badges, eyebrows → UPPERCASE with `letter-spacing` ~0.15em
- All numerical data → JetBrains Mono with `font-variant-numeric: tabular-nums`
- Body copy stays Space Grotesk regular (400) — never UPPERCASE body text
- Display + heading text uses negative tracking (visually tighter)

---

## 4. Spacing & sizing

4/8 grid. Touch targets ≥ 48dp (Android Material).

| Token | Value (dp) |
|---|---|
| `space-xs` | 4 |
| `space-sm` | 8 |
| `space-md` | 16 |
| `space-lg` | 24 |
| `space-xl` | 32 |
| `space-2xl` | 48 |
| `space-3xl` | 80 |
| `space-section` | 96 |

**Radii:** `0` everywhere except pill-shaped chips (`999`) and round icon-only buttons (`999`).
**Border width:** `2px` is canonical. `1px` allowed only for hairline dividers inside dense lists. `4px` for major section separators.

---

## 5. Shadows & elevation

No blurred shadows. Anvil uses **hard offset shadows** (color-block underlay):

| Token | Value | Usage |
|---|---|---|
| `shadow-press` | `4px 4px 0 var(--fg)` | Resting state for primary buttons & "ready-to-tap" cards |
| `shadow-deep` | `8px 8px 0 var(--fg)` | Hero CTA only |
| `shadow-none` | none | Default for most surfaces; press state hides shadow |

**On press:** the element translates `(4, 4)` (or `(8, 8)` for deep) and shadow is removed → mechanical press feel. Animation duration 80ms.

---

## 6. Motion

Brutalism uses **little motion, decisively used**. Always interruptible. Always respects `prefers-reduced-motion`.

| Pattern | Duration | Easing |
|---|---|---|
| Press feedback (translate) | 80ms | linear |
| Sheet entry (bottom-up slide) | 160ms | ease-out-quart |
| Sheet exit | 120ms | ease-in-quad |
| Number tick (set logged) | 140ms | spring (stiffness 220, damping 22) |
| Page transition | 180ms | fade |
| **Reduced motion** | Replace translate with opacity 0.7 flash, no spatial movement |

---

## 7. Core components

### 7.1 Button (variants)

```
primary      ink bg, paper text — the dominant action (inverted page)
secondary    transparent bg, ink border + ink text — clear but visually quieter
destructive  deep-red bg, paper text — delete confirmations only
ghost        no bg, no border, ink text underlined on press — tertiary
```

There is intentionally **no "accent" variant**. The accent color is for status badges, not buttons.

Base specs:
- Height 56 (md), 64 (lg), 40 (sm); padding-x 24
- 2px solid border in `fg`/`accent-fg`
- 0 radius
- Hard offset shadow (`shadow-press`) when at rest
- On press: translate(4, 4), shadow removed (mechanical press)
- Label is UPPERCASE, tracking 0.15em, Space Grotesk 700

### 7.2 Card

- background: `surface` (cream-on-cream in light, dark-on-black in dark)
- 2px solid ink border, 0 radius, no shadow by default
- Padding `space-md` (16)
- Variant `inverted`: ink/cream swap for hero/active blocks
- Variant `flat`: muted surface, no border, for subtle grouping

### 7.3 Badge

The single home for the `accent` color. Variants:
- `default`: ink border, paper bg
- `accent`: brick bg, paper text — used for **PR**, **LIVE**, **DELOAD**
- `success` / `warning` / `destructive`: semantic only

### 7.4 Input field

- 56dp tall
- 2px `fg` border
- Background `surface`
- Focus: border becomes `accent` (brick), with 2px ring offset
- Label sits ABOVE (never placeholder-only)
- Error: `destructive` border + error text below

### 7.5 Number stepper (weight/reps)

Bespoke component for fast set logging:
```
[ − ]   100 KG   [ + ]
        Mono num-l
```
- Tap & hold +/- → accelerating increment
- Long-press number → keypad sheet
- 64dp tall, full-width, 2px borders separating regions

### 7.6 Tab bar (bottom nav)

- 5 items max: Train · Plan · Body · Coach · You
- 2px top border in `fg`
- Background = `surface`
- **Active label = `fg`** (ink full-strength). Inactive = `muted-fg`. No accent color here.
- Icon set: Lucide, stroke 2.5
- Bottom safe-area inset respected
- Haptic light on tap (mobile)

### 7.7 Toast / inline alert

- 2px `fg` border
- Background = `surface` (or `accent` for celebratory PRs)
- Left-aligned icon (16dp)
- Dismiss with swipe or auto-dismiss 4s
- `aria-live="polite"`

---

## 8. Icon system

- **Library:** Lucide (`lucide-react-native`) — single icon family throughout
- **Stroke width:** 2 (UI) / 2.5 (tab bar)
- **Sizes:** 16 / 20 / 24 / 32 (token-driven)
- **Color:** inherits text color via `currentColor`
- **No emojis** in UI chrome (allowed only in user-generated content like workout notes)

---

## 9. Quick page templates

### Train · Today (most-visited screen)

```
┌─────────────────────────────────┐
│ TUE · WK 14 · BLOCK 02          │ ← caption
│                                 │
│ Push day.                       │ ← display-l
│ 5 exercises · 45 min · 88%      │ ← body-sm muted
│                                 │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │ ← 2px top
│  1,847              +12% wk     │ ← num-xl + mono
│  TARGET VOLUME (KG)             │ ← caption
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │ ← 2px bottom
│                                 │
│  Today                          │ ← heading-2
│  ┌───┬──────────┬────────┐ ←PR  │
│  │ 01│ BENCH    │ 4×6/90 │      │
│  ├───┼──────────┼────────┤      │
│  │ 02│ OHP      │ 3×8/55 │      │
│  └───┴──────────┴────────┘      │
│                                 │
│  ┌──────────────────────────┐   │
│  │   START SESSION  ▸       │   │ ← primary (ink bg, cream text)
│  └──────────────────────────┘   │
└─────────────────────────────────┘
```

### In-session set logger

```
┌─────────────────────────────────┐
│ BENCH PRESS         Set 1 / 4   │
├─────────────────────────────────┤
│                                 │
│         1 0 0   K G             │ ← num-xl
│         × 5  reps               │ ← num-l
│                                 │
│  RPE  ▮▮▮▮▮▮▮▮▯▯  8.5           │ ← accent on meter fill
│                                 │
├─────────────────────────────────┤
│  [ − ]    100 KG    [ + ]       │
│  [ − ]      5       [ + ]       │
├─────────────────────────────────┤
│  [   LOG SET ▸   ]              │ ← primary
│  [   SKIP        ]  [  SWAP  ]  │ ← secondary
└─────────────────────────────────┘
```

---

## 10. Accessibility checklist (per screen)

- [ ] All interactive elements have `accessibilityRole` + `accessibilityLabel`
- [ ] Touch targets ≥ 48dp (Android)
- [ ] Focus order matches visual order
- [ ] Color is never the only indicator (PR has badge text + position, not just brick color)
- [ ] Dynamic type supported (don't truncate as text grows)
- [ ] `prefers-reduced-motion` swaps translates for opacity flash
- [ ] Contrast verified for both light and dark modes
- [ ] Safe area: bottom CTA never collides with gesture bar / home indicator
- [ ] No horizontal scroll on 360-dp wide phones
- [ ] All form fields have visible labels (never placeholder-only)
