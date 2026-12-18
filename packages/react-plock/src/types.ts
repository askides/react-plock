import type React from "react";

/**
 * A value that can change with the viewport width: a plain value, or a map from a minimum width
 * in px to the value from that width up. `base` applies below the smallest width.
 *
 * @example
 * columns={3}
 * columns={{ base: 1, 640: 2, 1024: 3 }}
 */
export type Responsive<V> = V | ({ base: V } & { [minWidth: number]: V });

/** Props shared by `Plock` and `PlockVirtual`. */
export type GridProps<T> = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  /** The items to lay out, in order. */
  items: T[];
  /** Renders one item. `index` is the item's position in `items`. */
  render: (item: T, index: number) => React.ReactNode;
  /** A stable key for each item, such as its id. Defaults to the item's index. */
  getKey?: (item: T, index: number) => React.Key;
  /** Number of columns. */
  columns: Responsive<number>;
  /** Space between columns and between rows, in px. Defaults to 0. */
  gap?: Responsive<number>;
  /** Space between columns, in px. Overrides `gap`. */
  columnGap?: Responsive<number>;
  /** Space between items in a column, in px. Overrides `gap`. */
  rowGap?: Responsive<number>;
  /** The element to render the grid as. Defaults to `div`. */
  as?: React.ElementType;
};
