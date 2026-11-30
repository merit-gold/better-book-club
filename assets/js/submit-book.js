(() => {
  const form=document.getElementById("book-submission-form");
  if(!form)return;
  const message=document.getElementById("submission-message");
  const button=document.getElementById("submission-submit");
  const successCard=document.getElementById("submission-success-card");
  const successTitle=document.getElementById("submission-success-title");
  const successCopy=document.getElementById("submission-success-copy");
  const successNext=document.getElementById("submission-success-next");
  const anotherButton=document.getElementById("submission-another");
  let captchaToken="";
  window.bbcTurnstileVerified=token=>{captchaToken=token;};
  window.bbcTurnstileExpired=()=>{captchaToken="";};
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    if(!captchaToken){message.textContent="Please complete the security check.";message.className="author-form-message error";return;}
    const file=form.elements.cover.files[0];
    if(!file||file.size>5*1024*1024){message.textContent="Please choose a cover image no larger than 5 MB.";message.className="author-form-message error";return;}
    const payload=new FormData(form);
    payload.set("captcha_token",captchaToken);
    button.disabled=true;button.textContent="Sending your book…";
    message.textContent="Securely sending your submission…";message.className="author-form-message";
    try{
      const session=window.bbcSupabase?await window.bbcSupabase.auth.getSession():null;
      const headers={};
      const submittedEmail=String(payload.get("email")||"").trim().toLowerCase();
      const signedInEmail=String(session?.data?.session?.user?.email||"").trim().toLowerCase();
      // Only associate this submission with the active account when the verified
      // signed-in email matches the email the author entered in the form.
      // A different email must use the guest invitation flow, not the old session.
      if(session?.data?.session?.access_token&&signedInEmail&&signedInEmail===submittedEmail){
        headers.Authorization="Bearer "+session.data.session.access_token;
      }
      const response=await fetch("https://bocofanmzeskcpodfamo.supabase.co/functions/v1/submit-book",{method:"POST",headers,body:payload});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||"Your submission could not be sent.");
      const requestedAccount=payload.get("account_consent")==="yes";
      const recipient=String(payload.get("email")||"").trim();
      form.reset();captchaToken="";
      if(window.turnstile)window.turnstile.reset();
      form.hidden=true;successCard.hidden=false;
      if(result.invitation_sent){
        successTitle.textContent="Your book has been submitted.";
        successCopy.textContent="Thank you. We have received your book for editorial consideration. A secure author account invitation has been requested for "+recipient+".";
        successNext.textContent="Check your inbox and spam or junk folder. Open “Accept your invitation”, create and confirm a password, then sign in with this same email address. You do not need an existing password.";
      }else if(!requestedAccount && !result.account_active){
        successTitle.textContent="Your book has been submitted.";
        successCopy.textContent="Thank you. Your book is safely with the BBC editorial team. You chose not to create an author account at this time.";
        successNext.textContent="If you would like to track your submission or receive author-dashboard updates later, contact the BBC team and ask us to create an author account for you. You do not need to submit your book again.";
      }else if(result.account_active){
        successTitle.textContent="Your book has been submitted.";
        successCopy.textContent="Your submission has been received and is linked to your existing author account.";
        successNext.textContent="Sign in to your Better Book Club author dashboard to follow its progress.";
      }else{
        successTitle.textContent="Your book has been submitted.";
        successCopy.textContent="Your book is safe with us, but the author setup email could not be confirmed as sent.";
        successNext.textContent="Please check your inbox and spam folder. If the invitation does not arrive, contact BBC so an administrator can retry it. Your submission does not need to be sent again.";
      }
      successCard.scrollIntoView({behavior:"smooth",block:"start"});
    }catch(error){message.textContent=error.message;message.className="author-form-message error";}
    finally{button.disabled=false;button.innerHTML='Send book for consideration <span aria-hidden="true">→</span>';}
  });
  anotherButton?.addEventListener("click",()=>{successCard.hidden=true;form.hidden=false;form.reset();captchaToken="";if(window.turnstile)window.turnstile.reset();form.scrollIntoView({behavior:"smooth",block:"start"});});
})();
