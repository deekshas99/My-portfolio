import { supabase } from "../stillworld/lib/data";

/* Comments on mind map threads.
   With Supabase configured they live in the `thread_comments` table — see
   supabase/subscribers.sql. Anyone can post and read; you can hide one by
   setting `hidden` to true in the Supabase dashboard. Without Supabase they
   are kept in this browser only, so the box still works in a local preview. */

const LOCAL_KEY = "mindmap:comments:v1";
export const commentsAreLocal = !supabase;
export const COMMENT_MAX = 1000;

function readLocal() {
  try {
    const all = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
    return Array.isArray(all) ? all : [];
  } catch {
    return [];
  }
}

export async function listComments(threadId) {
  if (!supabase) {
    return readLocal()
      .filter((c) => c.thread_id === threadId)
      .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }
  const { data, error } = await supabase
    .from("thread_comments")
    .select("id, name, body, created_at")
    .eq("thread_id", threadId)
    .eq("hidden", false)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error("Couldn't load comments just now.");
  return data || [];
}

export async function addComment(threadId, name, body, honeypot = "") {
  const cleanName = String(name || "").trim().slice(0, 80);
  const cleanBody = String(body || "").trim();
  if (!cleanName) throw new Error("Add your name so I know who's talking.");
  if (!cleanBody) throw new Error("Write something first.");
  if (cleanBody.length > COMMENT_MAX) throw new Error(`Keep it under ${COMMENT_MAX} characters.`);
  const comment = { thread_id: threadId, name: cleanName, body: cleanBody, created_at: new Date().toISOString() };
  if (honeypot) return { ...comment, id: "bot" }; // bots fill the hidden field; pretend it worked

  if (!supabase) {
    const all = readLocal();
    const saved = { ...comment, id: `local-${Date.now()}` };
    all.push(saved);
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(all));
    } catch {
      /* storage blocked: shown for this visit only */
    }
    return saved;
  }

  const { error } = await supabase.from("thread_comments").insert({ thread_id: threadId, name: cleanName, body: cleanBody });
  if (error) throw new Error("Couldn't post that just now. Please try again shortly.");
  return { ...comment, id: `new-${Date.now()}` };
}
