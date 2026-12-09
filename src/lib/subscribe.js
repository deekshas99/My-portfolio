import { supabase } from "../stillworld/lib/data";

/* Email sign-ups for portfolio updates.
   With Supabase configured (VITE_SUPABASE_URL + key) sign-ups go into the
   `subscribers` table — see supabase/subscribers.sql. Without it they are
   kept in this browser only, so the form still works in a local preview.
   Sending the update emails is not wired up yet. */

const LOCAL_KEY = "mindmap:subscribers:v1";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const subscribeIsLocal = !supabase;

export function validEmail(value) {
  const email = value.trim().toLowerCase();
  return email.length <= 254 && EMAIL.test(email) ? email : null;
}

/* name and role are optional extras saved beside the email */
export async function subscribe(value, honeypot = "", details = {}) {
  const email = validEmail(value);
  if (!email) throw new Error("That email doesn't look right. Check it and try again.");
  if (honeypot) return; // bots fill the hidden field; pretend it worked
  const name = String(details.name || "").trim().slice(0, 80) || null;
  const role = String(details.role || "").trim().slice(0, 40) || null;

  if (!supabase) {
    let list = [];
    try {
      list = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
      if (!Array.isArray(list)) list = [];
    } catch {
      list = [];
    }
    list = list.filter((it) => (typeof it === "string" ? it : it.email) !== email);
    list.push({ email, name, role });
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
    } catch {
      /* storage blocked: nothing else to do in a local preview */
    }
    return;
  }

  const { error } = await supabase.from("subscribers").insert({ email, name, role });
  // 23505 = already subscribed; treat it as success and don't reveal it
  if (error && error.code !== "23505") {
    throw new Error("Couldn't sign you up just now. Please try again shortly.");
  }
}
