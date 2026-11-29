(() => {
  const form=document.getElementById("book-submission-form");
  if(!form)return;
  const message=document.getElementById("submission-message");
  const button=document.getElementById("submission-submit");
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
      form.reset();captchaToken="";
      if(window.turnstile)window.turnstile.reset();
      message.textContent=result.message;message.className="author-form-message success";
    }catch(error){message.textContent=error.message;message.className="author-form-message error";}
    finally{button.disabled=false;button.innerHTML='Send book for consideration <span aria-hidden="true">→</span>';}
  });
})();
