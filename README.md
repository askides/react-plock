<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
  <img src=".github/assets/logo-light.svg" alt="Plock logo" width="64" height="64">
</picture>

# Plock

**The tiny masonry grid for React.**

[Vite demo](https://react-plock-with-vite.vercel.app/) · [Next.js demo](https://react-plock-with-nextjs.vercel.app/) · [npm](https://www.npmjs.com/package/react-plock)

[![npm version](https://img.shields.io/npm/v/react-plock)](https://www.npmjs.com/package/react-plock)
[![bundle size](https://img.shields.io/bundlephobia/minzip/react-plock)](https://bundlephobia.com/package/react-plock)
[![npm downloads](https://img.shields.io/npm/dm/react-plock)](https://www.npmjs.com/package/react-plock)

</div>

<img src=".github/assets/balanced.jpg" alt="A Plock grid of gradient tiles in five columns, balanced so the columns end at almost the same height" width="100%">

## Features

- **Responsive**: every layout prop takes a number or breakpoints, like `{ base: 2, 1024: 4 }`.
- **Balanced**: optionally place each item in the shortest column, so columns end level.
- **Virtual**: `PlockVirtual` renders only what's on screen, so 100,000 items scroll like 50.
- **SSR-ready**: renders on the server and hydrates without a mismatch.
- **Small and typed**: about 2 kB gzipped, with types from `items` through `render`.

<table>
  <tr>
    <td width="50%"><img src=".github/assets/default.jpg" alt="A Plock grid with items dealt to the columns in order"></td>
    <td width="50%"><img src=".github/assets/virtual.jpg" alt="A PlockVirtual grid in dark mode, scrolled far down an endless list"></td>
  </tr>
  <tr>
    <td align="center"><b>Plock</b> · items in order, column by column</td>
    <td align="center"><b>PlockVirtual</b> · endless lists, only what's on screen</td>
  </tr>
</table>

## Install

```bash
npm install react-plock
```

## Usage

```tsx
import { Plock } from "react-plock";

<Plock
  items={photos}
  columns={{ base: 1, 640: 2, 1024: 3 }}
  gap={16}
  render={(photo) => <img src={photo.src} alt={photo.alt} style={{ width: "100%" }} />}
/>;
```

Items fill the columns left to right, in order.

**Breakpoints.** A responsive prop is a number, or a map from a minimum viewport width in px to a value. `base` applies below the smallest width. Each prop has its own breakpoints. The server render uses `base`, then the grid switches to the current width after hydration.

**Balanced columns.** Add `balanced` to measure each tile and place it in the shortest column. Use it when heights vary a lot, such as mixed photo sizes.

```tsx
<Plock items={photos} columns={3} gap={16} balanced render={renderPhoto} />
```

**Keys.** Tiles are keyed by index. If items can be inserted or removed, pass `getKey={(item) => item.id}`.

## Virtual grid

For long or endless lists, use `PlockVirtual`. It takes the same props, always balances the columns, and mounts only the tiles near the viewport.

```tsx
import { PlockVirtual } from "react-plock/virtual";

<PlockVirtual
  items={pins}
  getKey={(pin) => pin.id}
  columns={{ base: 2, 1024: 5 }}
  gap={12}
  estimateHeight={(pin, columnWidth) => (columnWidth * pin.height) / pin.width}
  onEndReached={loadMore}
  render={(pin) => <img src={pin.src} alt={pin.alt} style={{ width: "100%", display: "block" }} />}
/>;
```

| Prop             | Default       | Description                                                                                              |
| ---------------- | ------------- | -------------------------------------------------------------------------------------------------------- |
| `estimateHeight` | `columnWidth` | `(item, columnWidth) => number`. A tile's height before it's measured. Exact values mean nothing shifts. |
| `overscan`       | `600`         | Px to render above and below the viewport.                                                               |
| `scrollElement`  | window        | A ref to the scrolling element, when it isn't the window.                                                |
| `onEndReached`   |               | Called once per `items` length when the end is near. Load the next page here.                            |

> [!NOTE]
> Tiles are absolutely positioned, so don't add padding to the grid. On the server it renders empty and fills in on the client.

## Performance

|                                     | Result                                    |
| ----------------------------------- | ----------------------------------------- |
| `PlockVirtual`, 100,000 items       | 22 to 30 tiles mounted, scrolls at 60 fps |
| `balanced` layout, 20,000 items     | 0.6 s, down from 11.4 s in v3.7.3         |
| `Plock` bundle                      | 1.9 kB gzipped                            |
| `Plock` and `PlockVirtual` together | 2.9 kB gzipped                            |

Scrolling measured in headless Chromium, layout times with React 18.3. Bundle sizes are the ES build.

## Props

| Prop        | Type                                    | Default | Description                                           |
| ----------- | --------------------------------------- | ------- | ----------------------------------------------------- |
| `items`     | `T[]`                                   |         | The items to lay out.                                 |
| `render`    | `(item: T, index: number) => ReactNode` |         | Renders one item. `index` is its position in `items`. |
| `columns`   | `Responsive<number>`                    |         | Number of columns.                                    |
| `gap`       | `Responsive<number>`                    | `0`     | Space between columns and rows, in px.                |
| `columnGap` | `Responsive<number>`                    | `gap`   | Space between columns, in px.                         |
| `rowGap`    | `Responsive<number>`                    | `gap`   | Space between items in a column, in px.               |
| `getKey`    | `(item: T, index: number) => Key`       | index   | A stable key per item.                                |
| `balanced`  | `boolean`                               | `false` | `Plock` only. Place items in the shortest column.     |
| `as`        | `ElementType`                           | `"div"` | The element to render.                                |

Other props, such as `className`, `style` and `ref`, go to the grid element. `style` is merged with the grid's own.

## Examples

[Vite](./examples/with-vite) and [Next.js](./examples/with-nextjs), both with a masonry and a virtual page.

## License

[MIT](./LICENSE)
