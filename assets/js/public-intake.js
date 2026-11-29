(() => {
  const forms = [...document.querySelectorAll("[data-intake-form]")];
  if (!forms.length) return;
  let captchaToken = "";

  window.bbcIntakeVerified = (token) => { captchaToken = token || ""; };
  window.bbcIntakeExpired = () => { captchaToken = ""; };

  forms.forEach((form) => {
    const message = form.querySelector("[data-intake-message]");
    const button = form.querySelector('button[type="submit"]');
    const originalButton = button.innerHTML;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!captchaToken) {
        message.textContent = "Please complete the security check.";
        message.className = "author-form-message error";
        return;
      }

      const data = new FormData(form);
      const payload = {
        form_type: form.dataset.intakeForm,
        full_name: String(data.get("full_name") || "").trim(),
        email: String(data.get("email") || "").trim(),
        consent: data.get("consent") === "yes",
        captcha_token: captchaToken,
        website_confirm: String(data.get("website_confirm") || "").trim()
      };

      if (payload.form_type === "reader") {
        payload.country = String(data.get("country") || "").trim();
        payload.interests = data.getAll("interests").map((value) => String(value));
        payload.reading_preferences = String(data.get("reading_preferences") || "").trim();
        payload.note = String(data.get("note") || "").trim();
      } else {
        payload.topic = String(data.get("topic") || "");
        payload.subject = String(data.get("subject") || "").trim();
        payload.message = String(data.get("message") || "").trim();
      }

      button.disabled = true;
      button.textContent = "Sending securely…";
      message.textContent = "Sending your details securely…";
      message.className = "author-form-message";

      try {
        const response = await fetch("https://bocofanmzeskcpodfamo.supabase.co/functions/v1/submit-public-intake", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Your details could not be sent.");
        form.reset();
        captchaToken = "";
        if (window.turnstile) window.turnstile.reset();
        message.textContent = result.message || "Thank you. Your details have been received.";
        message.className = "author-form-message success";
      } catch (error) {
        message.textContent = error instanceof Error ? error.message : "Something went wrong. Please try again.";
        message.className = "author-form-message error";
        captchaToken = "";
        if (window.turnstile) window.turnstile.reset();
      } finally {
        button.disabled = false;
        button.innerHTML = originalButton;
      }
    });
  });
})();