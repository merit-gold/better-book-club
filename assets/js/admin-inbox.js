(() => {
  const client = window.bbcSupabase;
  const root = document.getElementById("public-intake-module");
  if (!root || !client) return;
  const $ = (id) => document.getElementById(id);
  let readers = [];
  let messages = [];
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const date = (value) => value ? new Date(value).toLocaleString(undefined, {
    year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
  }) : "—";
  const pretty = (value) => String(value || "—").replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  const say = (message, kind = "") => {
    $("public-inbox-message").textContent = message;
    $("public-inbox-message").className = "status-message" + (kind ? " " + kind : "");
  };

  const readerStatus = (id, status) => '<select aria-label="Reader interest status" data-inbox-status="reader" data-id="' + esc(id) + '">' +
    ["new", "reviewing", "contacted", "closed"].map((option) =>
      '<option value="' + option + '"' + (option === status ? " selected" : "") + ">" + pretty(option) + "</option>"
    ).join("") + "</select>";

  const contactStatus = (id, status) => '<select aria-label="Contact message status" data-inbox-status="contact" data-id="' + esc(id) + '">' +
    ["new", "in_progress", "closed"].map((option) =>
      '<option value="' + option + '"' + (option === status ? " selected" : "") + ">" + pretty(option) + "</option>"
    ).join("") + "</select>";

  const renderReaders = () => {
    const q = $("reader-inbox-search").value.trim().toLowerCase();
    const rows = readers.filter((row) => (row.full_name + " " + row.email).toLowerCase().includes(q));
    $("reader-inbox-body").innerHTML = rows.length ? rows.map((row) => {
      const details = [
        row.country ? "<p><strong>Country:</strong> " + esc(row.country) + "</p>" : "",
        "<p><strong>Reading interests:</strong> " + esc((row.interests || []).map(pretty).join(", ")) + "</p>",
        row.reading_preferences ? "<p><strong>Preferences:</strong> " + esc(row.reading_preferences) + "</p>" : "",
        row.note ? "<p><strong>Note:</strong> " + esc(row.note) + "</p>" : ""
      ].join("");
      return "<tr><td><strong>" + esc(row.full_name) + "</strong><small>" + esc(row.email) + "</small></td><td>" +
        esc((row.interests || []).map(pretty).join(", ")) + "</td><td>" + esc(date(row.created_at)) +
        "</td><td>" + readerStatus(row.id, row.status) + "</td><td><details><summary>View</summary>" + details + "</details></td></tr>";
    }).join("") : '<tr><td colspan="5" class="empty-cell">No reader expressions of interest in this view.</td></tr>';
  };

  const renderMessages = () => {
    const q = $("contact-inbox-search").value.trim().toLowerCase();
    const rows = messages.filter((row) => (row.full_name + " " + row.email + " " + row.subject + " " + row.topic).toLowerCase().includes(q));
    $("contact-inbox-body").innerHTML = rows.length ? rows.map((row) =>
      "<tr><td><strong>" + esc(row.full_name) + "</strong><small>" + esc(row.email) + "</small></td><td><strong>" +
      esc(row.subject) + "</strong><small>" + esc(pretty(row.topic)) + "</small></td><td>" + esc(date(row.created_at)) +
      "</td><td>" + contactStatus(row.id, row.status) + "</td><td><details><summary>Read message</summary><p>" +
      esc(row.message).replace(/\n/g, "<br>") + "</p></details></td></tr>"
    ).join("") : '<tr><td colspan="5" class="empty-cell">No contact messages in this view.</td></tr>';
  };

  const load = async () => {
    say("Loading private inbox…");
    const [r, c] = await Promise.all([
      client.from("reader_applications").select("id,full_name,email,country,interests,reading_preferences,note,status,created_at").order("created_at", { ascending: false }).limit(200),
      client.from("contact_messages").select("id,full_name,email,topic,subject,message,status,created_at").order("created_at", { ascending: false }).limit(200)
    ]);
    if (r.error || c.error) {
      say((r.error || c.error).message || "The private inbox could not be loaded.", "error");
      return;
    }
    readers = r.data || [];
    messages = c.data || [];
    renderReaders();
    renderMessages();
    say("Private inbox loaded.");
  };

  $("reader-inbox-search").addEventListener("input", renderReaders);
  $("contact-inbox-search").addEventListener("input", renderMessages);
  root.querySelectorAll("[data-inbox-tab]").forEach((button) => button.addEventListener("click", () => {
    root.querySelectorAll("[data-inbox-tab]").forEach((item) => item.classList.toggle("active", item === button));
    const showReaders = button.dataset.inboxTab === "readers";
    $("reader-inbox-panel").hidden = !showReaders;
    $("contact-inbox-panel").hidden = showReaders;
  }));

  root.addEventListener("change", async (event) => {
    const select = event.target.closest("[data-inbox-status]");
    if (!select) return;
    select.disabled = true;
    const table = select.dataset.inboxStatus === "reader" ? "reader_applications" : "contact_messages";
    const { error } = await client.from(table).update({ status: select.value }).eq("id", select.dataset.id);
    select.disabled = false;
    if (error) {
      say("Status could not be updated: " + error.message, "error");
      await load();
    } else {
      const record = (table === "reader_applications" ? readers : messages).find((item) => item.id === select.dataset.id);
      if (record) record.status = select.value;
      say("Status updated.", "success");
    }
  });

  window.addEventListener("bbc-admin-ready", load);
})();