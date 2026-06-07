import React, { useState, useEffect } from "react";
import { Clock, ArrowUpRight, Bookmark, Calendar, Globe, ArrowLeft, Share2, RefreshCw, AlertTriangle, ExternalLink } from "lucide-react";
import { MOCK_NEWS } from "../data/mockNews";

// Helper to calculate sliding dates for mock news items
const getRelativeDateString = (daysAgo) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric"
  });
};

// Formatter to print human-friendly relative days for the last 5 days
const getRelativeLabel = (dateString) => {
  try {
    const publishDate = new Date(dateString);
    const today = new Date();
    
    // Clear time portions for accurate date difference calculation
    const d1 = new Date(publishDate.getFullYear(), publishDate.getMonth(), publishDate.getDate());
    const d2 = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    const diffTime = d2.getTime() - d1.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays > 1 && diffDays <= 5) return `${diffDays} days ago`;
  } catch (e) {
    console.warn("Relative date calculation failed:", e);
  }
  return dateString;
};

export default function TechNewsHub({ 
  bookmarks, 
  onBookmark, 
  showToast,
  searchQuery = "",
  onlyBookmarked = false,
  activeNewsId = null,
  onSelectNews,
  onBackToFeed
}) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorOccurred, setErrorOccurred] = useState(false);

  // --- Fetch Tech News from Dev.to API ---
  const fetchLiveNews = async (forceRefresh = false) => {
    setLoading(true);
    setErrorOccurred(false);

    const CACHE_KEY = "aetheria_live_news";
    const CACHE_TIME_KEY = "aetheria_live_news_time";
    const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in ms

    try {
      const cachedData = localStorage.getItem(CACHE_KEY);
      const cachedTime = localStorage.getItem(CACHE_TIME_KEY);
      const isStale = !cachedTime || (Date.now() - Number(cachedTime) > CACHE_DURATION);

      if (!forceRefresh && cachedData && !isStale) {
        setNews(JSON.parse(cachedData));
        setLoading(false);
        return;
      }

      // Fetch from Dev.to programming tag api (free, open, no auth key)
      const res = await fetch("https://dev.to/api/articles?tag=programming&per_page=12");
      if (!res.ok) {
        throw new Error("Failed to contact Dev.to API");
      }

      const data = await res.json();
      
      if (data && data.length > 0) {
        // Map Dev.to articles to Aetheria news structure
        const mappedNews = data.map((item, idx) => {
          const formattedDate = new Date(item.published_at).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric"
          });

          return {
            id: `news-devto-${item.id}`,
            title: item.title,
            excerpt: item.description,
            category: item.tag_list[0] ? item.tag_list[0].toUpperCase() : "PROGRAMMING",
            source: item.user.name,
            bannerClass: `gradient-banner-${(idx % 5) + 1}`,
            readTime: `${item.reading_time_minutes} min read`,
            date: formattedDate,
            url: item.url,
            tags: item.tag_list || [],
            authorAvatar: item.user.profile_image_90,
            content: `
              <p>${item.description}</p>
              <div style="margin: 2rem 0; padding: 1.5rem; background-color: var(--primary-accent-glow); border-radius: 8px; border: 1px solid rgba(99, 102, 241, 0.2)">
                <h4 style="margin-bottom: 0.5rem; color: var(--text-heading)">Read Original Source</h4>
                <p style="font-size: 0.9rem; color: var(--text-secondary); margin-bottom: 1rem">
                  This news article was published live on Dev.to. Click below to read the complete post, comments, and discussions on their official platform.
                </p>
              </div>
            `
          };
        });

        setNews(mappedNews);
        localStorage.setItem(CACHE_KEY, JSON.stringify(mappedNews));
        localStorage.setItem(CACHE_TIME_KEY, String(Date.now()));
        
        if (forceRefresh) {
          showToast("News feed refreshed with daily updates!", "success");
        }
      } else {
        throw new Error("Empty dataset returned");
      }

    } catch (err) {
      console.warn("Dev.to Fetch failed, loading pre-seeded fallback:", err);
      setErrorOccurred(true);

      // Try reading cached data even if stale, otherwise fallback to static seed
      const staleCache = localStorage.getItem(CACHE_KEY);
      if (staleCache) {
        setNews(JSON.parse(staleCache));
      } else {
        // Shift mock news dates dynamically to represent the last 5 days!
        const dynamicMockNews = MOCK_NEWS.map((item, idx) => ({
          ...item,
          date: getRelativeDateString(idx) // 0 = Today, 1 = Yesterday, etc.
        }));
        setNews(dynamicMockNews);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveNews();
  }, []);

  const handleShare = (newsTitle) => {
    navigator.clipboard.writeText(window.location.href);
    showToast(`Shared "${newsTitle}"! Link copied.`, "success");
  };

  // Detailed News View
  const activeNews = activeNewsId ? news.find(n => n.id === activeNewsId) : null;

  if (activeNews) {
    const isBookmarked = bookmarks.includes(activeNews.id);
    return (
      <article className="animated-fade-in" style={styles.detailContainer}>
        {/* Navigation row */}
        <div style={styles.navRow}>
          <button className="btn-secondary" onClick={onBackToFeed} style={{ padding: "0.5rem 1rem", fontSize: "0.875rem" }}>
            <ArrowLeft size={16} /> Back to News Feed
          </button>
          <div style={styles.actionGroup}>
            <button 
              className="btn-icon" 
              onClick={() => onBookmark(activeNews.id)}
              title="Save News Article"
              style={{ color: isBookmarked ? "var(--primary-accent)" : "var(--text-secondary)" }}
            >
              <Bookmark size={18} fill={isBookmarked ? "var(--primary-accent)" : "none"} />
            </button>
            <button className="btn-icon" onClick={() => handleShare(activeNews.title)} title="Share News">
              <Share2 size={18} />
            </button>
          </div>
        </div>

        {/* Hero banner */}
        <div className={`glass-panel ${activeNews.bannerClass}`} style={styles.detailHero}>
          <span className="badge badge-tech" style={{ marginBottom: "1rem", color: "#fff", borderColor: "rgba(255,255,255,0.3)", backgroundColor: "rgba(255,255,255,0.15)" }}>
            {activeNews.category}
          </span>
          <h1 style={styles.detailTitle}>{activeNews.title}</h1>
          <div style={styles.detailMeta}>
            <div style={styles.metaItem}>
              {activeNews.authorAvatar ? (
                <img src={activeNews.authorAvatar} alt="" style={styles.avatarMini} />
              ) : (
                <Globe size={14} />
              )}
              Source: {activeNews.source}
            </div>
            <div style={styles.metaItem}><Calendar size={14} /> {getRelativeLabel(activeNews.date)}</div>
            <div style={styles.metaItem}><Clock size={14} /> {activeNews.readTime}</div>
          </div>
        </div>

        {/* Content body */}
        <div className="glass-panel" style={styles.detailBody}>
          <div 
            className="article-rich-text"
            dangerouslySetInnerHTML={{ __html: activeNews.content }} 
            style={styles.richText}
          />
          {activeNews.url && (
            <a 
              href={activeNews.url} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-primary"
              style={{ alignSelf: "flex-start", marginTop: "1rem" }}
            >
              Read Full Post on Source Platform <ExternalLink size={14} />
            </a>
          )}
        </div>
      </article>
    );
  }

  // --- Render Shimmer Loader ---
  if (loading) {
    return (
      <div style={styles.container}>
        <div className="glass-panel" style={styles.shimmerHero} />
        <div style={styles.newsGrid}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="glass-panel" style={styles.shimmerCard}>
              <div style={styles.shimmerBar} />
              <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem", flex: 1 }}>
                <div style={styles.shimmerLineShort} />
                <div style={styles.shimmerLineTitle} />
                <div style={styles.shimmerLineText} />
                <div style={{ ...styles.shimmerLineText, width: "60%" }} />
                <div style={{ marginTop: "auto", ...styles.shimmerLineShort }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Filter news articles based on bookmarks and search criteria
  let displayNews = news;

  if (onlyBookmarked) {
    displayNews = news.filter(item => bookmarks.includes(item.id));
  }

  if (searchQuery.trim()) {
    displayNews = displayNews.filter(item => 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.tags && item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())))
    );
  }

  // Handle empty bookmarks state
  if (onlyBookmarked && displayNews.length === 0) {
    return (
      <div className="glass-panel animated-fade-in" style={{ padding: "4rem 2rem", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
        <div className="gradient-banner-2" style={{ width: "64px", height: "64px", borderRadius: "50%", display: "flex", alignItems: "center", boxShadow: "0 10px 20px rgba(0,0,0,0.15)", justifyContent: "center" }}>
          <Bookmark size={30} color="white" fill="white" />
        </div>
        <h3 style={{ fontSize: "1.3rem", fontWeight: 800 }}>No saved bookmarks</h3>
        <p style={{ color: "var(--text-secondary)", maxWidth: "340px", fontSize: "0.9rem" }}>
          You haven't bookmarked any tech news articles yet. Click the bookmark icon on any news card to save it here!
        </p>
      </div>
    );
  }

  // Handle empty search state
  if (displayNews.length === 0) {
    return (
      <div className="glass-panel animated-fade-in" style={{ padding: "4rem 2rem", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.75rem" }}>
        <div className="gradient-banner-5" style={{ width: "64px", height: "64px", borderRadius: "50%", display: "flex", alignItems: "center", boxShadow: "0 10px 20px rgba(0,0,0,0.15)", justifyContent: "center" }}>
          <RefreshCw size={26} color="white" />
        </div>
        <h3 style={{ fontSize: "1.3rem", fontWeight: 800 }}>No stories match search</h3>
        <p style={{ color: "var(--text-secondary)", maxWidth: "340px", fontSize: "0.9rem" }}>
          We couldn't find any news articles matching your search query. Try clearing your keywords or testing another search.
        </p>
      </div>
    );
  }

  const featuredNews = onlyBookmarked ? null : displayNews[0];
  const gridNews = onlyBookmarked ? displayNews : displayNews.slice(1);

  return (
    <div className="animated-fade-in" style={styles.container}>
      {/* Dynamic API Status Info Bar */}
      <div style={styles.feedStatusRow}>
        <div style={styles.statusLeft}>
          <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: errorOccurred ? "#ef4444" : "#10b981" }} />
          <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", fontWeight: 500 }}>
            {errorOccurred ? "Network Offline: Loading local cache" : "Daily Tech Feed Active (fetched live via Dev.to API)"}
          </span>
        </div>
        <button className="btn-secondary" onClick={() => fetchLiveNews(true)} style={styles.refreshBtn} title="Force refresh feed">
          <RefreshCw size={12} /> Sync Feed
        </button>
      </div>

      {/* Featured News / Breaking Banner */}
      {featuredNews && (
        <div 
          className={`glass-panel ${featuredNews.bannerClass}`} 
          style={styles.featuredBanner}
          onClick={() => onSelectNews(featuredNews.id)}
        >
          <div style={styles.bannerOverlay}>
            <div>
              <span style={styles.breakingLabel}>DAILY TRENDING TOPIC</span>
              <h2 style={styles.bannerTitle}>{featuredNews.title}</h2>
              <p style={styles.bannerExcerpt}>{featuredNews.excerpt}</p>
            </div>
            <div style={styles.bannerFooter}>
              <div style={styles.bannerMeta}>
                <span>{featuredNews.source}</span>
                <span>•</span>
                <span>{getRelativeLabel(featuredNews.date)}</span>
                <span>•</span>
                <span>{featuredNews.readTime}</span>
              </div>
              <button className="btn-primary" style={{ padding: "0.4rem 0.85rem", fontSize: "0.8rem" }}>
                Read Story <ArrowUpRight size={14} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid of news articles */}
      <div style={styles.newsGrid}>
        {gridNews.map(item => {
          const isSaved = bookmarks.includes(item.id);
          return (
            <div 
              key={item.id} 
              className="glass-panel" 
              style={styles.newsCard}
              onClick={() => onSelectNews(item.id)}
            >
              <div className={item.bannerClass} style={styles.cardIndicator} />
              <div style={styles.cardBody}>
                <div style={styles.cardHeader}>
                  <span className="badge badge-dev" style={{ fontSize: "0.65rem", padding: "0.15rem 0.5rem" }}>
                    {item.category}
                  </span>
                  <button 
                    onClick={(e) => { e.stopPropagation(); onBookmark(item.id); }}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      padding: 0,
                      color: isSaved ? "var(--primary-accent)" : "var(--text-muted)"
                    }}
                  >
                    <Bookmark size={14} fill={isSaved ? "var(--primary-accent)" : "none"} />
                  </button>
                </div>
                
                <h3 style={styles.cardTitle}>{item.title}</h3>
                <p style={styles.cardExcerpt}>{item.excerpt}</p>
                
                <div style={styles.cardFooter}>
                  <div style={styles.sourceGroup}>
                    {item.authorAvatar ? (
                      <img src={item.authorAvatar} alt="" style={styles.avatarMini} />
                    ) : (
                      <Globe size={12} style={{ color: "var(--text-muted)" }} />
                    )}
                    <span>{item.source}</span>
                  </div>
                  <div style={styles.timeGroup}>
                    <Clock size={12} />
                    <span>{getRelativeLabel(item.date)} • {item.readTime}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem"
  },
  feedStatusRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0.25rem 0.5rem"
  },
  statusLeft: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem"
  },
  refreshBtn: {
    padding: "0.3rem 0.6rem",
    fontSize: "0.7rem",
    borderRadius: "6px",
    display: "inline-flex",
    alignItems: "center",
    gap: "0.3rem"
  },
  featuredBanner: {
    position: "relative",
    cursor: "pointer",
    overflow: "hidden",
    borderRadius: "16px",
    minHeight: "280px",
    display: "flex",
    boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.4)",
    transition: "transform var(--transition-normal)"
  },
  bannerOverlay: {
    padding: "2.5rem",
    background: "linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.1) 50%, rgba(0,0,0,0.6) 100%)",
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "flex-start",
    textAlign: "left"
  },
  breakingLabel: {
    fontSize: "0.65rem",
    fontWeight: 800,
    letterSpacing: "0.15em",
    color: "#fff",
    backgroundColor: "var(--primary-accent)",
    padding: "0.25rem 0.6rem",
    borderRadius: "4px",
    display: "inline-block",
    marginBottom: "0.85rem"
  },
  bannerTitle: {
    fontSize: "1.85rem",
    fontWeight: 800,
    color: "white",
    lineHeight: "1.2",
    marginBottom: "0.75rem",
    textShadow: "0 2px 10px rgba(0,0,0,0.3)"
  },
  bannerExcerpt: {
    fontSize: "0.95rem",
    color: "rgba(255,255,255,0.9)",
    maxWidth: "600px",
    lineHeight: "1.5",
    marginBottom: "1rem"
  },
  bannerFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    flexWrap: "wrap",
    gap: "1rem",
    borderTop: "1px solid rgba(255,255,255,0.15)",
    paddingTop: "1rem"
  },
  bannerMeta: {
    display: "flex",
    gap: "0.75rem",
    fontSize: "0.8rem",
    color: "rgba(255,255,255,0.85)",
    fontWeight: 500
  },
  newsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    gap: "1.5rem"
  },
  newsCard: {
    overflow: "hidden",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    transition: "transform var(--transition-normal), border-color var(--transition-normal)"
  },
  cardIndicator: {
    height: "6px",
    width: "100%"
  },
  cardBody: {
    padding: "1.25rem",
    display: "flex",
    flexDirection: "column",
    flex: 1,
    alignItems: "flex-start",
    textAlign: "left"
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: "0.75rem"
  },
  cardTitle: {
    fontSize: "1.1rem",
    fontWeight: 800,
    color: "var(--text-heading)",
    lineHeight: "1.3",
    marginBottom: "0.5rem",
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: 2,
    overflow: "hidden"
  },
  cardExcerpt: {
    fontSize: "0.85rem",
    color: "var(--text-secondary)",
    lineHeight: "1.5",
    marginBottom: "1.25rem",
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: 3,
    overflow: "hidden"
  },
  cardFooter: {
    display: "flex",
    justifyContent: "space-between",
    width: "100%",
    marginTop: "auto",
    fontSize: "0.75rem",
    color: "var(--text-secondary)",
    borderTop: "1px solid var(--surface-border)",
    paddingTop: "0.75rem"
  },
  sourceGroup: {
    display: "flex",
    alignItems: "center",
    gap: "0.35rem"
  },
  avatarMini: {
    width: "16px",
    height: "16px",
    borderRadius: "50%",
    objectFit: "cover"
  },
  timeGroup: {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem"
  },
  detailContainer: {
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem"
  },
  navRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  actionGroup: {
    display: "flex",
    gap: "0.5rem"
  },
  detailHero: {
    padding: "2.5rem",
    color: "white",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    textAlign: "left"
  },
  detailTitle: {
    fontSize: "2rem",
    fontWeight: 800,
    color: "white",
    marginBottom: "1.25rem",
    lineHeight: "1.2"
  },
  detailMeta: {
    display: "flex",
    gap: "1.5rem",
    fontSize: "0.85rem",
    color: "rgba(255,255,255,0.9)",
    borderTop: "1px solid rgba(255,255,255,0.15)",
    paddingTop: "1rem",
    width: "100%",
    flexWrap: "wrap",
    alignItems: "center"
  },
  metaItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.35rem"
  },
  avatarMiniDetail: {
    width: "20px",
    height: "20px",
    borderRadius: "50%",
    objectFit: "cover"
  },
  detailBody: {
    padding: "2.5rem",
    textAlign: "left",
    display: "flex",
    flexDirection: "column"
  },
  richText: {
    fontSize: "1rem",
    lineHeight: "1.75",
    color: "var(--text-primary)"
  },
  
  // --- Shimmer loading skeleton animations ---
  shimmerHero: {
    height: "280px",
    borderRadius: "16px",
    background: "linear-gradient(90deg, var(--surface-color) 25%, var(--surface-border) 50%, var(--surface-color) 75%)",
    backgroundSize: "200% 100%",
    animation: "shimmerWave 1.5s infinite linear"
  },
  shimmerCard: {
    height: "360px",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column"
  },
  shimmerBar: {
    height: "6px",
    width: "100%",
    background: "var(--surface-border)"
  },
  shimmerLineShort: {
    height: "12px",
    width: "30%",
    borderRadius: "4px",
    background: "linear-gradient(90deg, var(--surface-color) 25%, var(--surface-border) 50%, var(--surface-color) 75%)",
    backgroundSize: "200% 100%",
    animation: "shimmerWave 1.5s infinite linear"
  },
  shimmerLineTitle: {
    height: "24px",
    width: "90%",
    borderRadius: "4px",
    background: "linear-gradient(90deg, var(--surface-color) 25%, var(--surface-border) 50%, var(--surface-color) 75%)",
    backgroundSize: "200% 100%",
    animation: "shimmerWave 1.5s infinite linear"
  },
  shimmerLineText: {
    height: "14px",
    width: "100%",
    borderRadius: "4px",
    background: "linear-gradient(90deg, var(--surface-color) 25%, var(--surface-border) 50%, var(--surface-color) 75%)",
    backgroundSize: "200% 100%",
    animation: "shimmerWave 1.5s infinite linear"
  }
};

// Add shimmer keyframe directly to document in browser
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.innerHTML = `
    @keyframes shimmerWave {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }
  `;
  document.head.appendChild(style);
}
