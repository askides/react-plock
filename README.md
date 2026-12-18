![Plock Logo](./assets/cover.png)

React Plock is a tree-shakeable **ultra small** npm package (**less than 1kB gzipped**) that allows you to create amazing masonry layouts with an amazing developer experience. With React Plock, you can easily create responsive and customizable layouts that adapt to different screen sizes and devices.

### Features

- **Masonry Layout**: Create beautiful masonry layouts with ease.
- **Balanced Layout**: Create a more visually harmonious masonry grid by considering the height of each item.
- **Virtual Grid**: Render lists of any length, Pinterest style, from `react-plock/virtual`.
- **Responsive**: Automatically adapts to different screen sizes and devices.
- **Customizable**: Customize the layout to match your needs.
- **TypeScript Ready**: Get the strength of type-safe languages.
- **Amazing DX**: Easy to use and well-documented.

### Examples

- Using Next.js 14 (Server Components) [See Working Demo](https://react-plock-with-nextjs.vercel.app/)
- Using ViteJS [See Working Demo](https://react-plock-with-vite.vercel.app/)

### Installation

```bash
npm install react-plock
```

### Usage

Using Plock with the new v3 APIs it's a piece of cake. Here's an example of how can you create a masonry grid. You can even see a demo of this example by clicking [here](https://react-plock-with-vite.vercel.app/).

```tsx
import { Masonry } from "react-plock";

const ImagesMasonry = () => {
  const items = [...imageUrls];

  return (
    <Masonry
      items={items}
      config={{
        columns: [1, 2, 3],
        gap: [24, 12, 6],
        media: [640, 768, 1024],
      }}
      render={(item, idx) => <img key={idx} src={item} style={{ width: "100%", height: "auto" }} />}
    />
  );
};
```

### Balanced Layout

React Plock offers a balanced layout option that creates a more visually harmonious masonry grid by considering the height of each item. When enabled with `useBalancedLayout: true`, the layout algorithm distributes items across columns while attempting to minimize height differences between columns.

This is particularly useful for content with varying heights, such as images or cards, where a traditional masonry layout might create uneven columns.

Unlike the default layout which distributes items sequentially, the balanced layout dynamically measures and adjusts item placement to create a more aesthetically pleasing result.

```tsx
<Masonry
  items={items}
  config={{
    columns: [2, 3, 4],
    gap: [16, 16, 16],
    media: [640, 768, 1024],
    useBalancedLayout: true, // Enable balanced layout
  }}
  render={(item) => <img src={item.url} alt={item.alt} style={{ width: "100%" }} />}
/>
```

### Virtual Grid

For long or endless lists, import `VirtualMasonry` from `react-plock/virtual`. It takes the same `items`, `render` and `config` as `Masonry`, places each item in the shortest column, and mounts only the tiles near the viewport, so 100,000 items cost about as much as 50. Apps that only use `Masonry` don't ship any of it.

```tsx
import { VirtualMasonry } from "react-plock/virtual";

const Gallery = ({ pins, loadMore }) => {
  return (
    <VirtualMasonry
      items={pins}
      getKey={(pin) => pin.id}
      estimateHeight={(pin, columnWidth) => (columnWidth * pin.height) / pin.width}
      onEndReached={loadMore}
      config={{
        columns: [2, 3, 5],
        gap: [8, 12, 16],
        media: [640, 1024, 1280],
      }}
      render={(pin) => (
        <img src={pin.src} alt={pin.alt} style={{ width: "100%", display: "block" }} />
      )}
    />
  );
};
```

On top of the `Masonry` props, it takes:

- `getKey(item, idx)`: a stable key for each item, such as its id. Defaults to the index. Use it when items can be added anywhere but the end.
- `estimateHeight(item, columnWidth)`: the tile's height before it is measured. Tiles are measured as they mount, so this is optional, but an exact value, such as one from an image's width and height, means nothing moves while scrolling. Defaults to `columnWidth`.
- `overscan`: how far above and below the viewport to render tiles, in px. Defaults to 600.
- `scrollElement`: a ref to the element that scrolls the grid, when it isn't the window.
- `onEndReached()`: called once for each `items` length when the shortest column's end comes within `overscan` of the viewport. Load the next page here.

Tiles are positioned absolutely inside the grid, so give the grid no padding. On the server, the grid renders empty and fills in on the client, since the tiles that are visible depend on the viewport.

### API Reference

Here's the TypeScript definition for the Masonry Component, below you can find a more detailed explanation.

```ts
export type MasonryProps<T> = React.ComponentPropsWithoutRef<"div"> & {
  items: T[];
  render: (item: T, idx: number) => React.ReactNode;
  config: {
    columns: number | number[];
    gap?: number | number[];
    columnGap?: number | number[];
    rowGap?: number | number[];
    media?: number[];
    useBalancedLayout?: boolean;
  };
  as?: React.ElementType;
};
```

#### Items

This prop accepts a generic array of elements, each one will be passed to the **render** property.

#### Render

The masonry render prop. Here's where you define the styles of every tile of the grid, the function takes the current looping item and the relative index.

#### Config

A configuration object that is used to define the number of columns, media queries and gaps between items.

Use `gap` to set the same spacing between columns and rows. To set them separately, use `columnGap` (horizontal space between columns) and `rowGap` (vertical space between items in a column). Each one accepts a number or an array of breakpoint values, just like `gap`, and falls back to `gap` when it is not set.

```tsx
<Masonry
  {...otherProps}
  config={{
    columns: 2,
    columnGap: 24,
    rowGap: 16,
  }}
/>
```

When you use `media`, the server render and the first client render use the first value of each list, so the grid is in the server HTML and hydrates without a mismatch. It switches to the current breakpoint right after hydration.

#### Other Props

As you can see, by using `React.ComponentPropsWithoutRef<"div">` you can simply pass every available property to the div, some examples are **id** and **className**. The only one property that will be overwritten will be the `style` because is used internally for the masonry generation.

### Important Note

Please, note that in case you are passing an array to the columns attribute of the config property, the number of elements **MUST** be equal to the number of media AND gap (or `columnGap` / `rowGap`) breakpoints provided!

```tsx
// Correct: This will be responsive with 3 breakpoints.
<Masonry
  {...otherProps}
  config={{
    columns: [1, 2, 3],
    gap: [12, 16, 20],
    media: [640, 768, 1024],
  }}
/>

// Correct: This will be responsive with 2 breakpoints.
<Masonry
  {...otherProps}
  config={{
    columns: [1, 2],
    gap: [2, 4],
    media: [640, 1024],
  }}
/>

// Correct: This will be fixed with 4 columns in every screen size.
<Masonry
  {...otherProps}
  config={{
    columns: 4,
    gap: 8
  }}
/>

// NOT Correct: This will cause trouble in rendering.
<Masonry
  {...otherProps}
  config={{
    columns: [4],
    media: [640, 768],
  }}
/>
```
