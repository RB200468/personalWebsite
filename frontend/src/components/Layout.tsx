import { useRef } from "react";
import type { MouseEvent } from "react";
import { NavLink, Outlet } from "react-router";
import Footer from "./Footer";
import styles from "./Layout.module.css";

export default function Layout() {
  const mainRef = useRef<HTMLElement>(null);

  // A hash link alone does not reliably move keyboard focus, so focus main directly.
  function skipToContent(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    mainRef.current?.focus();
  }

  return (
    <div className={styles.page}>
      <a href="#main-content" className={styles.skipLink} onClick={skipToContent}>
        Skip to content
      </a>
      <header>
        <nav aria-label="Main">
          <ul className={styles.navList}>
            <li>
              <NavLink to="/" end>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/about">About</NavLink>
            </li>
            <li>
              <NavLink to="/blog">Blog</NavLink>
            </li>
          </ul>
        </nav>
      </header>
      <main id="main-content" ref={mainRef} tabIndex={-1} className={styles.main}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
