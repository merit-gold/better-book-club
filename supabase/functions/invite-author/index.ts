import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = (origin: string | null) => {
  const allowed = [Deno.env.get("SITE_URL") ?? "", Deno.env.get("ALLOWED_ORIGINS") ?? ""]
    .flatMap(v => v.split(",")).map(v => v.trim().replace(/\/$/, "")).filter(Boolean);
  const headers: Record<string,string> = {
    "Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods":"POST, OPTIONS", "Vary":"Origin"
  };
  if (origin && allowed.includes(origin)) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
};
const reply = (req:Request, body:Record<string,unknown>, status=200) =>
  new Response(JSON.stringify(body), {status, headers:{...cors(req.headers.get("origin")), "Content-Type":"application/json"}});
Deno.serve(async req => {
  if (req.method === "OPTIONS") return new Response("ok",{headers:cors(req.headers.get("origin"))});
  if (req.method !== "POST") return reply(req,{error:"Method not allowed."},405);
  const origin=req.headers.get("origin");
  const allowed=[Deno.env.get("SITE_URL")??"",Deno.env.get("ALLOWED_ORIGINS")??""].flatMap(v=>v.split(",")).map(v=>v.trim().replace(/\/$/,"")).filter(Boolean);
  if (origin && !allowed.includes(origin)) return reply(req,{error:"Origin not allowed."},403);
  const url=Deno.env.get("SUPABASE_URL")??"";
  const service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";
  const anon=Deno.env.get("SUPABASE_ANON_KEY")??Deno.env.get("SUPABASE_PUBLISHABLE_KEY")??"";
  const site=Deno.env.get("SITE_URL")??"";
  if(!url||!service||!anon||!site) return reply(req,{error:"Invitation service is not configured."},503);
  const authHeader=req.headers.get("Authorization")??"";
  if(!authHeader.startsWith("Bearer ")) return reply(req,{error:"Sign in as a BBC administrator."},401);
  const userClient=createClient(url,anon,{global:{headers:{Authorization:authHeader}},auth:{persistSession:false}});
  const {data:{user},error:userError}=await userClient.auth.getUser();
  if(userError||!user) return reply(req,{error:"Your admin session is invalid or expired. Sign in again."},401);
  const admin=createClient(url,service,{auth:{persistSession:false}});
  const {data:membership,error:memberError}=await admin.from("admin_members").select("role").eq("user_id",user.id).maybeSingle();
  if(memberError||!membership||!["owner","admin"].includes(membership.role)) return reply(req,{error:"Only BBC owners and admins can send author invitations."},403);
  try {
    const body=await req.json();
    const authorId=String(body.author_id??"").trim();
    if(!/^[0-9a-f-]{36}$/i.test(authorId)) return reply(req,{error:"Choose a valid author profile."},400);
    const {data:author,error:authorError}=await admin.from("authors").select("id,email,display_name,auth_user_id").eq("id",authorId).maybeSingle();
    if(authorError||!author) return reply(req,{error:"Author profile not found."},404);
    let {data:consentedSubmission,error:consentError}=await admin.from("book_submissions").select("id").eq("author_id",authorId).not("account_creation_consent_at","is",null).is("deleted_at",null).limit(1).maybeSingle();
    if(consentError) return reply(req,{error:"We couldn't verify the author's account invitation consent. Please try again."},500);
    if(!consentedSubmission && body.confirm_author_request===true) {
      const confirmedAt=new Date().toISOString();
      const {error:recordConsentError}=await admin.from("book_submissions").update({account_creation_consent_at:confirmedAt}).eq("author_id",authorId).is("account_creation_consent_at",null).is("deleted_at",null);
      if(recordConsentError) return reply(req,{error:"We couldn't record the author's account request. Please try again."},500);
      const refreshed=await admin.from("book_submissions").select("id").eq("author_id",authorId).not("account_creation_consent_at","is",null).is("deleted_at",null).limit(1).maybeSingle();
      consentedSubmission=refreshed.data;consentError=refreshed.error;
      if(consentError) return reply(req,{error:"We couldn't verify the recorded account request. Please try again."},500);
    }
    if(!consentedSubmission) return reply(req,{error:"This author has not requested an author account. Only send an invitation after the author has explicitly asked BBC to create one."},403);
    const email=String(author.email??"").trim().toLowerCase();
    if(!email||! /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(req,{error:"This author needs a valid email address before an invitation can be sent."},400);
    const testEmail=(Deno.env.get("AUTHOR_INVITATION_TEST_EMAIL")??"").trim().toLowerCase();
    const testMode=Deno.env.get("AUTHOR_INVITATIONS_TEST_MODE")==="true" && !!testEmail && email===testEmail;
    if(!testMode) return reply(req,{error:"Author invitations are in strict test-only mode. Only the exact configured test email can receive an invitation; no other address is eligible."},403);
    if(author.auth_user_id) return reply(req,{status:"accepted",message:"This author already has an active linked account."},409);
    const {data:existing}=await admin.from("author_invitations").select("status,attempt_count").eq("author_id",authorId).maybeSingle();
    const redirectBase=origin && allowed.includes(origin) ? origin : site;
    const redirectTo=new URL("/pages/accept-invitation.html?auth_action=invite",redirectBase).toString();
    if(existing?.status==="accepted") return reply(req,{status:"accepted",message:"This author account is already active."},409);
    if(existing?.status==="pending" && body.resend!==true) return reply(req,{status:"pending",message:"An invitation request is already being processed. Use retry setup link if it has been stuck for several minutes."},409);
    if(existing?.status==="sent" || (existing?.status==="pending" && body.resend===true)) {
      if(body.resend!==true) return reply(req,{status:"sent",message:"An invitation has already been sent. Use the resend action only if the author cannot find the original email."},409);
      const mailer=createClient(url,anon,{auth:{persistSession:false}});
      const {error:resendError}=await mailer.auth.signInWithOtp({
        email,
        options:{emailRedirectTo:redirectTo,shouldCreateUser:false}
      });
      if(resendError) {
        await admin.from("author_invitations").update({last_error:resendError.message,updated_at:new Date().toISOString(),attempt_count:(existing.attempt_count??0)+1}).eq("author_id",authorId);
        return reply(req,{error:"Supabase could not issue a fresh author setup link. The author profile and original invitation remain safe. Check the Auth email settings and try again later."},502);
      }
      const resentAt=new Date().toISOString();
      const {error:trackingError}=await admin.from("author_invitations").update({status:"sent",last_error:null,updated_at:resentAt,invited_at:resentAt,attempt_count:(existing.attempt_count??0)+1}).eq("author_id",authorId);
      if(trackingError) console.error("invite-author resend tracking:",trackingError);
      return reply(req,{status:"sent",message:"Supabase accepted a fresh author account setup email request for "+email+". This confirms request acceptance, not final inbox delivery; ask the author to check inbox and spam."});
    }
    await admin.from("author_invitations").upsert({
      author_id:authorId,email,status:"pending",invited_by:user.id,
      attempt_count:(existing?.attempt_count??0)+1,last_error:null,updated_at:new Date().toISOString()
    },{onConflict:"author_id"});
    const {data:invite,error:inviteError}=await admin.auth.admin.inviteUserByEmail(email,{
      redirectTo,
      data:{author_name:author.display_name,account_type:"bbc_author",bbc_author_id:authorId}
    });
    if(inviteError||!invite?.user) {
      const detail=inviteError?.message??"Supabase did not return an invitation user.";
      await admin.from("author_invitations").update({status:"failed",last_error:detail,updated_at:new Date().toISOString()}).eq("author_id",authorId);
      return reply(req,{error:"The invitation could not be sent. The submission and author profile are safe; you can retry after checking the email configuration.",status:"failed"},502);
    }
    const now=new Date().toISOString();
    await admin.from("author_invitations").update({
      status:"sent",auth_user_id:invite.user.id,invited_at:now,last_error:null,updated_at:now
    }).eq("author_id",authorId);
    const {data:subs}=await admin.from("book_submissions").select("id").eq("author_id",authorId).is("deleted_at",null);
    if(subs?.length) await admin.from("book_submissions").update({account_invite_sent_at:now}).in("id",subs.map(s=>s.id));
    return reply(req,{status:"sent",message:"Secure author invitation sent to "+email+"."});
  } catch(err) {
    console.error("invite-author:",err);
    return reply(req,{error:"The invitation could not be completed. Please try again or check the function logs."},500);
  }
});
