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
      className="group w-full flex items-center justify-between p-3 rounded-xl transition-all duration-200 hover:bg-slate-50 dark:hover:bg-[#0A192F]"
      title={isDark ? "Aktifkan Mode Terang" : "Aktifkan Mode Gelap"}
    >
      {showText ? (
        <>
          <div className="flex items-center gap-3">
            <div className="relative w-[18px] h-[18px] text-slate-500 dark:text-[#88A4C4] group-hover:text-slate-800 dark:group-hover:text-[#C1E8FF] transition-colors flex shrink-0 items-center justify-center">
              {/* Sun (Mode Terang) */}
              <svg 
                viewBox="0 0 24 24" 
                width="18" 
                height="18" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="absolute transition-all duration-500 ease-in-out"
                style={{
                  opacity: isDark ? 1 : 0,
                  transform: isDark ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0.5)'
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
              {/* Moon (Mode Gelap) */}
              <svg 
                viewBox="0 0 24 24" 
                width="18" 
                height="18" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                className="absolute transition-all duration-500 ease-in-out"
                style={{
                  opacity: isDark ? 0 : 1,
                  transform: isDark ? 'rotate(90deg) scale(0.5)' : 'rotate(0deg) scale(1)'
                }}
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            </div>
            <span className="text-sm font-medium text-slate-600 dark:text-[#88A4C4] group-hover:text-slate-800 dark:group-hover:text-[#C1E8FF] transition-colors">
              {isDark ? "Mode Terang" : "Mode Gelap"}
            </span>
          </div>
          
          {/* Toggle Switch */}
          <div className="relative w-14 h-7 rounded-full transition-colors duration-500 ease-in-out" style={{ backgroundColor: isDark ? '#91B5E5' : '#cbd5e1' }}>
            <div 
              className="absolute top-[3px] w-5 h-5 rounded-full bg-white shadow flex items-center justify-center transition-all duration-500 ease-in-out"
              style={{ left: isDark ? '33px' : '3px' }}
            >
              <div className="relative w-3 h-3 flex items-center justify-center">
                <svg 
                  viewBox="0 0 24 24" 
                  width="12" 
                  height="12" 
                  fill="none" 
                  stroke="#91B5E5" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                  className="absolute transition-all duration-500 ease-in-out"
                  style={{ 
                    opacity: isDark ? 1 : 0, 
                    transform: isDark ? 'rotate(0deg) scale(1)' : 'rotate(-90deg) scale(0.5)' 
                  }}
                >
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
                <svg 
                  viewBox="0 0 24 24" 
                  width="12" 
                  height="12" 
                  fill="none" 
                  stroke="#64748b" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                  className="absolute transition-all duration-500 ease-in-out"
                  style={{ 
                    opacity: isDark ? 0 : 1, 
                    transform: isDark ? 'rotate(90deg) scale(0.5)' : 'rotate(0deg) scale(1)' 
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
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 dark:text-[#88A4C4] hover:bg-slate-100 dark:hover:bg-[#112240] transition-colors">
          {isDark ? (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
          ) : (
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </div>
      )}
    </button>
  );
}
