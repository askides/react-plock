import type React from "react";
import { useRef, useState } from "react";
import { useIsomorphicLayoutEffect } from "./use-isomorphic-layout-effect";

export type HeightObserver = {
  observe: (node: Element, key: React.Key) => void;
  unobserve: (node: Element) => void;
};

/**
 * Measures tiles with one shared ResizeObserver: when they mount, and whenever their size
 * changes, such as when an image loads. `version` changes once per batch of new heights.
 */
export function useHeightObserver(enabled = true) {
  const heights = useRef(new Map<React.Key, number>()).current;
  const [version, setVersion] = useState(0);

  const [observer] = useState<HeightObserver | null>(() => {
    if (typeof ResizeObserver === "undefined") {
      return null;
    }

    const keys = new Map<Element, React.Key>();

    const resizeObserver = new ResizeObserver((entries) => {
      let changed = false;

      for (const entry of entries) {
        const key = keys.get(entry.target);

        if (key !== undefined) {
          const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;

          if (heights.get(key) !== height) {
            heights.set(key, height);
            changed = true;
          }
        }
      }

      if (changed) {
        setVersion((prev) => {
          return prev + 1;
        });
      }
    });

    return {
      observe: (node, key) => {
        keys.set(node, key);
        resizeObserver.observe(node);
      },
      unobserve: (node) => {
        keys.delete(node);
        resizeObserver.unobserve(node);
      },
    };
  });

  return { heights, version, observer: enabled ? observer : null };
}

/** Registers a tile's node with the observer while it's mounted. */
export function useObservedTile(observer: HeightObserver | null, key: React.Key) {
  const ref = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const node = ref.current;

    if (!node || !observer) {
      return;
    }

    observer.observe(node, key);

    return () => {
      observer.unobserve(node);
    };
  }, [observer, key]);

  return ref;
}
