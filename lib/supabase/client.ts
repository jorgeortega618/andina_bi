import { createClient } from "@supabase/supabase-js";

// Credenciales de Supabase hardcodeadas como fallback
const supabaseUrl = "https://kbpnwxqtdhkhgcykqkij.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImticG53eHF0ZGhraGdjeWtxa2lqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQzOTUyNjAsImV4cCI6MjA3OTk3MTI2MH0.zaUqV0hHvhHglrwhe64gXhUei9y_k5BDwnfXHC-8IMc";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: 'supabase.auth.token',
  },
});
