"use client";

import * as React from "react";
import { useTheme } from "next-themes";

interface ThemeToggleProps {
  showText?: boolean;
}

export function ThemeToggle({ showText = true }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isDark = resolvedTheme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      style={
        showText
          ? {
              display: "flex",
              alignItems: "center",
              gap: "10px",
              width: "100%",
              padding: "10px 14px",
              borderRadius: "8px",
              border: "none",
              borderLeft: "3px solid transparent",
              background: "transparent",
              color: "var(--sidebar-text)",
              fontSize: "14px",
              fontWeight: 500,
              cursor: "pointer",
              transition: "all 0.2s ease",
              textAlign: "left",
            }
          : {
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "36px",
              height: "36px",
              borderRadius: "8px",
              border: "none",
              background: "transparent",
              color: "var(--logout-color)",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }
      }
      onMouseEnter={e => {
        if (showText) {
          (e.currentTarget as HTMLButtonElement).style.backgroundColor = "var(--sidebar-hover-bg)";
          (e.currentTarget as HTMLButtonElement).style.color = "var(--sidebar-text-active)";
        } else {
          (e.currentTarget as HTMLButtonElement).style.backgroundColor = "var(--logout-hover-bg)";
          (e.currentTarget as HTMLButtonElement).style.color = "var(--foreground)";
        }
      }}
      onMouseLeave={e => {
        if (showText) {
          (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
          (e.currentTarget as HTMLButtonElement).style.color = "var(--sidebar-text)";
        } else {
          (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
          (e.currentTarget as HTMLButtonElement).style.color = "var(--logout-color)";
        }
      }}
      title={isDark ? "Aktifkan Mode Terang" : "Aktifkan Mode Gelap"}
    >
      <div style={{ position: "relative", width: 18, height: 18, flexShrink: 0 }}>
        {/* Sun Icon */}
        <svg
          viewBox="0 0 24 24"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 18,
            height: 18,
            fill: "none",
            stroke: "currentColor",
            strokeWidth: 2,
            strokeLinecap: "round",
            strokeLinejoin: "round",
            transform: isDark ? "rotate(90deg) scale(0)" : "rotate(0deg) scale(1)",
            opacity: isDark ? 0 : 1,
            transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>

        {/* Moon Icon */}
        <svg
          viewBox="0 0 24 24"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 18,
            height: 18,
            fill: "none",
            stroke: "currentColor",
            strokeWidth: 2,
            strokeLinecap: "round",
            strokeLinejoin: "round",
            transform: isDark ? "rotate(0deg) scale(1)" : "rotate(-90deg) scale(0)",
            opacity: isDark ? 1 : 0,
            transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
          }}
        >
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </div>
      {showText && (isDark ? "Mode Terang" : "Mode Gelap")}
    </button>
  );
}
