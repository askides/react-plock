import { act, createRef } from "react";
import { createRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Plock } from "../plock";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function mount(element: React.ReactElement) {
  const container = document.createElement("div");
  const root = createRoot(container);

  act(() => {
    root.render(element);
  });

  return { container, root };
}

function mockViewport(width: number) {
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

function renderText(item: string | number) {
  return String(item);
}

afterEach(() => {
  MockResizeObserver.instances = [];
  vi.unstubAllGlobals();
});

describe("Plock", () => {
  it("renders on the server with the base values", () => {
    const html = renderToString(
      <Plock
        items={[1, 2, 3, 4]}
        columns={{ base: 2, 1024: 4 }}
        render={(item) => {
          return <span>{`item ${item}`}</span>;
        }}
      />,
    );

    expect(html).toContain("repeat(2, minmax(0, 1fr))");
    expect(html).toContain("item 4");
  });

  it("deals items into columns in turn, keeping falsy items", () => {
    const { container } = mount(<Plock items={[0, "", 1, 2]} columns={2} render={renderText} />);

    expect(columnsText(container)).toEqual([
      ["0", "1"],
      ["", "2"],
    ]);
  });

  it("passes each item's index in the list to render", () => {
    const { container } = mount(
      <Plock
        items={["a", "b", "c", "d"]}
        columns={2}
        render={(item, index) => {
          return `${item}${index}`;
        }}
      />,
    );

    expect(columnsText(container)).toEqual([
      ["a0", "c2"],
      ["b1", "d3"],
    ]);
  });

  it("picks the values for the current viewport", () => {
    mockViewport(800);

    const { container } = mount(
      <Plock
        items={[1, 2, 3]}
        columns={{ base: 1, 640: 2, 1024: 3 }}
        gap={{ base: 8, 768: 24 }}
        render={renderText}
      />,
    );

    const grid = container.firstElementChild as HTMLElement;

    expect(grid.style.gridTemplateColumns).toMatch(/^repeat\(2,/);
    expect(grid.style.columnGap).toBe("24px");
  });

  it("merges className and style, and forwards the ref", () => {
    const ref = createRef<HTMLElement>();

    const { container } = mount(
      <Plock
        ref={ref}
        as="section"
        className="grid"
        style={{ margin: 4 }}
        items={[1]}
        columns={1}
        render={renderText}
      />,
    );

    const grid = container.firstElementChild as HTMLElement;

    expect(ref.current).toBe(grid);
    expect(grid.tagName).toBe("SECTION");
    expect(grid.className).toBe("grid");
    expect(grid.style.margin).toBe("4px");
    expect(grid.style.display).toBe("grid");
  });

  it("balances columns by measured height in one update", () => {
    vi.stubGlobal("ResizeObserver", MockResizeObserver);

    let renders = 0;
    const items = ["a:300", "b:100", "c:100", "d:100", "e:100"];

    const { container } = mount(
      <Plock
        items={items}
        getKey={(item) => {
          return item;
        }}
        columns={2}
        balanced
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

  it("doesn't measure tiles when balanced is off", () => {
    vi.stubGlobal("ResizeObserver", MockResizeObserver);

    mount(<Plock items={["a:300", "b:100"]} columns={2} render={renderText} />);

    expect(MockResizeObserver.instances[0]?.targets.size ?? 0).toBe(0);
  });
});
