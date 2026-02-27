import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey as anonKey } from './supabase/info';

const supabaseUrl = `https://${projectId}.supabase.co`;

export const supabase = createClient(supabaseUrl, anonKey);
export const publicAnonKey = anonKey;
// IMPORTANT:
// Use the Edge Functions "functions domain" to avoid CORS issues from redirects on /functions/v1.
// Format: https://<project-ref>.functions.supabase.co/<function-name>
export const API_BASE_URL = `https://${projectId}.functions.supabase.co/make-server-8457b97f`;
