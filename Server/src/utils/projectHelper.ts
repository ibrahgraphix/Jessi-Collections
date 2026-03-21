import { supabase } from "../lib/supabase";

let cachedProjectId: string | null = null;

export async function getDefaultProjectId(): Promise<string | null> {
  if (cachedProjectId) return cachedProjectId;
  
  // Check if environment variable is likely a valid UUID and not the placeholder string
  if (process.env.PROJECT_ID && process.env.PROJECT_ID.includes('-') && process.env.PROJECT_ID !== "default_project_id") {
    cachedProjectId = process.env.PROJECT_ID;
    return cachedProjectId;
  }

  try {
    const { data, error } = await supabase.from("projects").select("id").limit(1).maybeSingle();
    if (data && data.id) {
      cachedProjectId = data.id;
      return cachedProjectId;
    }
  } catch (err) {
    console.error("Failed to fetch default project ID:", err);
  }
  
  // Extra fallback: check if there's any active project_id from env as last resort
  if (process.env.PROJECT_ID && process.env.PROJECT_ID !== "default_project_id") return process.env.PROJECT_ID;

  throw new Error("Database rejected payload: project_id is strictly required. Please insert a project into the 'projects' table, or set PROJECT_ID=valid-uuid in .env");
}
