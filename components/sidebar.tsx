"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { Playfair_Display } from "next/font/google";
import styles from "./sidebar.module.css";

const playfair = Playfair_Display({ subsets: ["latin"] });

const navItems = [
  {
    key: "beranda",
    label: "Beranda",
    href: "/dashboard",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    key: "kalender",
    label: "Kalender",
    href: "/dashboard/kalender",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    key: "program-latihan",
    label: "Program Latihan",
    href: "/dashboard/program-latihan",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="8" y1="6" x2="21" y2="6" />
        <line x1="8" y1="12" x2="21" y2="12" />
        <line x1="8" y1="18" x2="21" y2="18" />
        <polyline points="3 6 4 7 6 5" />
        <polyline points="3 12 4 13 6 11" />
        <polyline points="3 18 4 19 6 17" />
      </svg>
    ),
  },
  {
    key: "profil",
    label: "Profil",
    href: "/dashboard/profil",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = React.useState(false);

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  // Close sidebar on route change (for mobile drawer)
  React.useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Mobile Top Header */}
      <div className={styles.mobileHeader}>
        <button
          onClick={() => setIsOpen(true)}
          className={styles.hamburgerBtn}
          aria-label="Open menu"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div className={styles.mobileLogoRow}>
          <img src="/logon.png" alt="SA Fitness Logo" className={styles.mobileLogoImg} />
        </div>
        <div className="w-8" /> {/* Placeholder to balance flex-between if needed */}
      </div>

      {/* Backdrop for closing mobile sidebar */}
      <div
        className={`${styles.backdrop} ${isOpen ? styles.active : ""}`}
        onClick={() => setIsOpen(false)}
      />

      <aside className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>
        {/* Close Button inside Sidebar (visible only on mobile) */}
        <div className={styles.sidebarMobileCloseRow}>
          <button
            onClick={() => setIsOpen(false)}
            className={styles.closeBtn}
            aria-label="Close menu"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Logo */}
        <div className={styles.logoArea}>
          <div className={styles.logoRow}>
            <img src="/logon.png" alt="SA Fitness Logo" className={styles.logoImg} />
          </div>
          <p className={styles.logoSubtitle}>Progres Latihan</p>
        </div>

        {/* Nav */}
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <button
              key={item.key}
              className={`${styles.navItem} ${isActive(item.href) ? styles.active : ""}`}
              onClick={() => router.push(item.href)}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Logout Action at the bottom of the sidebar */}
        <div className={styles.bottomAction}>
          <div className="mb-2">
            <ThemeToggle showText={true} />
          </div>
          <form action="/auth/signout" method="post" style={{ width: "100%" }}>
            <button type="submit" className={styles.logoutBtnRow} title="Keluar">
              <span className={styles.navIcon}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
              </span>
              Keluar
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}
