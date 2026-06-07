import React from "react";
import { Sun, Moon, Search, Bookmark, X, BookOpen, Newspaper, LogOut } from "lucide-react";

export default function Navbar({
  searchQuery,
  onSearchChange,
  isDarkMode,
  onThemeToggle,
  currentView,
  onViewChange,
  onSignOut
}) {
  return (
    <header style={styles.header}>
      <div style={styles.navContent}>
        {/* Brand Logo */}
        <div style={styles.brand} onClick={() => onViewChange("tutorials")}>
          <span style={styles.logoIcon}>✨</span>
          <span className="gradient-text" style={styles.logoText}>Aetheria</span>
        </div>

        {/* Search Bar */}
        <div style={styles.searchContainer} className="glass-panel">
          <Search size={16} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search articles, tags, authors..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            style={styles.searchInput}
          />
          {searchQuery && (
            <button 
              onClick={() => onSearchChange("")} 
              style={styles.clearBtn}
              title="Clear Search"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Actions & Navigation */}
        <nav style={styles.nav}>
          <button 
            onClick={() => onViewChange("tutorials")}
            style={{
              ...styles.navLink,
              color: currentView === "tutorials" ? "var(--primary-accent)" : "var(--text-secondary)",
              fontWeight: currentView === "tutorials" ? 700 : 500
            }}
          >
            <BookOpen size={16} /> Tutorials
          </button>

          <button 
            onClick={() => onViewChange("news")}
            style={{
              ...styles.navLink,
              color: currentView === "news" ? "var(--primary-accent)" : "var(--text-secondary)",
              fontWeight: currentView === "news" ? 700 : 500
            }}
          >
            <Newspaper size={16} /> Tech News
          </button>
          
          <button 
            onClick={() => onViewChange("bookmarks")}
            style={{
              ...styles.navLink,
              color: currentView === "bookmarks" ? "var(--primary-accent)" : "var(--text-secondary)",
              fontWeight: currentView === "bookmarks" ? 700 : 500
            }}
          >
            <Bookmark size={16} /> Bookmarks
          </button>

          <span style={styles.divider} />

          {/* Theme switch button */}
          <button 
            className="btn-icon" 
            onClick={onThemeToggle} 
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            style={{ color: "var(--text-primary)" }}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Sign Out button */}
          <button 
            className="btn-icon" 
            onClick={onSignOut} 
            title="Sign Out of Portal"
            style={{ color: "var(--text-primary)" }}
          >
            <LogOut size={18} />
          </button>
        </nav>
      </div>
    </header>
  );
}

const styles = {
  header: {
    position: "sticky",
    top: 0,
    zIndex: 100,
    backgroundColor: "rgba(11, 15, 25, 0.75)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    borderBottom: "1px solid var(--surface-border)",
    width: "100%",
    transition: "background-color var(--transition-normal), border-color var(--transition-normal)"
  },
  navContent: {
    maxWidth: "1300px",
    width: "100%",
    margin: "0 auto",
    padding: "0.85rem 1.5rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "1.5rem",
    flexWrap: "wrap"
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    cursor: "pointer",
    userSelect: "none"
  },
  logoIcon: {
    fontSize: "1.35rem"
  },
  logoText: {
    fontSize: "1.25rem",
    fontWeight: 800,
    letterSpacing: "-0.02em"
  },
  searchContainer: {
    display: "flex",
    alignItems: "center",
    flex: "1",
    maxWidth: "420px",
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    padding: "0.45rem 0.85rem",
    borderRadius: "10px",
    position: "relative"
  },
  searchIcon: {
    color: "var(--text-secondary)",
    marginRight: "0.5rem",
    pointerEvents: "none"
  },
  searchInput: {
    border: "none",
    background: "none",
    width: "100%",
    fontSize: "0.85rem",
    color: "var(--text-primary)"
  },
  clearBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "var(--text-muted)",
    display: "flex",
    padding: "0.2rem"
  },
  nav: {
    display: "flex",
    alignItems: "center",
    gap: "1.25rem"
  },
  navLink: {
    background: "none",
    border: "none",
    cursor: "pointer",
    fontSize: "0.875rem",
    display: "flex",
    alignItems: "center",
    gap: "0.35rem",
    padding: "0.4rem 0.6rem",
    borderRadius: "6px",
    transition: "color var(--transition-fast)"
  },
  divider: {
    width: "1px",
    height: "18px",
    backgroundColor: "var(--surface-border)"
  },
  writeBtn: {
    padding: "0.5rem 1rem",
    fontSize: "0.85rem",
    borderRadius: "8px"
  }
};
