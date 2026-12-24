
import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";
import { authService } from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const loadProfile = async (currentUser) => {
      if (!currentUser) {
        if (mounted) setProfile(null);
        return;
      }

      try {
        const result = await authService.getProfile(currentUser.id);
        if (mounted) setProfile(result);
      } catch (error) {
        console.error("Could not load customer profile:", error.message);
        if (mounted) setProfile(null);
      }
    };

    const initialize = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) console.error(error.message);

      if (mounted) {
        setSession(data.session);
        setUser(data.session?.user ?? null);
      }

      await loadProfile(data.session?.user ?? null);

      if (mounted) setLoading(false);
    };

    initialize();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        if (!mounted) return;

        setSession(newSession);
        setUser(newSession?.user ?? null);

        if (!newSession?.user) {
          setProfile(null);
          setLoading(false);
          return;
        }

        // Defer the profile request to avoid running it inside the auth callback.
        setTimeout(() => {
          if (mounted) loadProfile(newSession.user);
        }, 0);
      }
    );

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const refreshProfile = async () => {
    if (!user) return null;
    const result = await authService.getProfile(user.id);
    setProfile(result);
    return result;
  };

  const value = {
    user,
    session,
    profile,
    loading,
    isAuthenticated: Boolean(user),
    isAdmin: profile?.role === "admin",
    signUp: authService.signUp,
    signIn: authService.signIn,
    signOut: authService.signOut,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
