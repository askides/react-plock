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
[![license](https://img.shields.io/npm/l/react-plock)](./LICENSE)

</div>

<img src=".github/assets/balanced.jpg" alt="A Plock grid of gradient tiles in five columns, balanced so the columns end at almost the same height" width="100%">

## Features

- **Two components, one API**: `Plock` for regular grids, `PlockVirtual` for lists of any length. Same props, so switching is one import.
- **Responsive by default**: every layout prop takes a number or a map of breakpoints, like `{ base: 2, 1024: 4 }`.
- **Balanced columns**: turn on `balanced` and each item goes to the shortest column, so the columns end at the same height.
- **Virtual grid**: `PlockVirtual` mounts only the tiles near the viewport, so 100,000 items scroll as smoothly as 50.
- **Server rendering**: the grid is in the server HTML and hydrates without a mismatch.
- **Small**: about 2 kB gzipped for `Plock`, and `PlockVirtual` lives in its own entry, so you only ship it if you use it.
- **TypeScript**: items are typed end to end, from `items` to `render` and `getKey`.

<table>
  <tr>
    <td width="50%"><img src=".github/assets/default.jpg" alt="A Plock grid with items dealt to the columns in order"></td>
    <td width="50%"><img src=".github/assets/virtual.jpg" alt="A PlockVirtual grid in dark mode, scrolled far down an endless list"></td>
  </tr>
  <tr>
    <td align="center"><b>Plock</b> · items dealt to the columns in order</td>
    <td align="center"><b>PlockVirtual</b> · an endless list that only mounts what's on screen</td>
  </tr>
</table>

## Installation

```bash
npm install react-plock
```

## Usage

```tsx
import { Plock } from "react-plock";

export function Gallery({ photos }) {
  return (
    <Plock
      items={photos}
      columns={{ base: 1, 640: 2, 1024: 3 }}
      gap={16}
      render={(photo) => <img src={photo.src} alt={photo.alt} style={{ width: "100%" }} />}
    />
  );
}
```

That's all it takes. Items are dealt to the columns in order: the first item goes to the first column, the second to the second, and so on.

### Responsive values

`columns`, `gap`, `columnGap` and `rowGap` each take a plain number, or a map from a minimum viewport width in px to the value from that width up. `base` applies below the smallest width.

```tsx
<Plock
  items={items}
  columns={{ base: 2, 640: 3, 1024: 4, 1440: 6 }}
  gap={{ base: 8, 1024: 16 }}
  render={renderItem}
/>
```

Each map has its own breakpoints, so `columns` and `gap` don't need to match. On the server, and on the first render in the browser, the grid uses the `base` values, so the HTML hydrates without a mismatch. It switches to the current breakpoint right after.

### Balanced layout

With `balanced`, Plock measures each tile and places it in the shortest column, so the columns end at almost the same height. Use it when items have very different heights, such as photos in mixed sizes.

```tsx
<Plock items={photos} columns={3} gap={16} balanced render={renderPhoto} />
```

Tiles are measured with a single `ResizeObserver`, and the layout updates once per batch of changes, such as when a set of images finishes loading.

### Keys

By default each tile is keyed by its index. When items can be added anywhere but the end, or removed, pass `getKey` so React keeps each tile's state with its item.

```tsx
<Plock items={pins} getKey={(pin) => pin.id} columns={4} render={renderPin} />
```

## Virtual grid

For long or endless lists, import `PlockVirtual` from `react-plock/virtual`. It takes the same props as `Plock`, always places each item in the shortest column, and mounts only the tiles near the viewport.

```tsx
import { PlockVirtual } from "react-plock/virtual";

export function Feed({ pins, loadMore }) {
  return (
    <PlockVirtual
      items={pins}
      getKey={(pin) => pin.id}
      columns={{ base: 2, 640: 3, 1024: 5 }}
      gap={{ base: 8, 1024: 16 }}
      estimateHeight={(pin, columnWidth) => (columnWidth * pin.height) / pin.width}
      onEndReached={loadMore}
      render={(pin) => (
        <img src={pin.src} alt={pin.alt} style={{ width: "100%", display: "block" }} />
      )}
    />
  );
}
```

On top of the shared props, it takes:

| Prop             | Type                                       | Default       | Description                                                                                                                                                                               |
| ---------------- | ------------------------------------------ | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `estimateHeight` | `(item: T, columnWidth: number) => number` | `columnWidth` | The tile's height before it's measured. Tiles are measured as they mount, so this is optional, but an exact value, such as one from an image's size, means nothing moves while scrolling. |
| `overscan`       | `number`                                   | `600`         | How far above and below the viewport to render tiles, in px.                                                                                                                              |
| `scrollElement`  | `RefObject<HTMLElement>`                   | the window    | The element that scrolls the grid, when it isn't the window.                                                                                                                              |
| `onEndReached`   | `() => void`                               |               | Called once for each `items` length when the shortest column's end comes within `overscan` of the viewport. Load the next page here.                                                      |

Tiles are positioned absolutely inside the grid, so give the grid no padding. On the server, the grid renders empty and fills in on the client, since which tiles are visible depends on the viewport.

## API

Both components take these props:

| Prop        | Type                                    | Default   | Description                                                  |
| ----------- | --------------------------------------- | --------- | ------------------------------------------------------------ |
| `items`     | `T[]`                                   |           | The items to lay out, in order.                              |
| `render`    | `(item: T, index: number) => ReactNode` |           | Renders one item. `index` is the item's position in `items`. |
| `columns`   | `Responsive<number>`                    |           | Number of columns.                                           |
| `gap`       | `Responsive<number>`                    | `0`       | Space between columns and between rows, in px.               |
| `columnGap` | `Responsive<number>`                    | `gap`     | Space between columns, in px.                                |
| `rowGap`    | `Responsive<number>`                    | `gap`     | Space between items in a column, in px.                      |
| `getKey`    | `(item: T, index: number) => Key`       | the index | A stable key for each item, such as its id.                  |
| `as`        | `ElementType`                           | `"div"`   | The element to render the grid as.                           |
| `ref`       | `Ref<HTMLElement>`                      |           | The grid's element.                                          |

`Plock` also takes `balanced` (`boolean`, default `false`).

Any other prop, such as `id`, `className`, `style` or `aria-label`, goes to the grid's element. Your `style` is merged with the grid's own, which sets `display`, the columns and the gaps.

`Responsive<V>` is exported from both entries:

```ts
import type { Responsive } from "react-plock";

type Responsive<V> = V | ({ base: V } & { [minWidth: number]: V });
```

## Migrating from v3

v4 renames `Masonry` to `Plock` and `VirtualMasonry` to `PlockVirtual`, and moves the `config` options to top-level props. Each list of values with its `media` list becomes one breakpoint map: the first value becomes `base`, and each next value applies from the matching `media` width.

```tsx
// v3
<Masonry
  items={items}
  config={{
    columns: [1, 2, 3],
    gap: [24, 12, 6],
    media: [640, 768, 1024],
    useBalancedLayout: true,
  }}
  render={renderItem}
/>

// v4
<Plock
  items={items}
  columns={{ base: 1, 640: 2, 768: 3 }}
  gap={{ base: 24, 640: 12, 768: 6 }}
  balanced
  render={renderItem}
/>
```

This gives the same grid as v3, where the second value applied from the first `media` width and the last `media` width had no effect.

- `config.useBalancedLayout` is now `balanced`.
- `render` now gets each item's position in `items`. In v3 it got the item's position in its column.
- `style` is now merged with the grid's own styles instead of being replaced.
- Falsy items, such as `0` or `""`, are rendered like any other item.
- The internal hooks and layout helpers are no longer exported.

## Examples

- [Vite](./examples/with-vite) · [live demo](https://react-plock-with-vite.vercel.app/)
- [Next.js with Server Components](./examples/with-nextjs) · [live demo](https://react-plock-with-nextjs.vercel.app/)

## License

[MIT](./LICENSE)
