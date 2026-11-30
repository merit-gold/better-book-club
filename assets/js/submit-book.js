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
      if(session?.data?.session?.access_token)headers.Authorization="Bearer "+session.data.session.access_token;
      const response=await fetch("https://bocofanmzeskcpodfamo.supabase.co/functions/v1/submit-book",{method:"POST",headers,body:payload});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||"Your submission could not be sent.");
      const requestedAccount=payload.get("account_consent")==="yes";
      const recipient=String(payload.get("email")||"").trim();
      form.reset();captchaToken="";
      if(window.turnstile)window.turnstile.reset();
      form.hidden=true;successCard.hidden=false;
      if(requestedAccount && result.invitation_sent){
        successTitle.textContent="Your book has been submitted.";
        successCopy.textContent="Thank you. We have received your book for editorial consideration. A secure author account setup email has been requested for "+recipient+".";
        successNext.textContent="Please check your inbox and spam or junk folder. Open the invitation and create a password using this same email address. You do not need an existing password or account.";
      }else if(!requestedAccount){
        successTitle.textContent="Your book has been submitted.";
        successCopy.textContent="Thank you. Your book submission has been received and will be reviewed by the Better Book Club team. You did not request an author account, so no setup email will be sent.";
        successNext.textContent="If you later want to track your submission from a private author dashboard, contact the BBC team and ask us to help create an author account. Please do not submit the same book again.";
      }else{
        successTitle.textContent="Your book is safe with us.";
        successCopy.textContent="Your submission has been received, but the author setup email could not be confirmed as sent.";
        successNext.textContent="Please check your inbox and spam folder. If no setup email arrives, contact the BBC team so an administrator can retry the invitation. Your submission does not need to be sent again.";
      }
      successCard.scrollIntoView({behavior:"smooth",block:"start"});
    }catch(error){message.textContent=error.message;message.className="author-form-message error";}
    finally{button.disabled=false;button.innerHTML='Send book for consideration <span aria-hidden="true">→</span>';}
  });
  anotherButton?.addEventListener("click",()=>{successCard.hidden=true;form.hidden=false;form.reset();captchaToken="";if(window.turnstile)window.turnstile.reset();form.scrollIntoView({behavior:"smooth",block:"start"});});
})();
