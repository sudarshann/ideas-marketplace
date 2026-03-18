import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/stores/auth-store";

export async function handleLogout() {
  try {
    // 1. Server-side: clear cookies via API route
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    // Continue even if server call fails
  }

  try {
    // 2. Client-side: clear local auth state in supabase-js
    const supabase = createClient();
    await supabase.auth.signOut({ scope: "local" });
  } catch {
    // Continue even if client signout fails
  }

  // 3. Clear zustand store
  useAuthStore.getState().logout();

  // 4. Hard redirect — full page reload ensures clean state
  window.location.href = "/login";
}
