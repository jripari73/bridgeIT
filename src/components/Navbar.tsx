import { Bookmark, Code2, Globe2, LogOut, Menu, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import bridgeItLogo from "../../images/bridgeitlogo-light.png";

export type OAuthProvider = "github" | "google";

interface NavbarProps {
  isPreview: boolean;
}

interface HeaderBarProps {
  isPreview: boolean;
  userEmail: string | null;
  onSignIn: (provider: OAuthProvider) => void;
  onSignOut: () => void;
}

function SidebarLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Main navigation" className="sidebar-nav">
      <NavLink
        end
        onClick={onNavigate}
        to="/"
        className={({ isActive }) =>
          isActive ? "side-link active" : "side-link"
        }
      >
        <Search aria-hidden="true" size={18} />
        <span>Find jobs</span>
      </NavLink>
      <NavLink
        onClick={onNavigate}
        to="/tracker"
        className={({ isActive }) =>
          isActive ? "side-link active" : "side-link"
        }
      >
        <Bookmark aria-hidden="true" size={18} />
        <span>Tracked jobs</span>
      </NavLink>
    </nav>
  );
}

export function Navbar({ isPreview }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const returnFocusTo = menuButtonRef.current;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        document.querySelectorAll<HTMLElement>(
          "#mobile-navigation-sheet a[href], #mobile-navigation-sheet button:not([disabled])",
        ),
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);
    closeButtonRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
      returnFocusTo?.focus();
    };
  }, [mobileOpen]);

  return (
    <>
      <aside aria-label="Workspace sidebar" className="sidebar">
        <NavLink
          aria-label="BridgeIT home"
          className="brand sidebar-brand"
          to="/"
        >
          <img alt="" className="brand-image" src={bridgeItLogo} />
        </NavLink>
        <span className="sidebar-section-label">WORKSPACE</span>
        <SidebarLinks />
        <div className="sidebar-bottom">
          <span
            className={
              isPreview ? "sidebar-status preview-status" : "sidebar-status"
            }
          >
            <span aria-hidden="true" />
            {isPreview ? "Preview workspace" : "Live job data"}
          </span>
          <p>
            Less noise.
            <br />
            Better work.
          </p>
        </div>
        <button
          aria-controls="mobile-navigation-sheet"
          aria-expanded={mobileOpen}
          aria-label={
            mobileOpen ? "Close navigation menu" : "Open navigation menu"
          }
          className="mobile-menu-toggle"
          onClick={() => setMobileOpen((open) => !open)}
          ref={menuButtonRef}
          type="button"
        >
          <Menu aria-hidden="true" size={18} />
        </button>
      </aside>

      {mobileOpen && (
        <div
          className="mobile-sheet-backdrop"
          onClick={() => setMobileOpen(false)}
          role="presentation"
        >
          <section
            aria-labelledby="mobile-sheet-title"
            aria-modal="true"
            className="mobile-navigation-sheet"
            id="mobile-navigation-sheet"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <div className="mobile-sheet-header">
              <span className="visually-hidden" id="mobile-sheet-title">
                Navigation menu
              </span>
              <NavLink
                aria-label="BridgeIT home"
                className="brand mobile-sheet-brand"
                onClick={() => setMobileOpen(false)}
                to="/"
              >
                <img alt="" className="brand-image" src={bridgeItLogo} />
              </NavLink>
              <button
                aria-label="Close navigation menu"
                className="mobile-sheet-close"
                onClick={() => setMobileOpen(false)}
                ref={closeButtonRef}
                type="button"
              >
                <X aria-hidden="true" size={19} />
              </button>
            </div>
            <span className="sidebar-section-label">WORKSPACE</span>
            <SidebarLinks onNavigate={() => setMobileOpen(false)} />
            <div className="sidebar-bottom mobile-sheet-bottom">
              <span
                className={
                  isPreview ? "sidebar-status preview-status" : "sidebar-status"
                }
              >
                <span aria-hidden="true" />
                {isPreview ? "Preview workspace" : "Live job data"}
              </span>
              <p>
                Less noise.
                <br />
                Better work.
              </p>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

export function HeaderBar({
  isPreview,
  userEmail,
  onSignIn,
  onSignOut,
}: HeaderBarProps) {
  const location = useLocation();
  const pageTitle =
    location.pathname === "/tracker" ? "Application tracker" : "Find jobs";

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="page-context">
          <span className="page-eyebrow">YOUR WORKSPACE</span>
          <span className="page-title">{pageTitle}</span>
        </div>
        <div className="nav-actions">
          {isPreview && <span className="preview-pill">Preview</span>}
          {userEmail ? (
            <button
              className="account-button"
              onClick={onSignOut}
              type="button"
            >
              <span className="avatar">
                {userEmail.slice(0, 1).toUpperCase()}
              </span>
              <span className="account-email">{userEmail}</span>
              <LogOut aria-hidden="true" size={15} />
            </button>
          ) : isPreview ? (
            <button
              className="button button-dark button-small"
              disabled
              title="Connect Supabase to enable sign in"
              type="button"
            >
              <Code2 size={16} />
              Sign in
            </button>
          ) : (
            <details className="auth-menu">
              <summary className="button button-dark button-small">
                <Code2 size={16} />
                Sign in
              </summary>
              <div className="auth-menu-options">
                <button onClick={() => onSignIn("github")} type="button">
                  <Code2 size={15} /> Continue with GitHub
                </button>
                <button onClick={() => onSignIn("google")} type="button">
                  <Globe2 size={15} /> Continue with Google
                </button>
              </div>
            </details>
          )}
        </div>
      </div>
    </header>
  );
}
