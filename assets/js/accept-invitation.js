(() => {
  const client=window.bbcSupabase,form=document.getElementById("invite-form");
  if(!client||!form)return;
  const $=id=>document.getElementById(id);
  const say=(message,kind="")=>{const el=$("invite-message");el.textContent=message;el.className="author-form-message"+(kind?" "+kind:"");};
  let sessionUser=null;
  const initialise=async()=>{
    const {data:{session},error}=await client.auth.getSession();
    if(error){say("We couldn't verify this invitation. Please open the newest invitation email and try again.","error");return;}
    if(!session?.user?.email){$("invite-intro").textContent="This invitation link is missing, expired, or has already been used.";say("Please ask BBC to send a fresh author invitation. You do not need to submit your book again.","error");return;}
    sessionUser=session.user;
    $("invite-email").value=sessionUser.email;
    $("invite-name").value=sessionUser.user_metadata?.author_name||sessionUser.user_metadata?.full_name||sessionUser.user_metadata?.name||"";
    form.hidden=false;
    $("invite-intro").textContent="Your invitation is verified. Create a password to activate your free author account, then sign in to your private dashboard.";
    say("Your invited email has been verified. Complete both password fields to continue.","success");
  };
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(!sessionUser?.email)return say("Your secure invitation session has expired. Open the latest invitation email again.","error");
    const password=$("invite-password").value,confirm=$("invite-confirm").value;
    if(password.length<10)return say("Your password must contain at least 10 characters.","error");
    if(password!==confirm)return say("The passwords do not match. Please check both fields.","error");
    const button=$("invite-submit");button.disabled=true;button.textContent="Creating your account…";
    const {data,error}=await client.auth.updateUser({password});
    if(error){button.disabled=false;button.textContent="Create my author account →";return say(error.message,"error");}
    const {data:claim,error:claimError}=await client.functions.invoke("claim-author-account",{body:{}});
    if(claimError||claim?.error){button.disabled=false;button.textContent="Finish creating my account →";return say(claimError?.message||claim?.error||"Your password was saved, but BBC could not link your author profile. Please contact BBC.","error");}
    const email=data.user?.email||sessionUser.email;
    await client.auth.signOut();
    location.replace("author-portal.html?account_created=1&email="+encodeURIComponent(email));
  });
  client.auth.onAuthStateChange((event,session)=>{if(session?.user&&!sessionUser){sessionUser=session.user;initialise();}});
  initialise();
})();