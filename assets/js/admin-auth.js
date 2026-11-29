(() => {
  const client = window.bbcSupabase;
  const authView = document.getElementById("auth-view");
  if (!authView) return;
  const dashboardView = document.getElementById("dashboard-view");
  const form = document.getElementById("login-form");
  const message = document.getElementById("auth-message");
  const loginButton = document.getElementById("login-button");
  const setMessage = (target, text, kind = "") => {
    target.textContent = text;
    target.className = "status-message" + (kind ? " " + kind : "");
  };
  const showLogin = () => { authView.hidden = false; dashboardView.hidden = true; };
  const showDashboard = (user, role) => {
    authView.hidden = true;
    dashboardView.hidden = false;
    document.getElementById("signed-in-as").textContent = (user.email || "Signed in") + " · " + role;
    window.dispatchEvent(new CustomEvent("bbc-admin-ready", { detail: { user, role } }));
  };
  const verifyMembership = async (user) => {
    const { data, error } = await client.from("admin_members").select("role").eq("user_id", user.id).maybeSingle();
    if (error) throw error;
    if (!data || !["owner", "admin", "editor"].includes(data.role)) {
      await client.auth.signOut();
      throw new Error("This account does not have BBC admin access. Please contact the club owner.");
    }
    showDashboard(user, data.role);
  };
  const boot = async () => {
    if (!client) {
      setMessage(message, "The sign-in service could not load. Please refresh this page.", "error");
      return;
    }
    const { data: { session }, error } = await client.auth.getSession();
    if (error) setMessage(message, error.message, "error");
    if (session?.user) {
      try { await verifyMembership(session.user); }
      catch (err) { showLogin(); setMessage(message, err.message, "error"); }
    } else showLogin();
    client.auth.onAuthStateChange((event, sessionNow) => {
      if (event === "SIGNED_OUT" || !sessionNow) showLogin();
      else if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED") {
        setTimeout(async () => {
          try { await verifyMembership(sessionNow.user); }
          catch (err) { showLogin(); setMessage(message, err.message, "error"); }
        }, 0);
      }
    });
  };
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!client) return setMessage(message, "The sign-in service is unavailable. Refresh and try again.", "error");
    loginButton.disabled = true;
    loginButton.textContent = "Signing in…";
    setMessage(message, "Checking your account…");
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    loginButton.disabled = false;
    loginButton.innerHTML = 'Sign in <span aria-hidden="true">→</span>';
    if (error) return setMessage(message, error.message, "error");
    try { await verifyMembership(data.user); }
    catch (err) { showLogin(); setMessage(message, err.message, "error"); }
  });
  document.getElementById("forgot-password").addEventListener("click", async () => {
    const email = form.elements.email.value.trim();
    if (!email) return setMessage(message, "Enter your account email above first.", "error");
    const { error } = await client.auth.resetPasswordForEmail(email);
    setMessage(message, error ? error.message : "If password recovery is available for this account, Supabase will send a reset email.", error ? "error" : "success");
  });
  document.getElementById("logout-button").addEventListener("click", async () => {
    const { error } = await client.auth.signOut();
    if (error) setMessage(document.getElementById("dashboard-message"), error.message, "error");
    else showLogin();
  });
  boot();
})();
