# vending-xp

Kiosk app for a period-care vending machine. Setup, hardware and the serial protocol are in README.md.

- The approved design is the canvas at https://claude.ai/artifact/ADRGsJ78KeBnkKV8pz7rVW (palette, fonts and every screen). Read it with the Artifact tool before visual work.
- UI changes go through the component library in `ui/`: read `ui/README.md` for which file controls what. All colours, fonts, sizes and spacing come from `ui/tokens.ts`; screens use `<Text variant>` and `@/ui` components, never raw values.
- Customer-facing text goes in `lib/i18n/translations.ts` in both Kazakh and Russian. Kazakh is the default.
