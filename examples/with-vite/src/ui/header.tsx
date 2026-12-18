import type { ReactNode } from "react";

export function Header({
  active,
  gridHref,
  virtualHref,
  children,
}: {
  active: "grid" | "virtual";
  gridHref: string;
  virtualHref: string;
  children?: ReactNode;
}) {
  return (
    <>
      <header className="header">
        <a className="brand" href={gridHref}>
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          Plock
        </a>
        <nav className="nav">
          <a href={gridHref} aria-current={active === "grid" ? "page" : undefined}>
            Masonry
          </a>
          <a href={virtualHref} aria-current={active === "virtual" ? "page" : undefined}>
            Virtual
          </a>
        </nav>
        <a className="nav-link repo" href="https://github.com/askides/react-plock">
          GitHub
        </a>
      </header>
      {children ? <div className="toolbar">{children}</div> : null}
    </>
  );
}
