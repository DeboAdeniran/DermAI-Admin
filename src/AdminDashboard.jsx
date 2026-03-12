import { useState, useEffect } from "react";
import { LogOut, Sun, Moon, Menu } from "lucide-react";
import { useTheme } from "./context/ThemeContext.jsx";
import useToast from "./hooks/useToast.js";
import Toast from "./components/ui/Toast.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import OverviewSection from "./components/sections/OverviewSection.jsx";
import UsersSection from "./components/sections/UsersSection.jsx";
import ProductsSection from "./components/sections/ProductsSection.jsx";
import ArticlesSection from "./components/sections/ArticlesSection.jsx";
import AnalysesSection from "./components/sections/AnalysesSection.jsx";
import BroadcastSection from "./components/sections/BroadcastSection.jsx";
import ScraperSection from "./components/sections/ScraperSection.jsx";

const SECTION_TITLES = {
  overview: "Platform Overview",
  users: "User Management",
  products: "Product Management",
  articles: "Article Management",
  analyses: "Skin Analyses",
  broadcast: "Broadcast",
  scraper: "Product Scraper",
};

export default function AdminDashboard({ user, onLogout }) {
  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { isDark, toggle: toggleTheme } = useTheme();
  const { toasts, addToast, removeToast } = useToast();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <div className="min-h-screen" style={{ background: "var(--bg-base)" }}>
      <Toast toasts={toasts} removeToast={removeToast} />

      <Sidebar
        active={activeSection}
        onNav={setActiveSection}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((p) => !p)}
        adminUser={user}
        onLogout={onLogout}
      />

      {/* ── Main content area — inline style avoids Tailwind v3 purging dynamic classes ── */}
      <div
        className="min-h-screen transition-all duration-300"
        style={{
          paddingLeft: isMobile ? "0" : sidebarCollapsed ? "4rem" : "15rem",
        }}
      >
        {/* ── Top header bar ─────────────────────────────────────────────── */}
        <header
          className="sticky top-0 z-30 border-b px-4 md:px-6 py-4 flex items-center gap-3"
          style={{
            background: "var(--bg-surface)",
            borderColor: "var(--border)",
            backdropFilter: "blur(12px)",
          }}
        >
          {/* Mobile hamburger */}
          <button
            className="md:hidden flex items-center justify-center w-9 h-9 rounded-xl transition-colors"
            style={{
              background: "var(--bg-muted)",
              color: "var(--text-muted)",
            }}
            onClick={() =>
              document.getElementById("mobile-sidebar-trigger")?.click()
            }
          >
            <Menu size={18} />
          </button>

          {/* Title */}
          <div className="flex-1 min-w-0">
            <h1
              className="text-base md:text-xl font-light truncate"
              style={{ color: "var(--text-primary)" }}
            >
              {SECTION_TITLES[activeSection]}
            </h1>
            <p
              className="text-xs font-light hidden sm:block"
              style={{ color: "var(--text-muted)" }}
            >
              {new Date().toLocaleDateString("en-NG", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            {/* Theme toggle (hidden on mobile — accessible via sidebar) */}
            <button
              onClick={toggleTheme}
              title={isDark ? "Light mode" : "Dark mode"}
              className="hidden sm:flex items-center justify-center w-9 h-9 rounded-xl transition-colors"
              style={{
                background: "var(--bg-muted)",
                color: "var(--text-muted)",
              }}
            >
              {isDark ? (
                <Sun size={15} className="text-amber-400" />
              ) : (
                <Moon size={15} className="text-indigo-400" />
              )}
            </button>

            {/* Admin user pill */}
            <div
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl"
              style={{ background: "var(--bg-muted)" }}
            >
              <div
                className="w-5 h-5 rounded-lg flex items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #8b7355, #6d5a43)",
                }}
              >
                <span className="text-[9px] text-white font-light">
                  {user?.name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
              <span
                className="text-xs font-light max-w-[100px] truncate"
                style={{ color: "var(--text-secondary)" }}
              >
                {user?.name}
              </span>
            </div>

            {/* Logout */}
            <button
              onClick={onLogout}
              title="Sign out"
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-light transition-colors hover:bg-red-50 hover:text-red-600"
              style={{ color: "var(--text-muted)" }}
            >
              <LogOut size={13} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        {/* ── Section content ────────────────────────────────────────────── */}
        <main className="p-4 md:p-6">
          {activeSection === "overview" && (
            <OverviewSection addToast={addToast} />
          )}
          {activeSection === "users" && <UsersSection addToast={addToast} />}
          {activeSection === "products" && (
            <ProductsSection addToast={addToast} />
          )}
          {activeSection === "articles" && (
            <ArticlesSection addToast={addToast} />
          )}
          {activeSection === "analyses" && (
            <AnalysesSection addToast={addToast} />
          )}
          {activeSection === "broadcast" && (
            <BroadcastSection addToast={addToast} />
          )}
          {activeSection === "scraper" && (
            <ScraperSection addToast={addToast} />
          )}
        </main>
      </div>
    </div>
  );
}
