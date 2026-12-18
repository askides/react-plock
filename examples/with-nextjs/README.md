# Plock with Next.js

A masonry grid of colored blocks built with Plock in a Next.js app. A button switches between the default and the balanced layout.

[See the live demo](https://react-plock-with-nextjs.vercel.app/)

## Run it

From the repository root:

```bash
pnpm install
pnpm --filter react-plock build
pnpm --filter with-nextjs dev
```

The demo page is a client component in `src/app/page.tsx`. It imports `react-plock` from this workspace, so rebuild the library after changing it.
