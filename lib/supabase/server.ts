import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

export async function createServerClient() {
  // Credenciales hardcodeadas para evitar problemas con variables de entorno
  const supabaseUrl = "https://kbpnwxqtdhkhgcykqkij.supabase.co";
  const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImticG53eHF0ZGhraGdjeWtxa2lqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQzOTUyNjAsImV4cCI6MjA3OTk3MTI2MH0.zaUqV0hHvhHglrwhe64gXhUei9y_k5BDwnfXHC-8IMc";

  const cookieStore = await cookies();

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      storage: {
        getItem: (key: string) => {
          return cookieStore.get(key)?.value || null;
        },
        setItem: (key: string, value: string) => {
          cookieStore.set(key, value);
        },
        removeItem: (key: string) => {
          cookieStore.delete(key);
        },
      },
    },
  });
}

export async function getSession() {
  const supabase = await createServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
}
