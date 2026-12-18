# Plock with Vite

A masonry grid of colored blocks built with Plock in a Vite app. A button switches between the default and the balanced layout.

[See the live demo](https://react-plock-with-vite.vercel.app/)

## Run it

From the repository root:

```bash
pnpm install
pnpm --filter react-plock build
pnpm --filter with-vite dev
```

The demo lives in `src/react-plock.tsx`. It imports `react-plock` from this workspace, so rebuild the library after changing it.
