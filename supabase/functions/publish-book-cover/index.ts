import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const headers={ "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods":"POST, OPTIONS" };
const reply=(body:Record<string,unknown>,status=200)=>new Response(JSON.stringify(body),{status,headers:{...headers,"Content-Type":"application/json"}});
Deno.serve(async req=>{
  if(req.method==="OPTIONS")return new Response("ok",{headers});
  if(req.method!=="POST")return reply({error:"Method not allowed."},405);
  const url=Deno.env.get("SUPABASE_URL"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const token=req.headers.get("authorization")?.replace(/^Bearer\s+/i,"");
  if(!url||!service||!token)return reply({error:"Sign in as a BBC administrator to continue."},401);
  const admin=createClient(url,service,{auth:{persistSession:false}});
  const {data:{user},error:userError}=await admin.auth.getUser(token);
  if(userError||!user)return reply({error:"Your session is invalid. Please sign in again."},401);
  const {data:member,error:memberError}=await admin.from("admin_members").select("role").eq("user_id",user.id).maybeSingle();
  if(memberError||!member)return reply({error:"You do not have permission to publish book covers."},403);
  try{
    const {book_id}=await req.json();
    if(typeof book_id!=="string")return reply({error:"A book record is required."},400);
    const {data:book,error}=await admin.from("books").select("id,slug,cover_storage_path,cover_rights_status,cover_rights_note,review_status,deleted_at").eq("id",book_id).single();
    if(error||!book)return reply({error:"Book record not found."},404);
    if(book.deleted_at||book.review_status!=="approved")return reply({error:"Approve the book before publishing its cover."},409);
    if(!["permission_granted","licensed","public_domain"].includes(book.cover_rights_status))return reply({error:"Record permission, a licence, or public-domain status before publishing this cover."},409);
    if(!String(book.cover_rights_note||"").trim())return reply({error:"Add an internal note identifying the permission, licence, or public-domain basis before publishing."},409);
    if(!book.cover_storage_path)return reply({error:"Upload the cover image to the private review area first."},409);
    const path=String(book.cover_storage_path);
    if(!path.startsWith(book.id+"/")||path.includes(".."))return reply({error:"Invalid private cover path."},400);
    const {data:blob,error:downloadError}=await admin.storage.from("book-covers-private").download(path);
    if(downloadError||!blob)return reply({error:"The private cover file could not be retrieved."},500);
    const ext=path.split(".").pop()?.toLowerCase()||"jpg";
    const publicPath=book.slug+"/"+crypto.randomUUID()+"."+ext;
    const {error:uploadError}=await admin.storage.from("book-covers").upload(publicPath,blob,{contentType:blob.type||"image/jpeg",upsert:false});
    if(uploadError)return reply({error:"The cleared cover could not be published: "+uploadError.message},500);
    const {data:{publicUrl}}=admin.storage.from("book-covers").getPublicUrl(publicPath);
    const {error:updateError}=await admin.from("books").update({cover_url:publicUrl}).eq("id",book.id);
    if(updateError){await admin.storage.from("book-covers").remove([publicPath]);return reply({error:"The public cover link could not be saved."},500);}
    return reply({message:"Cover rights recorded and the cover is now available for the public catalogue.",cover_url:publicUrl});
  }catch(error){return reply({error:error instanceof Error?error.message:"Cover publishing failed."},500);}
});
