# Gianluigi Rossi — Portfolio

Release candidate **0.3.0-rc.1** for v1.0.0. Built with React, TypeScript, Vite, Tailwind, Framer Motion and Three.js. English and Czech.

## Development

Use Node.js 24 and run:

```sh
npm ci
npm run dev
npm run lint
npm run build
npx playwright install chromium
npm run test:e2e
```

The Vite production output is generated in `dist/`. Netlify builds from the repository using the checked-in configuration. Audio is opt-in; the site includes a 2D fallback for the 3D scene.

## Release boundary

This branch is a release candidate. Production publication requires owner approval of the privacy notice and public content, hosted security verification and physical-device checks. Qualification records are retained separately.

See [CHANGELOG](CHANGELOG.md) and [third-party notices](docs/THIRD_PARTY_LICENSES.md).
