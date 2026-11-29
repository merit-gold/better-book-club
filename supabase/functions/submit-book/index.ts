import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("SITE_URL") ?? "https://betterbookclub.org",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const clean = (v: FormDataEntryValue | null, max = 5000) =>
  String(v ?? "").trim().slice(0, max);

const validUrl = (value: string) => {
  if (!value) return null;
  const url = new URL(value);
  if (!["https:", "http:"].includes(url.protocol)) throw new Error("Please provide a valid website link.");
  return url.toString();
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const siteUrl = Deno.env.get("SITE_URL");
  const turnstileSecret = Deno.env.get("TURNSTILE_SECRET_KEY");
  if (!supabaseUrl || !serviceKey || !siteUrl || !turnstileSecret) {
    return json({ error: "The secure submission service is not configured yet. Please try again later." }, 503);
  }

  try {
    const form = await req.formData();
    // Fail closed until the site has a verified anti-bot token.
    const captchaToken = clean(form.get("captcha_token"), 4096);
    if (!captchaToken) return json({ error: "Please complete the security check before submitting." }, 400);
    const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "";
    const captcha = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: turnstileSecret, response: captchaToken, ...(ip ? { remoteip: ip } : {}) }),
    });
    const captchaResult = await captcha.json();
    if (!captchaResult.success) return json({ error: "The security check could not be verified. Please try again." }, 400);

    const authorName = clean(form.get("author_name"), 200);
    const email = clean(form.get("email"), 320).toLowerCase();
    const title = clean(form.get("book_title"), 240);
    const synopsis = clean(form.get("synopsis"), 5000);
    const genre = clean(form.get("genre"), 80);
    const bookUrl = validUrl(clean(form.get("book_url"), 2048));
    const authorWebsite = validUrl(clean(form.get("author_website_url"), 2048));
    const note = clean(form.get("author_note"), 2000);
    const accountConsent = clean(form.get("account_consent"), 10) === "yes";
    const honeypot = clean(form.get("website_confirm"), 200);
    if (honeypot) return json({ message: "Thank you. Your submission has been received." });
    if (!authorName || !email || !title || !synopsis || !genre || !bookUrl || !accountConsent) {
      return json({ error: "Please complete all required fields and accept the author account invitation." }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Please enter a valid email address." }, 400);

    const cover = form.get("cover");
    if (!(cover instanceof File) || !cover.size || cover.size > 5 * 1024 * 1024) {
      return json({ error: "Please upload a book cover image no larger than 5 MB." }, 400);
    }
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(cover.type)) return json({ error: "Cover files must be JPG, PNG or WebP." }, 400);

    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
    let authUserId: string | null = null;
    let invitationSent = false;
    const bearer = req.headers.get("authorization");
    if (bearer?.startsWith("Bearer ")) {
      const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY") ?? "", {
        global: { headers: { Authorization: bearer } }, auth: { persistSession: false },
      });
      const { data: { user }, error } = await userClient.auth.getUser();
      if (error || !user?.email || user.email.toLowerCase() !== email || !user.email_confirmed_at) {
        return json({ error: "Please sign in with the verified email address you are submitting from." }, 401);
      }
      authUserId = user.id;
    }

    let authorId: string;
    const { data: existing } = await admin.from("authors").select("id,auth_user_id").ilike("email", email).maybeSingle();
    if (existing?.auth_user_id && existing.auth_user_id !== authUserId) {
      return json({ error: "An author account already exists for this email. Please sign in to submit another book." }, 409);
    }
    if (existing && !authUserId) {
      return json({ error: "An author profile already exists for this email. Please sign in to submit another book." }, 409);
    }
    if (existing && authUserId) {
      authorId = existing.id;
    } else {
      if (!authUserId) {
        const { data: invite, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
          redirectTo: siteUrl + "/pages/author-portal.html",
          data: { author_name: authorName, account_type: "bbc_author" },
        });
        if (inviteError || !invite.user) throw inviteError ?? new Error("The account invitation could not be created.");
        authUserId = invite.user.id;
        invitationSent = true;
      }
      const { data: author, error: authorError } = await admin.from("authors").insert({
        display_name: authorName, email, website_url: authorWebsite, auth_user_id: authUserId,
      }).select("id").single();
      if (authorError || !author) throw authorError ?? new Error("The author profile could not be created.");
      authorId = author.id;
    }

    const extension = cover.type === "image/png" ? "png" : cover.type === "image/webp" ? "webp" : "jpg";
    const coverPath = authorId + "/" + crypto.randomUUID() + "." + extension;
    const { error: uploadError } = await admin.storage.from("submission-covers").upload(coverPath, cover, {
      contentType: cover.type, upsert: false,
    });
    if (uploadError) throw uploadError;

    const { data: submission, error: submissionError } = await admin.from("book_submissions").insert({
      author_id: authorId, submitter_name: authorName, submitter_email: email,
      author_name: authorName, book_title: title, book_description: synopsis,
      genre, book_url: bookUrl, author_website_url: authorWebsite, cover_storage_path: coverPath,
      consent_to_contact: false, author_note: note || null, account_creation_consent_at: new Date().toISOString(),
      account_invite_sent_at: invitationSent ? new Date().toISOString() : null,
    }).select("id").single();
    if (submissionError || !submission) {
      await admin.storage.from("submission-covers").remove([coverPath]);
      throw submissionError ?? new Error("The submission could not be saved.");
    }
    return json({ message: "Your book has been submitted. Check your email for the secure author account invitation.", submission_id: submission.id });
  } catch (error) {
    console.error("submit-book:", error);
    return json({ error: error instanceof Error ? error.message : "Your submission could not be completed." }, 400);
  }
});
