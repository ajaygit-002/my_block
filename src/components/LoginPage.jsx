import React, { useState } from "react";
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, User, Check } from "lucide-react";
import { registerUser, loginUser, getAuthMode } from "../firebase";

export default function LoginPage({ onLogin, showToast }) {
  const [formMode, setFormMode] = useState("signin"); // "signin" or "signup"
  
  // Input fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [displayName, setDisplayName] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [errors, setErrors] = useState({});

  const toggleFormMode = () => {
    setFormMode(formMode === "signin" ? "signup" : "signin");
    setErrors({});
    setPassword("");
    setConfirmPassword("");
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};

    // Validate email
    if (!email.trim()) {
      newErrors.email = "Username or Email is required";
    }

    // Sign Up validations
    if (formMode === "signup") {
      if (!displayName.trim()) {
        newErrors.displayName = "Name is required";
      }
      if (password.length < 6) {
        newErrors.password = "Password must be at least 6 characters";
      }
      if (password !== confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    } else {
      // Sign In validations
      if (password.length < 6) {
        newErrors.password = "Password must be at least 6 characters";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      showToast("Please fix the validation errors", "info");
      return;
    }

    setErrors({});
    setLoading(true);
    let willUnlock = false;

    try {
      if (formMode === "signup") {
        // Register user via Firebase / Emulator
        await registerUser(email, password, displayName);
        showToast("Account created successfully! Please sign in. ✨", "success");
        setFormMode("signin");
        setPassword("");
        setConfirmPassword("");
        setDisplayName("");
      } else {
        // Login user via Firebase / Emulator
        const user = await loginUser(email, password);
        willUnlock = true;
        setIsUnlocking(true);
        showToast(`Access Granted. Welcome, ${user.displayName}! ✨`, "success");
        setTimeout(() => {
          onLogin(user, rememberMe);
        }, 1600); // Wait for the 3D unlock and portal gateway animations to complete
      }
    } catch (err) {
      console.warn("Auth operation failed:", err.message);
      const errMsg = err.message || "";
      const tempErrors = {};

      if (errMsg.includes("email-already-in-use")) {
        tempErrors.email = "This email is already registered";
        showToast("Email already registered", "info");
      } else if (errMsg.includes("user-not-found")) {
        tempErrors.email = "Account not found";
        showToast("No account found with this email", "info");
      } else if (errMsg.includes("wrong-password") || errMsg.includes("invalid-credential")) {
        tempErrors.password = "Incorrect password";
        showToast("Incorrect credentials entered", "info");
      } else {
        showToast(`Authentication Error: ${errMsg}`, "info");
      }
      setErrors(tempErrors);
    } finally {
      if (!willUnlock) {
        setLoading(false);
      }
    }
  };

  const isEmulator = getAuthMode() === "emulator";

  return (
    <div style={styles.container}>
      {/* Dynamic Animated Background Orbs */}
      <div style={{ ...styles.orb, ...styles.orb1 }} />
      <div style={{ ...styles.orb, ...styles.orb2 }} />
      <div style={{ ...styles.orb, ...styles.orb3 }} />

      {/* Futuristic 3D Portal Gateway when transitioning */}
      {isUnlocking && (
        <div className="portal-gateway-overlay">
          <div className="portal-grid-3d" />
          <div className="portal-ring portal-ring-1" />
          <div className="portal-ring portal-ring-2" />
          <div className="portal-ring portal-ring-3" />
        </div>
      )}

      {/* Login Card */}
      <div 
        className={`glass-panel animated-fade-in ${isUnlocking ? "is-unlocking-card" : ""}`} 
        style={styles.card}
      >
        {/* Brand Header */}
        <div style={styles.header}>
          <div style={styles.brand}>
            <span style={styles.logoIcon}>✨</span>
            <span className="gradient-text" style={styles.logoText}>Aetheria</span>
          </div>
          <p style={styles.subtitle}>
            {formMode === "signin" 
              ? "Enter credentials to access the tech & learning portal" 
              : "Register an account to store bookmarks and track stats"}
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleFormSubmit} style={styles.form}>
          {/* Display Name field (Sign Up only) */}
          {formMode === "signup" && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Full Name</label>
              <div style={styles.inputContainer}>
                <User size={16} style={styles.inputIcon} />
                <input
                  type="text"
                  placeholder="e.g., Sarah Chen"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  style={{
                    ...styles.input,
                    borderColor: errors.displayName ? "#ef4444" : "var(--surface-border)"
                  }}
                  disabled={loading || isUnlocking}
                />
              </div>
              {errors.displayName && <span style={styles.errorText}>{errors.displayName}</span>}
            </div>
          )}

          {/* Email / Username field */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Username or Email</label>
            <div style={styles.inputContainer}>
              <Mail size={16} style={styles.inputIcon} />
              <input
                type="text"
                placeholder="e.g., admin@aetheria.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  ...styles.input,
                  borderColor: errors.email ? "#ef4444" : "var(--surface-border)"
                }}
                disabled={loading || isUnlocking}
              />
            </div>
            {errors.email && <span style={styles.errorText}>{errors.email}</span>}
          </div>

          {/* Password field */}
          <div style={styles.formGroup}>
            <div style={styles.labelRow}>
              <label style={styles.label}>Password</label>
              {formMode === "signin" && (
                <a href="#/login" onClick={(e) => { e.preventDefault(); showToast("Password hint: enter any 6+ char password!", "info"); }} style={styles.forgotBtn}>
                  Forgot?
                </a>
              )}
            </div>
            <div style={styles.inputContainer}>
              <Lock size={16} style={styles.inputIcon} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  ...styles.input,
                  borderColor: errors.password ? "#ef4444" : "var(--surface-border)"
                }}
                disabled={loading || isUnlocking}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
                disabled={loading || isUnlocking}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <span style={styles.errorText}>{errors.password}</span>}
          </div>

          {/* Confirm Password field (Sign Up only) */}
          {formMode === "signup" && (
            <div style={styles.formGroup}>
              <label style={styles.label}>Confirm Password</label>
              <div style={styles.inputContainer}>
                <Lock size={16} style={styles.inputIcon} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{
                    ...styles.input,
                    borderColor: errors.confirmPassword ? "#ef4444" : "var(--surface-border)"
                  }}
                  disabled={loading || isUnlocking}
                />
              </div>
              {errors.confirmPassword && <span style={styles.errorText}>{errors.confirmPassword}</span>}
            </div>
          )}

          {/* Remember Me checkbox (Sign In only) */}
          {formMode === "signin" && (
            <div style={styles.rememberRow}>
              <label style={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={styles.checkbox}
                  disabled={loading || isUnlocking}
                />
                Remember session on this device
              </label>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="btn-primary"
            style={styles.submitBtn}
            disabled={loading || isUnlocking}
          >
            {loading ? (
              <>
                <Loader2 size={16} className="spin-animation" style={{ animation: "spin 1s linear infinite" }} />
                {isUnlocking ? "Unlocking Portal..." : (formMode === "signin" ? "Authenticating..." : "Creating Account...")}
              </>
            ) : (
              <>
                {formMode === "signin" ? "Access Portal" : "Create Account"} <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Toggle Form Mode Link */}
        <div style={styles.toggleText}>
          {formMode === "signin" ? (
            <>
              New to Aetheria?{" "}
              <button onClick={toggleFormMode} style={styles.toggleLink} disabled={loading || isUnlocking}>
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button onClick={toggleFormMode} style={styles.toggleLink} disabled={loading || isUnlocking}>
                Sign in
              </button>
            </>
          )}
        </div>

        {/* Divider & Mode Banner */}
        <div style={styles.dividerRow}>
          <span style={styles.dividerLine} />
          <span style={styles.dividerText}>DATABASE STATUS</span>
          <span style={styles.dividerLine} />
        </div>

        <div style={styles.hintBox}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", marginBottom: "0.25rem" }}>
            <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: isEmulator ? "#f59e0b" : "#10b981" }} />
            <span style={{ fontWeight: 700, fontSize: "0.7rem", textTransform: "uppercase" }}>
              {isEmulator ? "Local Emulator Cache" : "Production Firebase Connected"}
            </span>
          </div>
          <span style={{ color: "var(--text-muted)", fontSize: "0.7rem" }}>
            {isEmulator 
              ? "No Firebase keys set. New accounts save dynamically to localStorage." 
              : "Registered user accounts are saved live in Firebase Cloud Store."}
          </span>
        </div>
      </div>
    </div>
  );
}

// Inline styles for the Login Page layout
const styles = {
  container: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "#060913",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 9999,
    overflowY: "auto",
    padding: "2rem 1rem",
    fontFamily: "var(--font-sans)"
  },
  orb: {
    position: "absolute",
    borderRadius: "50%",
    filter: "blur(110px)",
    opacity: 0.25,
    mixBlendMode: "screen",
    pointerEvents: "none"
  },
  orb1: {
    top: "10%",
    left: "15%",
    width: "350px",
    height: "350px",
    background: "var(--primary-accent)",
    animation: "floatOrb1 15s ease-in-out infinite alternate"
  },
  orb2: {
    bottom: "10%",
    right: "15%",
    width: "400px",
    height: "400px",
    background: "#db2777", // Pink glow
    animation: "floatOrb2 20s ease-in-out infinite alternate"
  },
  orb3: {
    top: "40%",
    right: "20%",
    width: "300px",
    height: "300px",
    background: "var(--secondary-accent)",
    animation: "floatOrb3 18s ease-in-out infinite alternate"
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "2.25rem 2rem",
    borderRadius: "20px",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.6)",
    display: "flex",
    flexDirection: "column",
    gap: "1.25rem",
    position: "relative",
    zIndex: 10,
    margin: "auto"
  },
  header: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.5rem"
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem"
  },
  logoIcon: {
    fontSize: "1.75rem"
  },
  logoText: {
    fontSize: "1.75rem",
    fontWeight: 800,
    letterSpacing: "-0.03em"
  },
  subtitle: {
    fontSize: "0.8rem",
    color: "var(--text-secondary)",
    textAlign: "center",
    lineHeight: "1.4",
    maxWidth: "280px"
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem"
  },
  formGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "0.35rem",
    alignItems: "flex-start",
    width: "100%"
  },
  labelRow: {
    display: "flex",
    justifyContent: "space-between",
    width: "100%"
  },
  label: {
    fontSize: "0.725rem",
    fontWeight: 700,
    textTransform: "uppercase",
    color: "var(--text-secondary)",
    letterSpacing: "0.05em"
  },
  forgotBtn: {
    fontSize: "0.75rem",
    color: "var(--primary-accent)",
    fontWeight: 600
  },
  inputContainer: {
    position: "relative",
    width: "100%"
  },
  inputIcon: {
    position: "absolute",
    left: "0.75rem",
    top: "50%",
    transform: "translateY(-50%)",
    color: "var(--text-muted)",
    pointerEvents: "none"
  },
  input: {
    width: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.02)",
    border: "1px solid var(--surface-border)",
    borderRadius: "10px",
    padding: "0.65rem 0.75rem 0.65rem 2.25rem",
    color: "var(--text-primary)",
    fontSize: "0.875rem",
    transition: "border-color var(--transition-fast), box-shadow var(--transition-fast)"
  },
  eyeBtn: {
    position: "absolute",
    right: "0.75rem",
    top: "50%",
    transform: "translateY(-50%)",
    background: "none",
    border: "none",
    cursor: "pointer",
    color: "var(--text-muted)",
    display: "flex",
    padding: 0
  },
  rememberRow: {
    display: "flex",
    justifyContent: "flex-start",
    width: "100%"
  },
  checkboxLabel: {
    fontSize: "0.775rem",
    color: "var(--text-secondary)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem"
  },
  checkbox: {
    cursor: "pointer",
    accentColor: "var(--primary-accent)"
  },
  submitBtn: {
    width: "100%",
    padding: "0.8rem",
    borderRadius: "10px",
    fontSize: "0.9rem",
    gap: "0.5rem"
  },
  toggleText: {
    fontSize: "0.8rem",
    color: "var(--text-secondary)",
    textAlign: "center"
  },
  toggleLink: {
    background: "none",
    border: "none",
    color: "var(--primary-accent)",
    fontWeight: 700,
    cursor: "pointer",
    padding: 0,
    fontSize: "0.8rem"
  },
  dividerRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.75rem",
    width: "100%",
    marginTop: "0.15rem"
  },
  dividerLine: {
    flex: 1,
    height: "1px",
    backgroundColor: "var(--surface-border)"
  },
  dividerText: {
    fontSize: "0.65rem",
    fontWeight: 700,
    color: "var(--text-muted)",
    letterSpacing: "0.05em"
  },
  hintBox: {
    backgroundColor: "rgba(255, 255, 255, 0.01)",
    border: "1px solid var(--surface-border)",
    padding: "0.65rem 0.75rem",
    borderRadius: "8px",
    fontSize: "0.75rem",
    color: "var(--text-secondary)",
    textAlign: "left",
    lineHeight: "1.4"
  },
  errorText: {
    color: "#ef4444",
    fontSize: "0.725rem",
    fontWeight: 500,
    marginTop: "0.1rem"
  }
};
