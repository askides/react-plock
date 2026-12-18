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

afterEach(() => {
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
});
