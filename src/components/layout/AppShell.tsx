import { PropsWithChildren } from "react";
import { NavLink } from "react-router-dom";
import logo from "../../assets/archangel-logo.png";

const links = [
  { to: "/", label: "Overview" },
  { to: "/scan", label: "Live Scan" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/recommendations", label: "Recommendations" }
];

export function AppShell({ children }: PropsWithChildren) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="brand-lockup">
          <div className="brand-mark">
            <img src={logo} alt="ArchAngel logo" className="brand-logo" />
          </div>
          <div>
            <p className="eyebrow">Pressure Intelligence Platform</p>
            <h1>ArchAngel</h1>
          </div>
        </div>
        <div className="header-status">
          <span className="header-status-dot" />
          Live system
        </div>
        <nav className="nav-links" aria-label="Primary">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                isActive ? "nav-link nav-link-active" : "nav-link"
              }
            >
              <span>{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </header>
      <main className="site-main">{children}</main>
    </div>
  );
}
