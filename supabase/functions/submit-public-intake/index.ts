import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigins = () => new Set(
  [Deno.env.get("SITE_URL") ?? "", Deno.env.get("ALLOWED_ORIGINS") ?? ""]
    .flatMap((value) => value.split(","))
    .map((value) => value.trim().replace(/\/$/, ""))
    .filter(Boolean)
);

const cors = (req: Request) => {
  const origin = req.headers.get("origin");
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins().has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
};

const respond = (req: Request, body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors(req), "Content-Type": "application/json" },
  });

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const emailIsValid = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (origin && !allowedOrigins().has(origin)) {
    return new Response("Origin not allowed.", { status: 403, headers: cors(req) });
  }
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return respond(req, { error: "Method not allowed." }, 405);

  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > 20000) return respond(req, { error: "This message is too long to submit." }, 413);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const secretKeys = (() => {
    try { return JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}"); } catch { return {}; }
  })();
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? secretKeys.default ?? "";
  const siteUrlValue = Deno.env.get("SITE_URL");
  const turnstileSecret = Deno.env.get("TURNSTILE_SECRET_KEY");
  if (!supabaseUrl || !serviceKey || !siteUrlValue || !turnstileSecret) {
    return respond(req, { error: "The secure form service is not configured yet. Please try again later." }, 503);
  }

  try {
    const payload = await req.json();
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return respond(req, { error: "Please check the form and try again." }, 400);
    }

    const captchaToken = text(payload.captcha_token, 4096);
    if (!captchaToken) return respond(req, { error: "Please complete the security check." }, 400);

    const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: turnstileSecret, response: captchaToken }),
    });
    if (!verify.ok) return respond(req, { error: "The security check is temporarily unavailable." }, 503);

    const captcha = await verify.json();
    const expectedHost = new URL(siteUrlValue).hostname;
    const localTest = Deno.env.get("TURNSTILE_TEST_MODE") === "true" &&
      ["localhost", "127.0.0.1"].includes(expectedHost) && captcha.hostname === "example.com";
    if (!captcha.success || (captcha.hostname !== expectedHost && !localTest)) {
      return respond(req, { error: "The security check could not be verified. Please try again." }, 400);
    }

    // Honeypot responses intentionally look successful but are never stored.
    if (text(payload.website_confirm, 200)) {
      return respond(req, { message: "Thank you. Your message has been received." });
    }

    const fullName = text(payload.full_name, 160);
    const email = text(payload.email, 320).toLowerCase();
    if (fullName.length < 2 || !emailIsValid(email) || payload.consent !== true) {
      return respond(req, { error: "Please complete the required fields and confirm the privacy notice." }, 400);
    }

    const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
    const cutoff = new Date(Date.now() - 10 * 60 * 1000).toISOString();

    if (payload.form_type === "reader") {
      const allowed = new Set(["founding_readers", "beta_reading", "arc"]);
      const interests = Array.isArray(payload.interests)
        ? [...new Set(payload.interests.filter((item: unknown) => typeof item === "string" && allowed.has(item)))]
        : [];
      if (!interests.length) return respond(req, { error: "Choose at least one reader opportunity." }, 400);

      const { data: recent, error: recentError } = await admin
        .from("reader_applications").select("id").eq("email", email)
        .gte("created_at", cutoff).limit(1);
      if (recentError) throw recentError;
      if (recent?.length) {
        return respond(req, { message: "Thank you. We already have a recent expression of interest from this email address." });
      }

      const { error } = await admin.from("reader_applications").insert({
        full_name: fullName,
        email,
        country: text(payload.country, 100) || null,
        interests,
        reading_preferences: text(payload.reading_preferences, 1200) || null,
        note: text(payload.note, 2000) || null,
        consent_at: new Date().toISOString(),
      });
      if (error) throw error;
      return respond(req, { message: "Thank you for your interest. Your details have been sent privately to the BBC team. This is not acceptance into a reader programme; we will share details when opportunities are ready." });
    }

    if (payload.form_type === "contact") {
      const topics = new Set(["general", "book_information", "author_enquiry", "reader_enquiry", "correction_copyright", "privacy_request", "other"]);
      const topic = text(payload.topic, 40);
      const subject = text(payload.subject, 160);
      const message = text(payload.message, 5000);
      if (!topics.has(topic) || subject.length < 3 || message.length < 10) {
        return respond(req, { error: "Please choose a topic and provide a subject and message." }, 400);
      }
      const { count, error: rateError } = await admin.from("contact_messages")
        .select("id", { count: "exact", head: true }).eq("email", email).gte("created_at", cutoff);
      if (rateError) throw rateError;
      if ((count ?? 0) >= 3) {
        return respond(req, { error: "Please wait a few minutes before sending another message." }, 429);
      }

      const { error } = await admin.from("contact_messages").insert({
        full_name: fullName,
        email,
        topic,
        subject,
        message,
        consent_at: new Date().toISOString(),
      });
      if (error) throw error;
      return respond(req, { message: "Thank you. Your message has been received privately by the BBC team. We have not sent an email notification, but the team can review it in the admin area." });
    }

    return respond(req, { error: "Unknown form type." }, 400);
  } catch (error) {
    console.error("Public intake submission failed:", error instanceof Error ? error.message : "Unknown error");
    return respond(req, { error: "We couldn't save your submission just now. Please try again shortly." }, 500);
  }
});