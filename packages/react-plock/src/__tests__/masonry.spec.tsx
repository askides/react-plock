import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Masonry } from "../masonry";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount(element: React.ReactElement) {
  const container = document.createElement("div");
  const root = createRoot(container);

  act(() => {
    root.render(element);
  });

  return { container, root };
}

function mockMatchMedia(width: number) {
  vi.stubGlobal("matchMedia", (query: string) => {
    const minWidth = Number(/min-width: (\d+)px/.exec(query)?.[1] ?? 0);

    return {
      matches: width >= minWidth,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    };
  });
}

class MockResizeObserver {
  static instances: MockResizeObserver[] = [];
  targets = new Set<Element>();

  constructor(private callback: ResizeObserverCallback) {
    MockResizeObserver.instances.push(this);
  }

  observe(target: Element) {
    this.targets.add(target);
  }

  unobserve(target: Element) {
    this.targets.delete(target);
  }

  disconnect() {
    this.targets.clear();
  }

  /** Reports every observed tile with the height its text says, like "a:100". */
  resizeAll() {
    const entries = [...this.targets].map((target) => {
      const height = Number(target.textContent?.split(":")[1]);

      return { target, contentRect: { height } } as unknown as ResizeObserverEntry;
    });

    this.callback(entries, this as unknown as ResizeObserver);
  }
}

function columnsText(container: HTMLElement) {
  return [...container.firstElementChild!.children].map((column) => {
    return [...column.children].map((tile) => {
      return tile.textContent;
    });
  });
}

afterEach(() => {
  MockResizeObserver.instances = [];
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("Masonry", () => {
  it("renders the grid on the server with the first breakpoint", () => {
    const html = renderToString(
      <Masonry
        items={[1, 2, 3, 4]}
        config={{ columns: [2, 4], media: [640, 1024] }}
        render={(item) => {
          return <span>{`item ${item}`}</span>;
        }}
      />,
    );

    expect(html).toContain("repeat(2, minmax(0, 1fr))");
    expect(html).toContain("item 1");
    expect(html).toContain("item 4");
  });

  it("renders the tiles on the first client render", () => {
    const { container } = mount(
      <Masonry
        items={["a", "b", "c"]}
        config={{ columns: 3 }}
        render={(item) => {
          return item;
        }}
      />,
    );

    expect(container.textContent).toBe("abc");
  });

  it("picks the columns for the current breakpoint", () => {
    mockMatchMedia(800);

    const { container } = mount(
      <Masonry
        items={[1, 2, 3, 4]}
        config={{ columns: [1, 2, 3], media: [640, 768, 1024] }}
        render={(item) => {
          return item;
        }}
      />,
    );

    const grid = container.firstElementChild as HTMLElement;

    expect(grid.style.gridTemplateColumns).toMatch(/^repeat\(3,/);
  });

  it("balances columns by measured height in one update", () => {
    vi.stubGlobal("ResizeObserver", MockResizeObserver);

    let renders = 0;
    const items = ["a:300", "b:100", "c:100", "d:100", "e:100"];

    const { container } = mount(
      <Masonry
        items={items}
        config={{ columns: 2, useBalancedLayout: true }}
        render={(item) => {
          renders++;

          return item;
        }}
      />,
    );

    expect(columnsText(container)).toEqual([
      ["a:300", "c:100", "e:100"],
      ["b:100", "d:100"],
    ]);

    renders = 0;

    act(() => {
      MockResizeObserver.instances[0].resizeAll();
    });

    expect(columnsText(container)).toEqual([
      ["a:300", "e:100"],
      ["b:100", "c:100", "d:100"],
    ]);
    expect(renders).toBe(items.length);
  });

  it("keeps the default layout when the balanced layout is off", () => {
    vi.stubGlobal("ResizeObserver", MockResizeObserver);

    const { container } = mount(
      <Masonry
        items={["a:300", "b:100", "c:100"]}
        config={{ columns: 2 }}
        render={(item) => {
          return item;
        }}
      />,
    );

    expect(MockResizeObserver.instances[0]?.targets.size ?? 0).toBe(0);
    expect(columnsText(container)).toEqual([["a:300", "c:100"], ["b:100"]]);
  });
});
