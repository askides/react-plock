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
    <header className="header">
      <div className="bar">
        <span className="name">Plock</span>
        <nav className="nav">
          <a href={gridHref} aria-current={active === "grid" ? "page" : undefined}>
            Masonry
          </a>
          <a href={virtualHref} aria-current={active === "virtual" ? "page" : undefined}>
            Virtual
          </a>
        </nav>
        <a className="repo" href="https://github.com/askides/react-plock">
          GitHub
        </a>
      </div>
      {children ? <div className="controls">{children}</div> : null}
    </header>
  );
}
