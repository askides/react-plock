import { useMemo, useState } from "react";
import { useIsomorphicLayoutEffect } from "../../hooks/use-isomorphic-layout-effect";
import { useLatest } from "../../hooks/use-latest";
import { findVisibleItems, type VirtualLayout } from "../layout";

type Range = { start: number; end: number };

function sameItems(a: number[], b: number[]) {
  return (
    a.length === b.length &&
    a.every((value, idx) => {
      return value === b[idx];
    })
  );
}

/**
 * The indexes of the items within `overscan` px of the viewport. Reads the scroll position once
 * per frame, and re-renders only when the set of visible items changes.
 */
export function useVisibleItems({
  containerRef,
  scrollElement,
  layout,
  overscan,
}: {
  containerRef: React.RefObject<HTMLElement | null>;
  scrollElement?: React.RefObject<HTMLElement | null>;
  layout: VirtualLayout;
  overscan: number;
}) {
  const [range, setRange] = useState<Range>({ start: 0, end: 0 });

  const visible = useMemo(() => {
    return findVisibleItems(layout, range.start, range.end);
  }, [layout, range]);

  const layoutRef = useLatest(layout);
  const visibleRef = useLatest(visible);

  useIsomorphicLayoutEffect(() => {
    const node = containerRef.current;
    const scroller = scrollElement?.current;

    if (!node) {
      return;
    }

    let frame = 0;

    const read = (force: boolean) => {
      frame = 0;

      const top = node.getBoundingClientRect().top;
      const viewTop = scroller ? scroller.getBoundingClientRect().top - top : -top;
      const viewHeight = scroller ? scroller.clientHeight : window.innerHeight;
      const next = { start: viewTop - overscan, end: viewTop + viewHeight + overscan };

      if (
        force ||
        !sameItems(findVisibleItems(layoutRef.current, next.start, next.end), visibleRef.current)
      ) {
        setRange(next);
      }
    };

    const schedule = () => {
      frame ||= requestAnimationFrame(() => {
        read(false);
      });
    };

    const target: HTMLElement | Window = scroller ?? window;

    // The layout changed, or this is the first read: the stored range may be stale.
    read(true);
    target.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [containerRef, scrollElement, overscan, layout, layoutRef, visibleRef]);

  return { visible, range };
}
