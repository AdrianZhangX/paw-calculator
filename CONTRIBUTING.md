# Contributing to Paw Calculator

Thank you for helping grow **Paw Calculator · 爪子计算器**! Here is how to set up your workspace, add new animals or locales, and verify changes before opening a pull request.

## Local Development

```bash
npm install
npm run dev        # Start local Vite dev server
npm run typecheck  # Strict TypeScript check
npm run test:run   # Run Vitest unit test suite
npm run build      # Produce production bundle in dist/
```

## Adding New Built-In Animals

1. Prepare a clean square illustration (`384×384` WebP recommended) on a warm ivory background (`#FFFDF8`) with clearly countable limbs/paws/legs, and place it under `public/animals/<id>.webp`.
2. Add the animal entry to `BUILTIN_ANIMALS` in `src/data/animals.ts` with:
   - Accurate, biologically indisputable integer `paws` count
   - Concise `funFactZh` and `funFactEn` explaining the limb count
   - Relative path `./animals/<id>.webp`
3. Update `tests/animals.test.ts` if the total roster size assertion changes, and run `npm run typecheck && npm run test:run`.

## Adding a Locale

UI copy lives in `src/i18n/messages.ts` under the `MESSAGES` dictionary. Ensure every key defined in the `Messages` interface is translated cleanly.
