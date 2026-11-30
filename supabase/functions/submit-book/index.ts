import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const allowedOrigins = () => {
  const configured = [Deno.env.get("SITE_URL") ?? "", Deno.env.get("ALLOWED_ORIGINS") ?? ""]
    .flatMap((value) => value.split(","))
    .map((value) => value.trim().replace(/\/$/, ""))
    .filter(Boolean);
  return new Set(configured);
};

const corsHeaders = (req: Request) => {
  const origin = req.headers.get("origin");
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (origin && allowedOrigins().has(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
};

const json = (req: Request, body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(req), "Content-Type": "application/json" },
  });

const clean = (value: FormDataEntryValue | null, max = 5000) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const validUrl = (value: string) => {
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Please provide a valid website link.");
  }
  if (!["https:", "http:"].includes(url.protocol)) {
    throw new Error("Please provide a valid website link.");
  }
  return url.toString();
};

const hasValidImageSignature = async (file: File) => {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
  const isWebp = bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  return isJpeg || isPng || isWebp;
};

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (origin && !allowedOrigins().has(origin)) {
    return new Response("Origin not allowed.", { status: 403, headers: corsHeaders(req) });
  }
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(req) });
  if (req.method !== "POST") return json(req, { error: "Method not allowed." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const secretKeys = (() => {
    try {
      return JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
    } catch {
      return {};
    }
  })();
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? secretKeys.default ?? "";
  const siteUrlValue = Deno.env.get("SITE_URL");
  const turnstileSecret = Deno.env.get("TURNSTILE_SECRET_KEY");
  if (!supabaseUrl || !serviceKey || !siteUrlValue || !turnstileSecret) {
    return json(req, { error: "The secure submission service is not configured yet. Please try again later." }, 503);
  }

  let admin: ReturnType<typeof createClient> | null = null;
  let createdAuthorId: string | null = null;
  let uploadedCoverPath: string | null = null;
  let submissionSaved = false;

  try {
    const requestOrigin = req.headers.get("origin");
    const siteUrl = requestOrigin && allowedOrigins().has(requestOrigin) ? requestOrigin : new URL(siteUrlValue).origin;
    const expectedHostname = new URL(siteUrl).hostname;
    const form = await req.formData();

    const captchaToken = clean(form.get("captcha_token"), 4096);
    if (!captchaToken) {
      return json(req, { error: "Please complete the security check before submitting." }, 400);
    }

    const captchaResponse = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: turnstileSecret, response: captchaToken }),
    });
    if (!captchaResponse.ok) {
      return json(req, { error: "The security check is temporarily unavailable. Please try again." }, 503);
    }
    const captchaResult = await captchaResponse.json();
    const isLocalHost = expectedHostname === "localhost" || expectedHostname === "127.0.0.1";
    const isDocumentedLocalTestResponse =
      Deno.env.get("TURNSTILE_TEST_MODE") === "true" &&
      isLocalHost &&
      captchaResult.hostname === "example.com";
    if (!captchaResult.success || (captchaResult.hostname !== expectedHostname && !isDocumentedLocalTestResponse)) {
      return json(req, { error: "The security check could not be verified for this website. Please try again." }, 400);
    }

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

    if (honeypot) {
      return json(req, { message: "Thank you. Your submission has been received." });
    }
    if (!authorName || !email || !title || !synopsis || !genre || !bookUrl) {
      return json(req, { error: "Please complete all required fields before submitting your book." }, 400);
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json(req, { error: "Please enter a valid email address." }, 400);
    }

    const cover = form.get("cover");
    if (!(cover instanceof File) || !cover.size || cover.size > 5 * 1024 * 1024) {
      return json(req, { error: "Please upload a book cover image no larger than 5 MB." }, 400);
    }
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(cover.type) || !(await hasValidImageSignature(cover))) {
      return json(req, { error: "Cover files must be valid JPG, PNG or WebP images." }, 400);
    }

    admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
    let authUserId: string | null = null;
    const bearer = req.headers.get("authorization");
    if (bearer?.startsWith("Bearer ")) {
      const publishableKeys = (() => {
        try {
          return JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}");
        } catch {
          return {};
        }
      })();
      const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ??
        Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ??
        publishableKeys.default ??
        "";
      if (!anonKey) {
        return json(req, { error: "The secure submission service is not fully configured. Please try again later." }, 503);
      }
      const userClient = createClient(supabaseUrl, anonKey, {
        global: { headers: { Authorization: bearer } },
        auth: { persistSession: false },
      });
      const { data: { user }, error } = await userClient.auth.getUser();

      // The public submission form can be opened while another author account is
      // still signed in in this browser. A session for a different email must not
      // block a new author submission: ignore it and use the guest invitation flow.
      // Only attach an account when the verified session email matches the form.
      if (!error && user?.email && user.email.toLowerCase() === email) {
        if (!user.email_confirmed_at) {
          return json(req, { error: "Please verify this email address before submitting from your author account." }, 401);
        }
        authUserId = user.id;
      }
    }

    const { data: matches, error: lookupError } = await admin
      .from("authors")
      .select("id,auth_user_id")
      .ilike("email", email)
      .limit(2);
    if (lookupError) throw new Error("We couldn't verify the author profile. Please try again later.");
    if ((matches ?? []).length > 1) {
      return json(req, { error: "We found more than one author profile for this email. Please contact BBC before submitting again." }, 409);
    }

    const existing = matches?.[0] ?? null;
    if (existing?.auth_user_id && existing.auth_user_id !== authUserId) {
      return json(req, { error: "An author account already exists for this email. Please sign in to submit another book." }, 409);
    }
    if (existing?.auth_user_id && !authUserId) {
      return json(req, { error: "An author account already exists for this email. Please sign in to submit another book." }, 409);
    }

    let authorId: string;
    if (existing) {
      authorId = existing.id;
      if (authUserId && !existing.auth_user_id) {
        const { error } = await admin.from("authors").update({ auth_user_id: authUserId }).eq("id", authorId);
        if (error) throw new Error("We couldn't link your author profile. Please try again later.");
      }
    } else {
      const { data: author, error } = await admin.from("authors").insert({
        display_name: authorName,
        email,
        website_url: authorWebsite,
        auth_user_id: authUserId,
      }).select("id").single();

      if (!error && author) {
        authorId = author.id;
        createdAuthorId = authorId;
      } else if (error?.code === "23505") {
        // A concurrent request may have created this email profile after the initial lookup.
        const { data: racedMatches, error: racedLookupError } = await admin
          .from("authors").select("id,auth_user_id").ilike("email", email).limit(2);
        if (racedLookupError || (racedMatches ?? []).length !== 1) {
          throw new Error("We couldn't verify the author profile. Please try again later.");
        }
        const racedAuthor = racedMatches![0];
        if (racedAuthor.auth_user_id && racedAuthor.auth_user_id !== authUserId) {
          return json(req, { error: "An author account already exists for this email. Please sign in to submit another book." }, 409);
        }
        if (racedAuthor.auth_user_id && !authUserId) {
          return json(req, { error: "An author account already exists for this email. Please sign in to submit another book." }, 409);
        }
        authorId = racedAuthor.id;
        if (authUserId && !racedAuthor.auth_user_id) {
          const { error: linkError } = await admin.from("authors").update({ auth_user_id: authUserId }).eq("id", authorId);
          if (linkError) throw new Error("We couldn't link your author profile. Please try again later.");
        }
      } else {
        throw new Error("We couldn't create your author profile. Please try again later.");
      }
    }

    const extension = cover.type === "image/png" ? "png" : cover.type === "image/webp" ? "webp" : "jpg";
    const coverPath = authorId + "/" + crypto.randomUUID() + "." + extension;
    const { error: uploadError } = await admin.storage.from("submission-covers").upload(coverPath, cover, {
      contentType: cover.type,
      upsert: false,
    });
    if (uploadError) throw new Error("We couldn't store your cover image. Please try again.");
    uploadedCoverPath = coverPath;

    const { data: submission, error: submissionError } = await admin.from("book_submissions").insert({
      author_id: authorId,
      submitter_name: authorName,
      submitter_email: email,
      author_name: authorName,
      book_title: title,
      book_description: synopsis,
      genre,
      book_url: bookUrl,
      author_website_url: authorWebsite,
      cover_storage_path: coverPath,
      consent_to_contact: false,
      author_note: note || null,
      account_creation_consent_at: accountConsent ? new Date().toISOString() : null,
    }).select("id").single();

    if (submissionError || !submission) {
      throw new Error("We couldn't save your submission. Please try again.");
    }
    submissionSaved = true;

    if (!accountConsent && !authUserId) {
      return json(req, {
        message: "Your book has been submitted successfully. No author account was created, as requested. If you would like to track your submission later, contact the BBC team and ask us to help create an author account.",
        submission_id: submission.id,
        account_requested: false,
        invitation_sent: false,
      });
    }

    const invitationTestEmail = (Deno.env.get("AUTHOR_INVITATION_TEST_EMAIL") ?? "").trim().toLowerCase();
    const invitationTestMode =
      Deno.env.get("AUTHOR_INVITATIONS_TEST_MODE") === "true" &&
      !!invitationTestEmail &&
      email === invitationTestEmail;

    // Invitations remain locked to the single configured test recipient.
    // AUTHOR_INVITATIONS_ENABLED is intentionally not allowed to bypass this gate.
    if (!authUserId && !invitationTestMode) {
      return json(req, {
        message: "Your book has been received and is pending review. Author account invitations are currently restricted to the approved test email; no invitation was sent for this address.",
        submission_id: submission.id,
        account_requested: true,
        invitation_sent: false,
      });
    }

    const { data: priorInvite } = !authUserId
      ? await admin.from("author_invitations").select("status,attempt_count,updated_at").eq("author_id", authorId).maybeSingle()
      : { data: null };

    // A previous "sent" state means Supabase accepted a request, not that the
    // message reached the inbox. For a later test submission, issue a fresh
    // sign-in email for the already-created invited user, with a short cooldown.
    if (!authUserId && priorInvite?.status === "sent") {
      const lastRequestAt = priorInvite.updated_at ? Date.parse(priorInvite.updated_at) : 0;
      if (lastRequestAt && Date.now() - lastRequestAt < 5 * 60 * 1000) {
        return json(req, {
          message: "A secure author email request was already accepted recently. Please allow a few minutes before requesting another; this does not confirm inbox delivery.",
          submission_id: submission.id,
          invitation_sent: false,
        });
      }

      const publishableKeys = (() => {
        try {
          return JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") ?? "{}");
        } catch {
          return {};
        }
      })();
      const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ??
        Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ??
        publishableKeys.default ??
        "";
      if (!anonKey) {
        const detail = "Missing Supabase publishable/anon key for author email retry.";
        await admin.from("author_invitations").update({
          last_error: detail,
          attempt_count: (priorInvite.attempt_count ?? 0) + 1,
          updated_at: new Date().toISOString(),
        }).eq("author_id", authorId);
        return json(req, {
          message: "Your book is safe, but BBC could not request a fresh author email because the email service is not fully configured.",
          submission_id: submission.id,
          invitation_sent: false,
        }, 503);
      }

      const mailer = createClient(supabaseUrl, anonKey, { auth: { persistSession: false } });
      const { error: resendError } = await mailer.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: siteUrl + "/pages/accept-invitation.html?auth_action=invite",
          shouldCreateUser: false,
        },
      });
      if (resendError) {
        await admin.from("author_invitations").update({
          last_error: resendError.message,
          attempt_count: (priorInvite.attempt_count ?? 0) + 1,
          updated_at: new Date().toISOString(),
        }).eq("author_id", authorId);
        console.error("submit-book author email retry:", resendError);
        return json(req, {
          message: "Your book is safe, but Supabase could not issue a fresh author email. BBC can retry from the admin portal after checking Auth email settings.",
          submission_id: submission.id,
          invitation_sent: false,
        }, 502);
      }

      const resentAt = new Date().toISOString();
      await admin.from("author_invitations").update({
        status: "sent",
        last_error: null,
        attempt_count: (priorInvite.attempt_count ?? 0) + 1,
        invited_at: resentAt,
        updated_at: resentAt,
      }).eq("author_id", authorId);
      await admin.from("book_submissions").update({
        account_invite_sent_at: resentAt,
      }).eq("id", submission.id);
      return json(req, {
        message: "A fresh secure author email request was accepted for the approved test address. Please check inbox and spam; acceptance does not guarantee final delivery.",
        submission_id: submission.id,
        account_requested: true,
        invitation_sent: true,
      });
    }

    if (!authUserId) {
      if (priorInvite?.status === "accepted" || priorInvite?.status === "pending") {
        return json(req, {
          message: priorInvite.status === "accepted"
            ? "Your book has been received. Your BBC author account is already active."
            : "Your book has been received. An author invitation is already recorded for this email; please check your inbox before requesting another.",
          submission_id: submission.id,
          invitation_sent: priorInvite.status === "sent",
        });
      }

      await admin.from("author_invitations").upsert({
        author_id: authorId, email, status: "pending",
        attempt_count: 1, last_error: null, updated_at: new Date().toISOString(),
      }, { onConflict: "author_id" });
      const { data: invite, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, {
        redirectTo: siteUrl + "/pages/accept-invitation.html?auth_action=invite",
        data: { author_name: authorName, account_type: "bbc_author", bbc_author_id: authorId },
      });

      if (inviteError || !invite.user) {
        console.error("submit-book invitation:", inviteError);
        await admin.from("author_invitations").update({
          status: "failed", last_error: inviteError?.message ?? "No invitation user returned.",
          updated_at: new Date().toISOString(),
        }).eq("author_id", authorId);
        return json(req, {
          message: "Your book has been received and is pending review. We couldn't send your author invitation just now, but your submission is safe. BBC can retry from the admin portal.",
          submission_id: submission.id,
          invitation_sent: false,
        });
      }

      const sentAt = new Date().toISOString();
      await admin.from("author_invitations").update({
        status: "sent", auth_user_id: invite.user.id, invited_at: sentAt,
        invited_by: null, last_error: null, updated_at: sentAt,
      }).eq("author_id", authorId);
      const { error: timestampError } = await admin.from("book_submissions")
        .update({ account_invite_sent_at: sentAt }).eq("id", submission.id);
      if (timestampError) console.error("submit-book invite timestamp:", timestampError);

      return json(req, {
        message: "Your book has been submitted and is pending review. Check your email for the secure author account invitation.",
        submission_id: submission.id,
        invitation_sent: true,
      });
    }

    return json(req, {
      message: "Your book has been submitted and is pending review. Your author account is already active; sign in to follow its progress.",
      submission_id: submission.id,
      account_active: !!authUserId,
      account_requested: true,
      invitation_sent: false,
    });
  } catch (error) {
    console.error("submit-book:", error);
    if (!submissionSaved && admin) {
      if (uploadedCoverPath) {
        await admin.storage.from("submission-covers").remove([uploadedCoverPath]);
      }
      if (createdAuthorId) {
        await admin.from("authors").delete().eq("id", createdAuthorId);
      }
    }
    const isValidationError = error instanceof Error && error.message.startsWith("Please");
    return json(req, {
      error: isValidationError
        ? error.message
        : "Your submission could not be completed because of a temporary service issue. Please try again later.",
    }, isValidationError ? 400 : 500);
  }
});
