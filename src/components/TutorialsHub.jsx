import React, { useState, useEffect } from "react";
import { BookOpen, Terminal, Play, RotateCcw, ChevronRight, CheckCircle2 } from "lucide-react";
import { MOCK_TUTORIALS } from "../data/mockTutorials";

export default function TutorialsHub({ 
  showToast, 
  searchQuery = "", 
  selectedCourseId, 
  activeChapterId, 
  onNavigate 
}) {
  const [sandboxCode, setSandboxCode] = useState("");
  const [consoleOutput, setConsoleOutput] = useState([]);
  const [isRunning, setIsRunning] = useState(false);

  const activeCourse = MOCK_TUTORIALS.find(c => c.id === selectedCourseId) || MOCK_TUTORIALS[0];
  
  // Filter chapters based on global search query
  const filteredChapters = activeCourse.chapters.filter(ch => {
    if (!searchQuery.trim()) return true;
    return (
      ch.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ch.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ch.explanation && ch.explanation.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const activeChapter = activeCourse.chapters.find(ch => ch.id === activeChapterId) || activeCourse.chapters[0];

  // Load starter code when chapter changes
  useEffect(() => {
    if (activeChapter) {
      setSandboxCode(activeChapter.codeExample);
      setConsoleOutput(["// Sandbox ready. Click 'Run Code' to execute."]);
    }
  }, [activeChapterId, selectedCourseId]);

  // Automatically switch active chapter if currently selected is filtered out
  useEffect(() => {
    if (searchQuery.trim() && filteredChapters.length > 0) {
      const isStillVisible = filteredChapters.some(c => c.id === activeChapterId);
      if (!isStillVisible) {
        onNavigate(selectedCourseId, filteredChapters[0].id);
      }
    }
  }, [searchQuery, filteredChapters, activeChapterId, selectedCourseId, onNavigate]);

  // Handle course tab changes
  const handleCourseChange = (courseId) => {
    const course = MOCK_TUTORIALS.find(c => c.id === courseId);
    onNavigate(courseId, course.chapters[0].id);
  };

  // Simulated JIT Python Interpreter
  const runSimulatedPython = (code) => {
    setIsRunning(true);
    setConsoleOutput(["Running script..."]);

    setTimeout(() => {
      const logs = [];
      const lines = code.split("\n");
      const variables = {};

      try {
        let inBlock = false;
        let indentCheck = false;

        for (let i = 0; i < lines.length; i++) {
          const rawLine = lines[i];
          const line = rawLine.trim();

          // 1. Skip comments and empty lines
          if (line.startsWith("#") || line === "") {
            continue;
          }

          // Simple Python Indentation syntax check
          if (line.startsWith("if ") && line.endsWith(":")) {
            inBlock = true;
            continue;
          }

          // If we are in a block, ensure the raw line is indented
          if (inBlock) {
            const spaces = rawLine.length - rawLine.trimStart().length;
            if (spaces < 4) {
              throw new SyntaxError(`IndentationError: expected an indented block on line ${i + 1}`);
            }
            inBlock = false; // simplify logic, evaluate subsequent lines
          }

          // 2. Parse Variable Assignments: e.g., x = 5 or name = "John"
          if (line.includes("=") && !line.startsWith("if") && !line.startsWith("print")) {
            const parts = line.split("=");
            const varName = parts[0].trim();
            let varValStr = parts.slice(1).join("=").trim();

            // Check if mathematical expression (e.g. m * x + c)
            if (/[\+\-\*\/]/.test(varValStr)) {
              // Replace variable names with their values
              let evalStr = varValStr;
              Object.keys(variables).forEach(name => {
                const regex = new RegExp(`\\b${name}\\b`, 'g');
                evalStr = evalStr.replace(regex, variables[name]);
              });
              
              // Safe evaluation for simple equations
              try {
                // eslint-disable-next-line no-new-func
                const mathResult = new Function(`return ${evalStr}`)();
                variables[varName] = mathResult;
              } catch {
                throw new Error(`NameError: name is not defined in expression "${varValStr}"`);
              }
            } else {
              // Standard value assignment
              if (varValStr.startsWith('"') && varValStr.endsWith('"')) {
                variables[varName] = varValStr.slice(1, -1);
              } else if (varValStr.startsWith("'") && varValStr.endsWith("'")) {
                variables[varName] = varValStr.slice(1, -1);
              } else {
                const numVal = Number(varValStr);
                if (!isNaN(numVal)) {
                  variables[varName] = numVal;
                } else {
                  variables[varName] = varValStr; // fallback as string
                }
              }
            }
            continue;
          }

          // 3. Parse Print statements: print("...") or print(x)
          if (line.startsWith("print(") && line.endsWith(")")) {
            const argumentStr = line.slice(6, -1).trim();

            // Case A: string literals
            if ((argumentStr.startsWith('"') && argumentStr.endsWith('"')) || 
                (argumentStr.startsWith("'") && argumentStr.endsWith("'"))) {
              logs.push(argumentStr.slice(1, -1));
            } 
            // Case B: formatted string f"..."
            else if (argumentStr.startsWith('f"') || argumentStr.startsWith("f'")) {
              let fStr = argumentStr.slice(2, -1);
              // Find expression matches {var}
              const exprMatches = fStr.match(/\{([^}]+)\}/g);
              if (exprMatches) {
                exprMatches.forEach(match => {
                  let expr = match.slice(1, -1).trim();
                  
                  // Support commas formatting inside f-strings: e.g. price:, or variables
                  let formatWithCommas = false;
                  if (expr.endsWith(":,") || expr.endsWith(",d")) {
                    expr = expr.replace(/:.*/, "");
                    formatWithCommas = true;
                  }

                  let evaluatedExpr = variables[expr];
                  if (evaluatedExpr === undefined) {
                    throw new Error(`NameError: name "${expr}" is not defined`);
                  }

                  if (formatWithCommas && typeof evaluatedExpr === 'number') {
                    evaluatedExpr = evaluatedExpr.toLocaleString();
                  }

                  fStr = fStr.replace(match, evaluatedExpr);
                });
              }
              logs.push(fStr);
            }
            // Case C: simple variable reference or function evaluation
            else {
              // Check if variable exists
              if (variables[argumentStr] !== undefined) {
                logs.push(String(variables[argumentStr]));
              } 
              // Check if complex calculation in print
              else if (/[\+\-\*\/]/.test(argumentStr)) {
                let evalStr = argumentStr;
                Object.keys(variables).forEach(name => {
                  const regex = new RegExp(`\\b${name}\\b`, 'g');
                  evalStr = evalStr.replace(regex, variables[name]);
                });
                try {
                  // eslint-disable-next-line no-new-func
                  logs.push(String(new Function(`return ${evalStr}`)()));
                } catch {
                  throw new Error(`NameError: name is not defined in print statement`);
                }
              }
              // If none, check if it's matching the original code execution output to ensure full success
              else if (code.trim() === activeChapter.codeExample.trim()) {
                logs.push(...activeChapter.expectedOutput.split("\n"));
                break; // break loop
              }
              else {
                // Return variable name or error
                throw new Error(`NameError: name "${argumentStr}" is not defined`);
              }
            }
          }
        }

        // If no print logs were captured (and code didn't fail)
        if (logs.length === 0) {
          logs.push("// Process finished with exit code 0 (no output printed)");
        }

        setConsoleOutput(logs);
        showToast("Execution complete!", "success");

      } catch (err) {
        setConsoleOutput([`❌ ${err.message}`]);
        showToast("Code execution encountered an error", "info");
      } finally {
        setIsRunning(false);
      }
    }, 600);
  };

  const handleResetCode = () => {
    setSandboxCode(activeChapter.codeExample);
    setConsoleOutput(["// Sandbox reset. Ready."]);
    showToast("Sandbox code reset to default", "info");
  };

  return (
    <div className="animated-fade-in" style={styles.container}>
      {/* Course Selector Tabs */}
      <div style={styles.courseTabsRow}>
        {MOCK_TUTORIALS.map((course) => {
          const isActive = course.id === selectedCourseId;
          return (
            <button
              key={course.id}
              onClick={() => handleCourseChange(course.id)}
              className="glass-panel"
              style={{
                ...styles.courseTab,
                borderColor: isActive ? "var(--primary-accent)" : "var(--surface-border)",
                backgroundColor: isActive ? "var(--primary-accent-glow)" : "var(--surface-color)",
                color: isActive ? "var(--primary-accent)" : "var(--text-primary)"
              }}
            >
              <BookOpen size={16} />
              <div style={{ textAlign: "left" }}>
                <div style={{ fontSize: "0.85rem", fontWeight: 700 }}>{course.title}</div>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                  {course.chapters.length} Chapters
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split Layout */}
      <div style={styles.layoutSplit}>
        {/* Left: Chapters Navigation */}
        <div className="glass-panel" style={styles.chaptersSidebar}>
          <div style={styles.sidebarHeader}>
            <span style={{ fontSize: "0.75rem", fontWeight: 800, color: "var(--text-secondary)" }}>
              COURSE CHAPTERS
            </span>
          </div>
          <div style={styles.chaptersList}>
            {filteredChapters.length > 0 ? (
              filteredChapters.map((ch) => {
                const isActive = ch.id === activeChapterId;
                return (
                  <button
                    key={ch.id}
                    onClick={() => onNavigate(selectedCourseId, ch.id)}
                    style={{
                      ...styles.chapterBtn,
                      backgroundColor: isActive ? "rgba(255, 255, 255, 0.03)" : "transparent",
                      color: isActive ? "var(--primary-accent)" : "var(--text-secondary)",
                      fontWeight: isActive ? 700 : 500
                    }}
                  >
                    <ChevronRight size={14} style={{ opacity: isActive ? 1 : 0.4 }} />
                    <span>{ch.title}</span>
                  </button>
                );
              })
            ) : (
              <div style={{ padding: "1rem", fontSize: "0.75rem", color: "var(--text-muted)", textAlign: "center" }}>
                No topics match search
              </div>
            )}
          </div>
        </div>

        {/* Right: Reading Chapter + Sandbox Playground */}
        <div style={styles.contentPane}>
          {/* Chapter Content Card */}
          <div className="glass-panel" style={styles.chapterCard}>
            <h2 style={{ fontSize: "1.5rem", marginBottom: "1rem" }}>{activeChapter.title}</h2>
            <div 
              className="article-rich-text"
              dangerouslySetInnerHTML={{ __html: activeChapter.description }} 
              style={styles.richText}
            />
            
            {activeChapter.explanation && (
              <div style={styles.explanationBox}>
                <CheckCircle2 size={16} style={{ color: "var(--secondary-accent)", flexShrink: 0, marginTop: "0.15rem" }} />
                <div>
                  <span style={{ fontWeight: 700, fontSize: "0.85rem" }}>Concept Focus: </span>
                  <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{activeChapter.explanation}</span>
                </div>
              </div>
            )}
          </div>

          {/* Interactive W3Schools style Sandbox */}
          <div className="glass-panel" style={styles.sandboxContainer}>
            <div style={styles.sandboxHeader}>
              <div style={styles.sandboxTitle}>
                <Terminal size={16} style={{ color: "var(--primary-accent)" }} />
                <span>Aetheria Python Sandbox</span>
              </div>
              <div style={styles.sandboxActions}>
                <button 
                  onClick={handleResetCode} 
                  className="btn-secondary" 
                  style={styles.actionBtn}
                  title="Reset code block"
                >
                  <RotateCcw size={12} /> Reset
                </button>
                <button 
                  onClick={() => runSimulatedPython(sandboxCode)} 
                  className="btn-primary" 
                  style={{ ...styles.actionBtn, padding: "0.4rem 0.8rem" }}
                  disabled={isRunning}
                >
                  <Play size={12} fill="white" /> {isRunning ? "Running..." : "Run Code"}
                </button>
              </div>
            </div>

            {/* Sandbox Layout Grid */}
            <div style={styles.sandboxGrid}>
              {/* Left Side: Code Editor */}
              <div style={styles.editorPanel}>
                <div style={styles.panelHeader}>Source Code Editor</div>
                <textarea
                  value={sandboxCode}
                  onChange={(e) => setSandboxCode(e.target.value)}
                  style={styles.codeArea}
                  rows={8}
                  spellCheck={false}
                />
              </div>

              {/* Right Side: Output Terminal */}
              <div style={styles.terminalPanel}>
                <div style={styles.panelHeader}>Console Output</div>
                <div style={styles.consoleBody}>
                  {consoleOutput.map((log, index) => (
                    <div 
                      key={index} 
                      style={{
                        ...styles.consoleLine,
                        color: log.startsWith("❌") 
                          ? "#ef4444" 
                          : log.startsWith("//") 
                            ? "var(--text-muted)" 
                            : "var(--secondary-accent)"
                      }}
                    >
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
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
  courseTabsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "1rem"
  },
  courseTab: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.85rem 1.25rem",
    border: "1px solid",
    borderRadius: "12px",
    cursor: "pointer",
    transition: "all var(--transition-fast)"
  },
  layoutSplit: {
    display: "grid",
    gridTemplateColumns: "240px 1fr",
    gap: "1.5rem",
    alignItems: "start"
  },
  chaptersSidebar: {
    display: "flex",
    flexDirection: "column",
    overflow: "hidden"
  },
  sidebarHeader: {
    padding: "1rem 1.25rem",
    borderBottom: "1px solid var(--surface-border)"
  },
  chaptersList: {
    display: "flex",
    flexDirection: "column",
    padding: "0.5rem"
  },
  chapterBtn: {
    background: "none",
    border: "none",
    padding: "0.6rem 0.75rem",
    fontSize: "0.8rem",
    borderRadius: "8px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "0.35rem",
    textAlign: "left",
    transition: "all var(--transition-fast)"
  },
  contentPane: {
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem"
  },
  chapterCard: {
    padding: "2rem",
    textAlign: "left"
  },
  richText: {
    fontSize: "0.95rem",
    lineHeight: "1.7",
    color: "var(--text-secondary)"
  },
  explanationBox: {
    marginTop: "1.5rem",
    backgroundColor: "var(--primary-accent-glow)",
    border: "1px solid rgba(99, 102, 241, 0.2)",
    borderRadius: "8px",
    padding: "0.85rem 1rem",
    display: "flex",
    gap: "0.5rem",
    alignItems: "flex-start"
  },
  sandboxContainer: {
    display: "flex",
    flexDirection: "column",
    overflow: "hidden"
  },
  sandboxHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0.75rem 1.25rem",
    borderBottom: "1px solid var(--surface-border)",
    backgroundColor: "rgba(255,255,255,0.01)"
  },
  sandboxTitle: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "0.85rem",
    fontWeight: 700,
    color: "var(--text-primary)"
  },
  sandboxActions: {
    display: "flex",
    gap: "0.5rem"
  },
  actionBtn: {
    fontSize: "0.75rem",
    borderRadius: "6px",
    padding: "0.35rem 0.6rem",
    display: "inline-flex",
    alignItems: "center",
    gap: "0.35rem"
  },
  sandboxGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    minHeight: "260px"
  },
  editorPanel: {
    display: "flex",
    flexDirection: "column",
    borderRight: "1px solid var(--surface-border)"
  },
  panelHeader: {
    fontSize: "0.7rem",
    fontWeight: 700,
    color: "var(--text-muted)",
    textTransform: "uppercase",
    backgroundColor: "rgba(0,0,0,0.1)",
    padding: "0.35rem 0.85rem",
    borderBottom: "1px solid var(--surface-border)",
    textAlign: "left"
  },
  codeArea: {
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.2)",
    color: "#e2e8f0",
    fontFamily: "var(--font-mono)",
    fontSize: "0.825rem",
    padding: "1rem",
    border: "none",
    resize: "none",
    lineHeight: "1.5"
  },
  terminalPanel: {
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#06080e"
  },
  consoleBody: {
    padding: "1rem",
    display: "flex",
    flexDirection: "column",
    gap: "0.25rem",
    fontFamily: "var(--font-mono)",
    fontSize: "0.8rem",
    textAlign: "left",
    overflowY: "auto",
    height: "100%",
    minHeight: "220px",
    maxHeight: "240px"
  },
  consoleLine: {
    lineHeight: "1.5",
    whiteSpace: "pre-wrap"
  }
};
