import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile 
} from "firebase/auth";

// Check if credentials are set (ignoring default placeholder templates)
const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
const isConfigured = 
  apiKey && 
  apiKey !== "your_firebase_api_key_here" && 
  !apiKey.startsWith("your_") &&
  apiKey.trim() !== "";

let authInstance = null;
let mode = "emulator";

if (isConfigured) {
  try {
    const firebaseConfig = {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID
    };
    const app = initializeApp(firebaseConfig);
    authInstance = getAuth(app);
    mode = "production";
    console.log("🔥 Firebase Auth Initialized successfully in Production Mode!");
  } catch (err) {
    console.error("Firebase initialization failed, falling back to local emulator:", err);
    mode = "emulator";
  }
} else {
  console.log("ℹ️ No Firebase credentials detected. Operating in Local Emulator Mode.");
  mode = "emulator";
}

// --- Dynamic Unified Auth Client interface ---

export const getAuthMode = () => mode;

export const registerUser = async (email, password, displayName) => {
  const cleanEmail = email.toLowerCase().trim();

  if (mode === "production") {
    const userCredential = await createUserWithEmailAndPassword(authInstance, cleanEmail, password);
    await updateProfile(userCredential.user, { displayName });
    return {
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      displayName: userCredential.user.displayName
    };
  } else {
    // Emulator: save user list to localStorage
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem("aetheria_emulator_users") || "[]");
        const exists = users.some(u => u.email === cleanEmail);
        
        if (exists) {
          reject(new Error("auth/email-already-in-use"));
          return;
        }

        const newUser = {
          uid: `uid-emulated-${Date.now()}`,
          email: cleanEmail,
          password, // note: in production real Firebase hashes this securely
          displayName
        };

        users.push(newUser);
        localStorage.setItem("aetheria_emulator_users", JSON.stringify(users));
        resolve({
          uid: newUser.uid,
          email: newUser.email,
          displayName: newUser.displayName
        });
      }, 800);
    });
  }
};

export const loginUser = async (email, password) => {
  const cleanEmail = email.toLowerCase().trim();

  if (mode === "production") {
    const userCredential = await signInWithEmailAndPassword(authInstance, cleanEmail, password);
    return {
      uid: userCredential.user.uid,
      email: userCredential.user.email,
      displayName: userCredential.user.displayName || cleanEmail.split("@")[0]
    };
  } else {
    // Emulator: check local registry
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem("aetheria_emulator_users") || "[]");
        const found = users.find(u => u.email === cleanEmail);

        if (!found) {
          reject(new Error("auth/user-not-found"));
          return;
        }

        if (found.password !== password) {
          reject(new Error("auth/wrong-password"));
          return;
        }

        resolve({
          uid: found.uid,
          email: found.email,
          displayName: found.displayName || found.email.split("@")[0]
        });
      }, 800);
    });
  }
};

export const signOutUser = async () => {
  if (mode === "production") {
    await signOut(authInstance);
  }
  return true;
};
