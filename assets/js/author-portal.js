(() => {
  const client=window.bbcSupabase, auth=document.getElementById("portal-auth");
  if(!auth||!client)return;
  const $=id=>document.getElementById(id);
  const say=(el,msg,kind="")=>{el.textContent=msg;el.className="author-form-message"+(kind?" "+kind:"");};
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const date=v=>v?new Date(v).toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"}):"";
  const statusLabel=v=>({pending_review:"Submitted",in_review:"Under review",approved:"Approved",rejected:"Not accepted",withdrawn:"Withdrawn",published:"Published",unpublished:"Unpublished",archived:"Archived"}[v]||String(v||"").replace(/_/g," "));
  let user=null,author=null;
  let authAction=window.bbcAuthAction||"";
  let passwordAction=authAction==="recovery"?"recovery":(["invite","signup","magiclink"].includes(authAction)?"invite":"");
  const showEmailLinkGate=()=>{
    const gate=$("portal-email-link-gate"),raw=String(window.bbcConfirmationUrl||"").trim();
    const link=$("portal-confirm-link"),field=$("portal-confirm-url"),copy=$("portal-copy-confirm-link");
    gate.hidden=false;auth.hidden=true;$("portal-dashboard").hidden=true;
    try{
      if(!raw)throw new Error("The confirmation email did not include its secure verification link. Please request a fresh email change from the live BBC website.");
      const target=new URL(raw);
      if(target.origin!=="https://bocofanmzeskcpodfamo.supabase.co"||target.pathname!=="/auth/v1/verify")
        throw new Error("This is not a valid Better Book Club verification link. Please open the latest confirmation email.");
      if(target.searchParams.get("type")!=="email_change"||!(target.searchParams.get("token")||target.searchParams.get("token_hash")))
        throw new Error("This email-change link is incomplete or has expired. Please request a fresh email change.");
      const callbackValue=target.searchParams.get("redirect_to");
      if(callbackValue){
        const callback=new URL(callbackValue);
        if(callback.pathname!=="/pages/author-portal.html"||callback.searchParams.get("auth_action")!=="email_change")
          throw new Error("This confirmation link does not return to the BBC author account page. Please request a fresh email change.");
      }
      link.href=target.toString();link.removeAttribute("aria-disabled");link.removeAttribute("tabindex");
      field.value=target.toString();copy.disabled=false;
      copy.addEventListener("click",async()=>{
        try{await navigator.clipboard.writeText(target.toString());say($("portal-link-gate-message"),"Secure link copied. Paste it into your browser address bar.","success");}
        catch{field.focus();field.select();say($("portal-link-gate-message"),"Select and copy the highlighted secure link, then paste it into your browser address bar.","success");}
      });
    }catch(error){
      link.removeAttribute("href");link.setAttribute("aria-disabled","true");link.setAttribute("tabindex","-1");
      field.value="";copy.disabled=true;
      say($("portal-link-gate-message"),error.message||"We couldn't read this verification link. Please request a fresh email change.","error");
    }
  };
  const showDashboard=()=>{auth.hidden=true;$("portal-dashboard").hidden=false;loadDashboard();};
  const enterAuthorPortal=async(candidate)=>{
    user=candidate;
    const {data:profile,error}=await client.from("authors").select("id").eq("auth_user_id",candidate.id).maybeSingle();
    if(error||!profile){
      $("portal-dashboard").hidden=true;auth.hidden=false;
      $("portal-login-form").hidden=false;$("portal-password-form").hidden=true;
      say($("portal-auth-message"),"This signed-in account is not linked to an eligible BBC author profile. Admin access alone does not grant author-dashboard access. If you are an author, ask BBC to send an invitation to the email on your submission.","error");
      return false;
    }
    showDashboard();return true;
  };
  const showPasswordAction=(candidate)=>{
    if(!candidate?.email){
      $("portal-login-form").hidden=true;$("portal-password-form").hidden=true;
      say($("portal-auth-message"),"This secure email link could not be verified. Please open the latest link from your BBC email or request a new one.","error");
      return;
    }
    user=candidate;$("portal-dashboard").hidden=true;auth.hidden=false;
    $("portal-login-form").hidden=true;$("portal-password-form").hidden=false;
    $("portal-invite-email").value=candidate.email;
    const authorName=candidate.user_metadata?.author_name||candidate.user_metadata?.full_name||candidate.user_metadata?.name||"";
    $("portal-invite-name").value=authorName;$("portal-invite-name-wrap").hidden=passwordAction!=="invite";
    $("portal-auth-title").innerHTML=passwordAction==="recovery"?"Choose a new<br><em>password.</em>":"Create your author<br><em>account.</em>";
    $("portal-auth-intro").textContent=passwordAction==="recovery"?"Set a new password for your Better Book Club author account. You will sign in again after it is saved.":"Your invitation is verified. Create a password to activate your free Better Book Club author account.";
    $("portal-password-label").textContent=passwordAction==="recovery"?"New password":"Create a password";
    $("portal-password-submit").textContent=passwordAction==="recovery"?"Reset my password →":"Create my author account →";
    $("portal-password-help").textContent="Use at least 10 characters. Your email address is fixed to the address that received this secure link.";
    $("portal-new-password").value="";$("portal-confirm-password").value="";
    say($("portal-auth-message"),passwordAction==="recovery"?"Enter and confirm your new password.":"Your invited email is verified. Enter and confirm a password to finish creating your account.","success");
  };
  const showLoginAfterAction=(email,message)=>{
    client.auth.signOut().finally(()=>{
      $("portal-dashboard").hidden=true;auth.hidden=false;$("portal-password-form").hidden=true;$("portal-login-form").hidden=false;
      $("portal-email").value=email||"";$("portal-password").value="";say($("portal-auth-message"),message,"success");passwordAction="";
    });
  };
  const boot=async()=>{
    if(window.bbcConfirmationUrl){showEmailLinkGate();return;}
    client.auth.onAuthStateChange((event,sessionNow)=>{
      if(event==="PASSWORD_RECOVERY"){passwordAction="recovery";queueMicrotask(()=>showPasswordAction(sessionNow?.user));return;}
      if(event==="SIGNED_OUT"){$("portal-dashboard").hidden=true;auth.hidden=false;return;}
      if(sessionNow?.user){
        if(passwordAction){queueMicrotask(()=>showPasswordAction(sessionNow.user));return;}
        if(["SIGNED_IN","TOKEN_REFRESHED","INITIAL_SESSION","USER_UPDATED"].includes(event)){
          queueMicrotask(async()=>{
            await enterAuthorPortal(sessionNow.user);
            if(authAction==="email_change")say($("portal-email-change-message"),"This confirmation step was processed. If Supabase sent a second confirmation to your current email address, complete that too. Your current sign-in email above will update when the change is fully verified.","success");
          });
        }
      }
    });
    const {data:{session},error}=await client.auth.getSession();
    if(error)say($("portal-auth-message"),"We couldn't verify your email session. Open the latest link from your BBC email.","error");
    if(passwordAction){
      if(session?.user)showPasswordAction(session.user);
      else{$("portal-login-form").hidden=true;$("portal-password-form").hidden=true;say($("portal-auth-message"),"This secure link is missing or has expired. Please request a fresh invitation or password reset.","error");}
    }else if(session?.user){await enterAuthorPortal(session.user);}else{
      $("portal-login-form").hidden=false;
      const params=new URLSearchParams(location.search);
      if(params.get("account_created")==="1")say($("portal-auth-message"),"Your author account has been created. Sign in below with your invited email and new password.","success");
      else if(params.get("password_reset")==="1")say($("portal-auth-message"),"Your password has been reset successfully. Sign in below with your new password.","success");
      if(params.has("email"))$("portal-email").value=params.get("email");
    }
  };
  $("portal-login-form").addEventListener("submit",async e=>{
    e.preventDefault();const button=e.currentTarget.querySelector("button[type=submit]");button.disabled=true;
    const {data,error}=await client.auth.signInWithPassword({email:$("portal-email").value.trim(),password:$("portal-password").value});
    button.disabled=false;if(error)return say($("portal-auth-message"),error.message,"error");user=data.user;await enterAuthorPortal(data.user);
  });
  $("portal-password-form").addEventListener("submit",async e=>{
    e.preventDefault();const password=$("portal-new-password").value,confirmation=$("portal-confirm-password").value;
    if(password.length<10)return say($("portal-auth-message"),"Use at least 10 characters for your password.","error");
    if(password!==confirmation)return say($("portal-auth-message"),"The passwords do not match. Please check both fields.","error");
    if(!user?.email)return say($("portal-auth-message"),"Your secure session has expired. Open the latest email link again.","error");
    const button=$("portal-password-submit");button.disabled=true;
    const {data,error}=await client.auth.updateUser({password});
    if(error){button.disabled=false;return say($("portal-auth-message"),error.message,"error");}
    if(passwordAction==="invite"){
      const {error:claimError}=await client.functions.invoke("claim-author-account",{body:{}});
      if(claimError){button.disabled=false;return say($("portal-auth-message"),claimError.message||"Your password was saved, but we couldn't activate your author profile. Please contact BBC.","error");}
      button.disabled=false;showLoginAfterAction(data.user?.email||user.email,"Your author account has been created successfully. Please sign in below with your invited email and new password.");return;
    }
    button.disabled=false;showLoginAfterAction(data.user?.email||user.email,"Your password has been reset successfully. Please sign in below using your new password.");
  });
  $("portal-reset").addEventListener("click",async()=>{
    const email=$("portal-email").value.trim();if(!email)return say($("portal-auth-message"),"Enter your email address first.","error");
    const redirect=new URL("/pages/reset-password.html",location.origin);redirect.searchParams.set("auth_action","recovery");
    const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:redirect.toString()});
    say($("portal-auth-message"),error?error.message:"If an account exists for that email, a password reset link will be sent. Check your inbox and spam folder.",error?"error":"success");
  });
  $("portal-signout").addEventListener("click",()=>client.auth.signOut());
  async function loadDashboard(){
    if(!user)return;
    const {data:profile,error}=await client.from("authors").select("id,display_name,email,biography,website_url,social_links,profile_completed_at").eq("auth_user_id",user.id).maybeSingle();
    if(error||!profile){$("portal-author-name").textContent="your account";return say($("portal-auth-message"),error?.message||"We couldn't find an author profile for this account. Please contact BBC.","error");}
    author=profile;$("portal-author-name").textContent=profile.display_name;
    $("portal-current-email").textContent=user.email||profile.email||"Not available";
    $("portal-bio").value=profile.biography||"";$("portal-website").value=profile.website_url||"";
    $("portal-socials").value=Array.isArray(profile.social_links)?profile.social_links.join("\n"):"";
    const [submissions,books,events]=await Promise.all([
      client.from("book_submissions").select("id,book_title,author_name,genre,status,book_url,created_at,converted_book_id").eq("author_id",author.id).is("deleted_at",null).order("created_at",{ascending:false}),
      client.from("books").select("id,title,slug,genre,publication_status,review_status,external_read_url,deleted_at,created_at").eq("author_id",author.id).order("created_at",{ascending:false}),
      client.from("author_status_events").select("id,submission_id,book_id,event_key,public_message,created_at").eq("author_id",author.id).order("created_at",{ascending:false}).limit(100)
    ]);
    const failure=submissions.error||books.error||events.error;if(failure)return say($("portal-auth-message"),failure.message,"error");
    const s=submissions.data||[],b=books.data||[],h=events.data||[];
    $("portal-total").textContent=String(s.length+b.filter(x=>!s.some(y=>y.converted_book_id===x.id)).length);
    $("portal-live").textContent=String(b.filter(x=>x.publication_status==="published"&&!x.deleted_at).length);
    $("portal-review").textContent=String(s.filter(x=>["pending_review","in_review"].includes(x.status)).length);
    const cards=[];
    s.forEach(item=>{
      const book=b.find(x=>x.id===item.converted_book_id);
      const state=book?(book.deleted_at?"removed":(book.review_status==="approved"&&book.publication_status==="unpublished"?"approved":book.publication_status)):item.status;
      const publicLink=book?.publication_status==="published"&&!book.deleted_at?"<a href='../pages/book.html?slug="+encodeURIComponent(book.slug)+"' target='_blank' rel='noopener'>View BBC page ↗</a>":"";
      const external=item.book_url?"<a href='"+esc(item.book_url)+"' target='_blank' rel='noopener'>Where readers can find it ↗</a>":"";
      cards.push("<article class='author-book-row'><div><p class='eyebrow'>"+esc(item.genre||"Book submission")+"</p><h3>"+esc(item.book_title)+"</h3><span class='author-status status-"+esc(state)+"'>"+esc(statusLabel(state))+"</span><p class='author-portal-muted'>Submitted "+esc(date(item.created_at))+"</p><div class='author-book-links'>"+publicLink+external+"</div></div></article>");
    });
    b.filter(book=>!s.some(x=>x.converted_book_id===book.id)).forEach(book=>{
      const state=book.deleted_at?"removed":book.publication_status;
      cards.push("<article class='author-book-row'><div><p class='eyebrow'>BBC catalogue</p><h3>"+esc(book.title)+"</h3><span class='author-status status-"+esc(state)+"'>"+esc(statusLabel(state))+"</span>"+(state==="published"?"<p><a href='../pages/book.html?slug="+encodeURIComponent(book.slug)+"' target='_blank' rel='noopener'>View BBC page ↗</a></p>":"")+(book.external_read_url?"<p><a href='"+esc(book.external_read_url)+"' target='_blank' rel='noopener'>Where readers can find it ↗</a></p>":"")+"</div></article>");
    });
    $("portal-books").innerHTML=cards.length?cards.join(""):"<p class='author-portal-muted'>You haven't submitted a book yet. When you do, it will appear here.</p>";
    $("portal-history").innerHTML=h.length?h.map(item=>"<article><time>"+esc(date(item.created_at))+"</time><p>"+esc(item.public_message)+"</p></article>").join(""):"<p class='author-portal-muted'>Your status updates will appear here.</p>";
  }
  $("portal-email-change-form").addEventListener("submit",async e=>{
    e.preventDefault();
    if(!user?.id)return say($("portal-email-change-message"),"Your session has expired. Please sign in again before changing your email address.","error");
    const nextEmail=$("portal-new-email").value.trim().toLowerCase();
    if(!nextEmail)return say($("portal-email-change-message"),"Enter the new email address you want to use.","error");
    if(nextEmail===String(user.email||"").toLowerCase())return say($("portal-email-change-message"),"That is already your current sign-in email address.","error");
    const button=$("portal-email-change-submit");button.disabled=true;
    const redirect=new URL("/pages/author-portal.html",location.origin);redirect.searchParams.set("auth_action","email_change");
    const {error}=await client.auth.updateUser({email:nextEmail},{emailRedirectTo:redirect.toString()});
    button.disabled=false;
    if(error)return say($("portal-email-change-message"),error.message||"We couldn't request the email change. Please try again later.","error");
    $("portal-new-email").value="";
    say($("portal-email-change-message"),"Your request was accepted. Check both your current and new inboxes, including spam. Follow every confirmation link Supabase sends. Your current sign-in email will remain active until verification is complete.","success");
  });
  $("portal-profile-form").addEventListener("submit",async e=>{
    e.preventDefault();if(!author)return;
    const socials=$("portal-socials").value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).slice(0,8);
    if(socials.some(x=>{try{return !["http:","https:"].includes(new URL(x).protocol);}catch{return true;}}))return say($("portal-profile-message"),"Please use valid website links, one per line.","error");
    const {error}=await client.from("authors").update({biography:$("portal-bio").value.trim()||null,website_url:$("portal-website").value.trim()||null,social_links:socials,profile_completed_at:new Date().toISOString()}).eq("id",author.id);
    say($("portal-profile-message"),error?error.message:"Your author profile has been saved.",error?"error":"success");
  });
  boot();
})();
