import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import compassLogo from "../assets/compass_logo.jpg";
import { clearDatabase } from "../store/db";
import { applyTheme, readTheme } from "../theme";
import { DEMO_USERS, type DemoUserId } from "../user";
import { useDemoUser } from "../userContext";

const MENU_ITEMS = [
  {
    id: "clear",
    label: "Clear saved data",
    onSelect: async () => {
      if (!window.confirm("Clear saved data and start fresh?")) return;
      await clearDatabase();
      window.location.assign("/");
    },
  },
];

function PlaneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 13.2 21 4.5l-7.2 15.2-2.4-5.2L3 13.2z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M6.2 18.5c.8-2.6 2.9-4 5.8-4s5 1.4 5.8 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function CatalogIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 5.5h8.5L18 8v10.5H7z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M15.2 5.8V8.2H18" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function SavedIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 4.5h11v15l-5.5-3-5.5 3z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 8.5h8l-.6 10H8.6L8 8.5zM7 6.5h10M10 6.5V5h4v1.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15.5 3.2a8.2 8.2 0 1 0 5.3 12.6A7 7 0 0 1 15.5 3.2z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 3.4v2.1M12 18.5v2.1M3.4 12h2.1M18.5 12h2.1M6.2 6.2l1.5 1.5M16.3 16.3l1.5 1.5M17.8 6.2l-1.5 1.5M7.7 16.3l-1.5 1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg className="header-menu-check" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 12.2 10 16.2 18 8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AppHeader() {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(() => readTheme() === "dark");
  const { user, setUserId } = useDemoUser();
  const navigate = useNavigate();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <header className="usa-header usa-header--basic site-header">
      <div className="usa-nav-container">
        <div className="usa-navbar" style={{ display: "flex", width: "100%", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
          <div className="usa-logo" id="logo">
            <em className="usa-logo__text">
              <Link to="/" title="Capacity Optimization, Mobility Planning & Allocation Support System">
                <img
                  className="site-logo-img"
                  src={compassLogo}
                  alt="COMPASS, Capacity Optimization, Mobility Planning & Allocation Support System"
                />
              </Link>
            </em>
          </div>
          <div className="header-menu" ref={menuRef}>
            <button
              type="button"
              className={`header-account-button${open ? " is-open" : ""}`}
              aria-expanded={open}
              aria-haspopup="menu"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="header-avatar" aria-hidden="true">
                {user.initials}
              </span>
              <span className="header-account-name">
                {user.name}
                <span>{user.role}</span>
              </span>
              <span className="header-menu-caret" aria-hidden="true" />
            </button>
            {open ? (
              <div className="header-menu-list" role="menu">
                <div className="header-menu-identity">
                  <span className="header-avatar" aria-hidden="true">
                    {user.initials}
                  </span>
                  <span className="header-account-name">
                    {user.name}
                    <span>{user.role}</span>
                  </span>
                </div>
                <p className="header-menu-label">Navigation</p>
                <NavLink role="menuitem" to={user.homePath} end onClick={() => setOpen(false)}>
                  <PlaneIcon />
                  {user.homeLabel}
                  <CheckIcon />
                </NavLink>
                <p className="header-menu-label">Account</p>
                <NavLink role="menuitem" to="/profile" onClick={() => setOpen(false)}>
                  <PersonIcon />
                  My profile
                </NavLink>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const next = dark ? "light" : "dark";
                    applyTheme(next);
                    setDark(next === "dark");
                  }}
                >
                  {dark ? <SunIcon /> : <MoonIcon />}
                  {dark ? "Light mode" : "Dark mode"}
                </button>
                <p className="header-menu-label">Demo tools</p>
                {(Object.keys(DEMO_USERS) as DemoUserId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    role="menuitem"
                    className={user.id === id ? "is-selected" : undefined}
                    onClick={() => {
                      setUserId(id);
                      if (id === "avery") navigate("/shipments");
                    }}
                  >
                    <PersonIcon />
                    {DEMO_USERS[id].name}
                    <CheckIcon />
                  </button>
                ))}
                <NavLink role="menuitem" to="/form-catalog" onClick={() => setOpen(false)}>
                  <CatalogIcon />
                  Form catalog
                </NavLink>
                <NavLink role="menuitem" to="/saved-data" onClick={() => setOpen(false)}>
                  <SavedIcon />
                  Saved data
                </NavLink>
                {MENU_ITEMS.map((item) => (
                  <button key={item.id} type="button" role="menuitem" className="header-menu-danger" onClick={() => void item.onSelect()}>
                    <TrashIcon />
                    {item.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
