import type { ReactNode } from "react";
import { Link } from "@remix-run/react";

import "../styles/layout.css";

interface LayoutProps {
  cartCount: number;
  children: ReactNode;
}

function SearchIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M20 20L16.7 16.7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
      <path d="M4 20C4.8 16.9 7.8 15 12 15C16.2 15 19.2 16.9 20 20" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 4H5L7.1 14.1C7.2 14.7 7.7 15.1 8.3 15.1H17.8C18.4 15.1 18.9 14.7 19 14.1L21 7H6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.1" cy="19.1" r="1.4" fill="currentColor" />
      <circle cx="17.1" cy="19.1" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function Layout({ cartCount, children }: LayoutProps) {
  return (
    <div className="layout">
      <header className="header">
        <div className="header-container">
          <div className="header-content">
            <Link to="/" className="logo">
              <h1>The Online Store</h1>
            </Link>

            <nav className="nav">
              <Link to="/" className="nav-link">
                Home
              </Link>
              <Link to="/" className="nav-link">
                Shop
              </Link>
              <Link to="/" className="nav-link">
                Deals
              </Link>
              <Link to="/" className="nav-link">
                Contact
              </Link>
              <Link to="/" className="nav-link">
                Account
              </Link>
            </nav>

            <div className="header-icons">
              <button type="button" className="icon-button" aria-label="Search">
                <SearchIcon />
              </button>
              <button type="button" className="icon-button" aria-label="Account">
                <UserIcon />
              </button>
              <Link to="/cart" className="icon-button" aria-label="Shopping cart">
                <CartIcon />
                {cartCount > 0 ? <span className="cart-badge">{cartCount}</span> : null}
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main>{children}</main>
    </div>
  );
}
