import { createClient } from '@supabase/supabase-js';

// URL dan anon key memang publik. Yang melindungi data adalah RLS (lihat supabase/migrations).
const url = import.meta.env.VITE_SUPABASE_URL || 'https://snkskyrphjxqyoxcagld.supabase.co';
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNua3NreXJwaGp4cXlveGNhZ2xkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc5OTA5ODEsImV4cCI6MjEwMzU2Njk4MX0.2AdJZ7exaVAF1ndASsVPYiMcbAvKlqQNsRXrJJrMQ5o';

export const supabase = createClient(url, anonKey);
