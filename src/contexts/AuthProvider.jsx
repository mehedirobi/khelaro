
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";

import toast from "react-hot-toast";
import { auth } from "../firebase/firebase.config";

export const AuthContext = createContext(null);

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/+$/, "");

const USER_STORAGE_KEY = "khelaro-user";
const UID_STORAGE_KEY = "khelaro-uid";

// Helpers
const normalizeEmail = (email = "") =>
  String(email).trim().toLowerCase();

const normalizeRole = (role = "user") =>
  String(role).trim().toLowerCase() || "user";

const getErrorMessage = (error, action = "login") => {
  const messages = {
    "auth/email-already-in-use":
      "This email is already registered.",

    "auth/weak-password":
      "Password should be at least 6 characters.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/invalid-credential":
      "Invalid email or password.",

    "auth/wrong-password":
      "Invalid email or password.",

    "auth/user-not-found":
      "Invalid email or password.",

    "auth/user-disabled":
      "This account has been disabled.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later.",

    "auth/network-request-failed":
      "Network error. Please check your internet connection.",

    "auth/requires-recent-login":
      "Please log in again before performing this action.",
  };

  return (
    messages[error?.code] ||
    error?.message ||
    (action === "register"
      ? "Registration failed. Please try again."
      : "Something went wrong. Please try again.")
  );
};

// Safe localStorage operations
const saveUser = (user) => {
  try {
    if (!user) return;

    localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify(user)
    );

    if (user.uid) {
      localStorage.setItem(UID_STORAGE_KEY, user.uid);
    }
  } catch (error) {
    console.warn("Unable to save user cache:", error);
  }
};

const clearStoredUser = () => {
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(UID_STORAGE_KEY);
  } catch (error) {
    console.warn("Unable to clear user cache:", error);
  }
};

const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);

  // Initial Firebase authentication restoration
  const [loading, setLoading] = useState(true);

  // Login / registration / logout operations
  const [actionLoading, setActionLoading] = useState(false);

  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);

  // Update React state and local cache together
  const setAndPersistUser = useCallback((user) => {
    if (!mountedRef.current) return null;

    if (!user) {
      setCurrentUser(null);
      clearStoredUser();
      return null;
    }

    setCurrentUser(user);
    saveUser(user);

    return user;
  }, []);

  // Fetch user profile from MongoDB
  const getMongoUser = useCallback(async (email) => {
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail) return null;

    try {
      const response = await fetch(
        `${API_URL}/users/${encodeURIComponent(normalizedEmail)}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const data = await response.json().catch(() => null);

      if (response.status === 404) {
        return null;
      }

      if (!response.ok) {
        console.error(
          "MongoDB user API error:",
          response.status,
          data?.message
        );

        return null;
      }

      const mongoUser =
        data?.user || data?.data || data;

      if (!mongoUser?.email) {
        return null;
      }

      const databaseEmail = normalizeEmail(mongoUser.email);

      if (databaseEmail !== normalizedEmail) {
        console.error("Firebase and database email mismatch.");
        return null;
      }

      return mongoUser;
    } catch (error) {
      console.error("MongoDB profile fetch failed:", error);
      return null;
    }
  }, []);

  // Combine Firebase and MongoDB user data
  const createFinalUser = useCallback(
    (firebaseUser, mongoUser = null) => {
      const email = normalizeEmail(firebaseUser?.email);

      if (!firebaseUser || !email) {
        return null;
      }

      return {
        ...(mongoUser || {}),

        // Firebase identity
        uid: firebaseUser.uid,
        email,

        // Profile information
        name:
          mongoUser?.name ||
          firebaseUser.displayName ||
          "",

        displayName:
          firebaseUser.displayName ||
          mongoUser?.name ||
          "",

        photoURL:
          mongoUser?.photoURL ||
          firebaseUser.photoURL ||
          "",

        // Role must originate from the database
        role: normalizeRole(mongoUser?.role),
      };
    },
    []
  );

  // Synchronize Firebase authentication with MongoDB
  const syncUser = useCallback(
    async (firebaseUser) => {
      const requestId = ++requestIdRef.current;

      if (!firebaseUser) {
        return setAndPersistUser(null);
      }

      const mongoUser = await getMongoUser(
        firebaseUser.email
      );

      // Ignore outdated requests
      if (
        !mountedRef.current ||
        requestId !== requestIdRef.current
      ) {
        return null;
      }

      const finalUser = createFinalUser(
        firebaseUser,
        mongoUser
      );

      if (!mongoUser) {
        console.warn(
          "Firebase account exists, but MongoDB profile was not found."
        );
      }

      return setAndPersistUser(finalUser);
    },
    [
      getMongoUser,
      createFinalUser,
      setAndPersistUser,
    ]
  );

  // Refresh current authenticated user
  const refreshUser = useCallback(async () => {
    const firebaseUser = auth.currentUser;

    if (!firebaseUser) {
      setAndPersistUser(null);
      return null;
    }

    try {
      return await syncUser(firebaseUser);
    } catch (error) {
      console.error("User refresh failed:", error);
      throw error;
    }
  }, [syncUser, setAndPersistUser]);

  // Update Firebase authentication profile
  const updateAuthProfile = useCallback(
    async (profileData = {}) => {
      const firebaseUser = auth.currentUser;

      if (!firebaseUser) {
        throw new Error("Please log in first.");
      }

      const { displayName, photoURL } = profileData;

      const updates = {};

      if (displayName !== undefined) {
        updates.displayName = displayName.trim();
      }

      if (photoURL !== undefined) {
        updates.photoURL = photoURL;
      }

      await updateProfile(firebaseUser, updates);

      const updatedUser = createFinalUser(
        firebaseUser,
        currentUser
      );

      return setAndPersistUser(updatedUser);
    },
    [
      currentUser,
      createFinalUser,
      setAndPersistUser,
    ]
  );

  // Register
  const register = useCallback(
    async (name, email, password) => {
      try {
        setActionLoading(true);

        const normalizedEmail = normalizeEmail(email);
        const normalizedName = String(name || "").trim();

        if (!normalizedName) {
          throw new Error("Please enter your full name.");
        }

        if (!normalizedEmail) {
          throw new Error("Email is required.");
        }

        if (!password || password.length < 6) {
          throw new Error(
            "Password should be at least 6 characters."
          );
        }

        const result =
          await createUserWithEmailAndPassword(
            auth,
            normalizedEmail,
            password
          );

        await updateProfile(result.user, {
          displayName: normalizedName,
        });

        // Fetch database profile if it already exists
        const mongoUser = await getMongoUser(
          normalizedEmail
        );

        const finalUser = createFinalUser(
          result.user,
          {
            ...(mongoUser || {}),
            name:
              mongoUser?.name || normalizedName,
          }
        );

        setAndPersistUser(finalUser);

        toast.success("Account created successfully!");

        return result.user;
      } catch (error) {
        console.error("Registration error:", error);

        toast.error(
          getErrorMessage(error, "register")
        );

        throw error;
      } finally {
        if (mountedRef.current) {
          setActionLoading(false);
        }
      }
    },
    [
      getMongoUser,
      createFinalUser,
      setAndPersistUser,
    ]
  );

  // Login
  const login = useCallback(
    async (email, password) => {
      try {
        setActionLoading(true);

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail) {
          throw new Error("Email is required.");
        }

        if (!password) {
          throw new Error("Password is required.");
        }

        const result =
          await signInWithEmailAndPassword(
            auth,
            normalizedEmail,
            password
          );

        // Immediately synchronize the authenticated user
        await syncUser(result.user);

        toast.success("Login successful!");

        return result.user;
      } catch (error) {
        console.error("Login error:", error);

        toast.error(
          getErrorMessage(error, "login")
        );

        throw error;
      } finally {
        if (mountedRef.current) {
          setActionLoading(false);
        }
      }
    },
    [syncUser]
  );

  // Logout
  const logout = useCallback(async () => {
    try {
      setActionLoading(true);

      // Invalidate pending profile requests
      requestIdRef.current += 1;

      await signOut(auth);

      setAndPersistUser(null);

      toast.success("Logged out successfully.");
    } catch (error) {
      console.error("Logout error:", error);

      toast.error(
        "Logout failed. Please try again."
      );

      throw error;
    } finally {
      if (mountedRef.current) {
        setActionLoading(false);
      }
    }
  }, [setAndPersistUser]);

  // Firebase authentication observer
  useEffect(() => {
    mountedRef.current = true;

    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        try {
          if (!firebaseUser) {
            requestIdRef.current += 1;
            setAndPersistUser(null);
            return;
          }

          await syncUser(firebaseUser);
        } catch (error) {
          console.error(
            "Auth state restoration failed:",
            error
          );

          if (!mountedRef.current) return;

          const fallbackUser = createFinalUser(
            firebaseUser
          );

          setAndPersistUser(fallbackUser);
        } finally {
          if (mountedRef.current) {
            setLoading(false);
          }
        }
      }
    );

    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
      unsubscribe();
    };
  }, [
    syncUser,
    createFinalUser,
    setAndPersistUser,
  ]);

  // Context value
  const authInfo = useMemo(
    () => ({
      currentUser,
      loading,
      actionLoading,

      login,
      register,
      logout,

      refreshUser,
      updateAuthProfile,
    }),
    [
      currentUser,
      loading,
      actionLoading,
      login,
      register,
      logout,
      refreshUser,
      updateAuthProfile,
    ]
  );

  return (
    <AuthContext.Provider value={authInfo}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
