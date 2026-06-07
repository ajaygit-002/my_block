import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import TutorialsHub from "./components/TutorialsHub";
import TechNewsHub from "./components/TechNewsHub";
import Toast from "./components/Toast";
import LoginPage from "./components/LoginPage";
import { signOutUser } from "./firebase";

// --- Hash Router Parser ---
const parseHash = () => {
  const hash = window.location.hash || "#/tutorials";
  const [path, queryString] = hash.split("?");
  const view = path.replace("#/", "");
  
  const params = {};
  if (queryString) {
    const searchParams = new URLSearchParams(queryString);
    for (const [key, val] of searchParams.entries()) {
      params[key] = val;
    }
  }
  return { view, params };
};

export default function App() {
  // --- Authentication State ---
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const localAuth = localStorage.getItem("aetheria_auth");
    const sessionAuth = sessionStorage.getItem("aetheria_auth");
    return localAuth === "true" || sessionAuth === "true";
  });

  // --- State Initialization ---
  const [bookmarks, setBookmarks] = useState(() => {
    const saved = localStorage.getItem("aetheria_bookmarks");
    return saved ? JSON.parse(saved) : [];
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem("aetheria_dark_mode");
    return saved !== "false"; // default true
  });

  // Elevated routing states
  const [currentView, setCurrentView] = useState("tutorials"); // "tutorials", "news", "bookmarks"
  const [selectedCourseId, setSelectedCourseId] = useState("python");
  const [activeChapterId, setActiveChapterId] = useState("py-ch-1");
  const [activeNewsId, setActiveNewsId] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [toasts, setToasts] = useState([]);

  // --- Router Listener Effect ---
  useEffect(() => {
    if (!isAuthenticated) {
      window.location.hash = "#/login";
      return;
    }

    const handleHashChange = () => {
      const { view, params } = parseHash();

      // Prevent navigating to login if authenticated
      if (view === "login") {
        window.location.hash = "#/tutorials";
        return;
      }

      if (["tutorials", "news", "bookmarks"].includes(view)) {
        setCurrentView(view);
      } else {
        setCurrentView("tutorials");
      }

      if (view === "tutorials") {
        if (params.course) {
          setSelectedCourseId(params.course);
        }
        if (params.chapter) {
          setActiveChapterId(params.chapter);
        }
      }

      if (view === "news" || view === "bookmarks") {
        setActiveNewsId(params.newsId || null);
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange(); // parse on initial load

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [isAuthenticated]);


  // --- Effects ---
  useEffect(() => {
    localStorage.setItem("aetheria_bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem("aetheria_dark_mode", isDarkMode);
    if (isDarkMode) {
      document.body.classList.remove("light-mode");
    } else {
      document.body.classList.add("light-mode");
    }
  }, [isDarkMode]);

  // --- Toast Manager Helper ---
  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // --- Interaction Handlers ---
  const handleBookmark = (postId) => {
    const isSaved = bookmarks.includes(postId);
    if (isSaved) {
      setBookmarks((prev) => prev.filter((id) => id !== postId));
      addToast("Removed from bookmarks", "info");
    } else {
      setBookmarks((prev) => [...prev, postId]);
      addToast("Saved to bookmarks!", "success");
    }
  };

  const handleLogin = (email, rememberMe) => {
    setIsAuthenticated(true);
    if (rememberMe) {
      localStorage.setItem("aetheria_auth", "true");
    } else {
      sessionStorage.setItem("aetheria_auth", "true");
    }
    window.location.hash = `#/tutorials?course=${selectedCourseId}&chapter=${activeChapterId}`;
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
    } catch (err) {
      console.warn("Signout error:", err);
    }
    setIsAuthenticated(false);
    localStorage.removeItem("aetheria_auth");
    sessionStorage.removeItem("aetheria_auth");
    addToast("Signed out successfully", "info");
    window.location.hash = "#/login";
  };

  // Navigation state modifiers
  const navigateToView = (view) => {
    setSearchQuery(""); // Clear search on tab switch
    if (view === "tutorials") {
      window.location.hash = `#/tutorials?course=${selectedCourseId}&chapter=${activeChapterId}`;
    } else {
      window.location.hash = `#/${view}`;
    }
  };

  const navigateToTutorial = (courseId, chapterId) => {
    window.location.hash = `#/tutorials?course=${courseId}&chapter=${chapterId}`;
  };

  const navigateToNews = (newsId) => {
    window.location.hash = `#/${currentView}?newsId=${newsId}`;
  };

  const navigateBackFromNews = () => {
    window.location.hash = `#/${currentView}`;
  };

  // Authentication Guard
  if (!isAuthenticated) {
    return (
      <div className="app-container">
        <LoginPage onLogin={handleLogin} showToast={addToast} />
        {/* Floating Notifications Area */}
        <div className="toast-container">
          {toasts.map((t) => (
            <Toast
              key={t.id}
              message={t.message}
              type={t.type}
              onClose={() => removeToast(t.id)}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="app-container dashboard-3d-entrance">
      {/* Dynamic Navigation Header */}
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isDarkMode={isDarkMode}
        onThemeToggle={() => setIsDarkMode(!isDarkMode)}
        currentView={currentView}
        onViewChange={navigateToView}
        onSignOut={handleSignOut}
      />

      {/* Main Structural Layout */}
      <main className="main-content" style={{ gridTemplateColumns: "1fr" }}>
        {currentView === "tutorials" ? (
          <TutorialsHub 
            showToast={addToast} 
            searchQuery={searchQuery} 
            selectedCourseId={selectedCourseId}
            activeChapterId={activeChapterId}
            onNavigate={navigateToTutorial}
          />
        ) : currentView === "news" ? (
          <TechNewsHub 
            bookmarks={bookmarks} 
            onBookmark={handleBookmark} 
            showToast={addToast} 
            searchQuery={searchQuery}
            activeNewsId={activeNewsId}
            onSelectNews={navigateToNews}
            onBackToFeed={navigateBackFromNews}
          />
        ) : (
          <TechNewsHub 
            bookmarks={bookmarks} 
            onBookmark={handleBookmark} 
            showToast={addToast} 
            onlyBookmarked={true}
            searchQuery={searchQuery}
            activeNewsId={activeNewsId}
            onSelectNews={navigateToNews}
            onBackToFeed={navigateBackFromNews}
          />
        )}
      </main>

      {/* Floating Notifications Area */}
      <div className="toast-container">
        {toasts.map((t) => (
          <Toast
            key={t.id}
            message={t.message}
            type={t.type}
            onClose={() => removeToast(t.id)}
          />
        ))}
      </div>

      {/* Footer Element */}
      <footer style={styles.footer}>
        <div style={styles.footerContent}>
          <div style={styles.footerLeft}>
            <span style={{ fontSize: "1.1rem" }}>✨</span>
            <span style={{ fontWeight: 800, color: "var(--text-heading)" }}>Aetheria</span>
            <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>— The Creative & Tech Journal</span>
          </div>
          <div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
            © {new Date().getFullYear()} Aetheria Systems. Built using React & CSS Variables.
          </div>
        </div>
      </footer>
    </div>
  );
}

const styles = {
  footer: {
    borderTop: "1px solid var(--surface-border)",
    padding: "2.5rem 1.5rem",
    marginTop: "auto",
    backgroundColor: "rgba(11, 15, 25, 0.4)",
    transition: "background-color var(--transition-normal), border-color var(--transition-normal)"
  },
  footerContent: {
    maxWidth: "1300px",
    width: "100%",
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: "1.5rem"
  },
  footerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem"
  }
};
