# ui/: the kiosk component library

Every visual building block lives here. Screens (`app/`, `modules/`) put these pieces together and contain no colours, font sizes or raw spacing of their own.

## Where to change what

| To change… | Edit |
| --- | --- |
| A colour anywhere in the app | `colors` in `tokens.ts` |
| Card colours for day / night / other products | `tones` in `tokens.ts` |
| Which category counts as day / night, and the fallback slot pattern | `toneForProduct` in `tokens.ts` |
| A text size, font or weight | `typography` in `tokens.ts` (each entry is a `variant` of `<Text>`) |
| The fonts themselves | `fonts` in `tokens.ts` **and** the `useFonts` list in `app/_layout.tsx` |
| Page padding (20) or the gap between product cards (14) | `space.page` / `space.card` in `tokens.ts` |
| Corner rounding | `radii` in `tokens.ts` |
| Buttons (magenta, outline, text-only, large) | `button.tsx` |
| The home screen product card | `product-card.tsx` |
| How the grid adapts to the slot count (card sizes, photo cut-off, wrapping, scrolling) | `grid-plan.ts` (tested in `__tests__/grid-plan.test.ts`) |
| The bottom sheet after tapping a product | `product-sheet.tsx` |
| The product summary on the payment screen | `product-strip.tsx` |
| The QR frame and its draining timer border | `qr-timer-frame.tsx` |
| The red "01" slot badges | `slot-badge.tsx` |
| The yellow and magenta background dots | `decor-dots.tsx` (one preset per screen) |
| Dialog look (help, confirmations, technician) | `dialog.tsx`, `alert.tsx` |
| The Kaspi logo | `kaspi-mark.tsx` (don't recolour or redraw it; Kaspi's guide forbids it) |

Screen-level layout lives outside this folder:
- `modules/screen.tsx`: background, padding and top bar for every screen.
- `modules/status-bar.tsx`: language switch, "?" and clock.
- `modules/order-status/`: the dispensing, success and error states.
- `modules/item-selection/`: the home grid.

Customer-facing text is in `lib/i18n/translations.ts` (Kazakh and Russian).

## Rules

- **Import from `@/ui`** in screens. Inside `ui/`, import sibling files directly (`@/ui/text`) to avoid import cycles.
- **Text goes through `<Text variant="…" color={…}>`**, never React Native's `Text` with inline font styles. On Android each font weight is a separate family, which `typography` already handles.
- **No raw values in screens:** hex colours, font sizes and spacing numbers come from `tokens.ts`. If a value is missing, add a token rather than hard-coding it.
- **`ui/` stays presentational.** It may use `@/lib/i18n`, `@/lib/helpers`, `@/lib/idle` and API types, but no data fetching, navigation or hardware. Those belong in `modules/` and `app/`.
- **Anything that can grow must have a limit.** Product names, prices, contacts, order numbers and button labels come from data or translations, so give them `numberOfLines` (long names end in "…") or `adjustsFontSizeToFit` (prices, numbers, labels shrink). Parents of truncating text need `minWidth: 0` / `flexShrink: 1`, or the "…" never appears.
- **Never assume the slot count.** The grid comes from `shelf_layout` in the admin panel, from 1 slot up to 10 shelves × 10. Layout decisions go in `grid-plan.ts`; add a test case there for any new rule.
- **The approved look is the design canvas:** https://claude.ai/artifact/ADRGsJ78KeBnkKV8pz7rVW. Check it before changing anything visual.

## Design rules

- **Scope:** the flow and UX are settled. Design changes touch appearance only (type, colour, spacing, imagery, motion), not screens, steps, timings or logic.
- **No peach or coral as a UI colour:** the Eva packs are peach and would disappear into it.
- **Fonts must cover Kazakh** (ә ғ қ ң ө ұ ү һ і) and ₸. Many popular fonts don't; check before switching.
- **Kaspi:** our own magenta pay button with Kaspi's mark beside it on a white plate (`KaspiMark`). Never a homemade Kaspi button, never a recoloured or redrawn mark (Kaspi's brand guide forbids both).
- **Avoid the template look:**
  - No icon-in-a-pastel-circle state screens.
  - No 1-2-3 step circles.
  - No card around every group.
  - No centred body text.
  - No filler greetings.
  - No emoji.
- **Motion only explains state changes.** The only loops are the dispensing dots and the arrow to the PUSH door.
