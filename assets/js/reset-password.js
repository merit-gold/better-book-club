(() => {
  const client=window.bbcSupabase,form=document.getElementById("reset-form");
  if(!client||!form)return;
  const $=id=>document.getElementById(id);
  const say=(message,kind="")=>{const el=$("reset-message");el.textContent=message;el.className="author-form-message"+(kind?" "+kind:"");};
  let sessionUser=null;
  const initialise=async()=>{
    const {data:{session},error}=await client.auth.getSession();
    if(error){say("We couldn't verify this reset link. Please request a new password reset.","error");return;}
    if(!session?.user?.email){$("reset-intro").textContent="This password reset link is missing, expired, or has already been used.";say("Return to the sign-in page and request a new reset link. If the problem continues, contact BBC.","error");return;}
    sessionUser=session.user;$("reset-email").value=sessionUser.email;form.hidden=false;
    $("reset-intro").textContent="Your reset link is verified. Choose and confirm a new password below.";
    say("Enter your new password twice, then save it.","success");
  };
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(!sessionUser?.email)return say("Your secure reset session has expired. Request a fresh password reset link.","error");
    const password=$("reset-password").value,confirm=$("reset-confirm").value;
    if(password.length<10)return say("Your password must contain at least 10 characters.","error");
    if(password!==confirm)return say("The passwords do not match. Please check both fields.","error");
    const button=$("reset-submit");button.disabled=true;button.textContent="Saving password…";
    const {data,error}=await client.auth.updateUser({password});
    if(error){button.disabled=false;button.textContent="Save new password →";return say(error.message,"error");}
    const email=data.user?.email||sessionUser.email;
    await client.auth.signOut();
    location.replace("author-portal.html?password_reset=1&email="+encodeURIComponent(email));
  });
  client.auth.onAuthStateChange((event,session)=>{if(session?.user&&!sessionUser){sessionUser=session.user;initialise();}});
  initialise();
})();