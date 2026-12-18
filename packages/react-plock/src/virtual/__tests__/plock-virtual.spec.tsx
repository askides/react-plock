import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PlockVirtual } from "../plock-virtual";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const items = Array.from({ length: 10_000 }, (_, idx) => {
  return { id: `item-${idx}`, height: 100 };
});

function mount(element: React.ReactElement) {
  const container = document.createElement("div");

  document.body.appendChild(container);

  const root = createRoot(container);

  act(() => {
    root.render(element);
  });

  return { container, root };
}

function tiles(container: HTMLElement) {
  return [...container.firstElementChild!.children] as HTMLElement[];
}

beforeEach(() => {
  // jsdom has no layout: give every element a width and make frames run at once.
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1000);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);

    return 1;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("PlockVirtual", () => {
  it("renders only the tiles near the viewport", () => {
    const { container } = mount(
      <PlockVirtual
        items={items}
        getKey={(item) => {
          return item.id;
        }}
        estimateHeight={(item) => {
          return item.height;
        }}
        overscan={0}
        columns={4}
        render={(item, index) => {
          return `${item.id}:${index}`;
        }}
      />,
    );

    const grid = container.firstElementChild as HTMLElement;

    // 10,000 items of 100 px in 4 columns: 2,500 rows.
    expect(grid.style.height).toBe("250000px");
    // jsdom's window is 768 px tall: 8 rows of 4 tiles.
    expect(tiles(container)).toHaveLength(32);
    expect(tiles(container)[5].textContent).toBe("item-5:5");
    expect(tiles(container)[1].style.transform).toMatch(/^translate\(250px/);
  });

  it("renders the tiles for the new range on scroll", () => {
    const { container } = mount(
      <PlockVirtual
        items={items}
        estimateHeight={(item) => {
          return item.height;
        }}
        overscan={0}
        columns={4}
        render={(item) => {
          return item.id;
        }}
      />,
    );

    const grid = container.firstElementChild as HTMLElement;

    vi.spyOn(grid, "getBoundingClientRect").mockReturnValue({ top: -50_000 } as DOMRect);

    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });

    expect(tiles(container)[0].textContent).toBe("item-2000");
    expect(tiles(container)).toHaveLength(32);
  });

  it("calls onEndReached once when the end comes into view", () => {
    const onEndReached = vi.fn();

    mount(
      <PlockVirtual
        items={items.slice(0, 8)}
        estimateHeight={(item) => {
          return item.height;
        }}
        onEndReached={onEndReached}
        columns={4}
        render={(item) => {
          return item.id;
        }}
      />,
    );

    expect(onEndReached).toHaveBeenCalledTimes(1);
  });

  it("renders an empty container on the server", () => {
    const html = renderToString(
      <PlockVirtual
        items={items}
        columns={4}
        render={(item) => {
          return item.id;
        }}
      />,
    );

    expect(html).not.toContain("item-0");
  });
});
