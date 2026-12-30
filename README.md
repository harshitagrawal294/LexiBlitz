# LexiBlitz

A competitive English game with short, solo rounds. The first version runs in the browser and uses a bundled question bank.

## Run the web app

Use Node.js 24 or later.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Run `npm run build` to type-check and produce a static site in `dist/`. Run `npm run preview` to serve that build locally.

## Play

- **Vocabulary Duel** challenges you to beat your personal best on synonyms and antonyms.
- **Grammar Sprint** tests sentence completion.
- **Daily Blitz** mixes both skills. The lineup is fixed for the UTC day, resets at midnight UTC, and can be replayed.

Each round has ten questions and a 45-second clock. Tap an answer or press **1–4**. Correct answers earn 100 points. Review your answers at the end. Personal bests are stored in the current browser or app installation.

## Mobile packaging

The project uses React, TypeScript, and Vite. Capacitor is configured to package the local `dist/` build. To generate a native project, use the matching Capacitor platform package in its platform development environment.

```sh
npm install @capacitor/android@9
npm run build
npx cap add android
npx cap sync android
npx cap open android
```

Android requires Android Studio and the Android SDK. For iOS, use macOS with Xcode and substitute `@capacitor/ios@9` and `ios` in those commands. Use `cap add` once per platform and run `npm run build` followed by `npx cap sync <platform>` after web changes. Native projects and device validation are pending.

## Scope

The first slice runs without accounts or a backend. Multiplayer, shared rankings, streaks, word unscrambling, and Supabase integration are future work. Keep scores local until there is server-side round validation for competitive play.
