import { createClient } from "@supabase/supabase-js";

// Remove the "/rest/v1" from the end
const supabaseUrl = "**";
const supabaseAnonKey = "**";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);