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
      <div className="header-top">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="brand-name">Plock</span>
          <span className="brand-tag">The 1kB masonry grid for React</span>
        </div>
        <nav className="tabs">
          <a className={active === "grid" ? "tab active" : "tab"} href={gridHref}>
            Masonry
          </a>
          <a className={active === "virtual" ? "tab active" : "tab"} href={virtualHref}>
            Virtual
          </a>
          <a className="tab" href="https://github.com/askides/react-plock">
            GitHub
          </a>
        </nav>
      </div>
      {children ? <div className="controls">{children}</div> : null}
    </header>
  );
}
