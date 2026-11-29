(() => {
  const client = window.bbcSupabase;
  const view = document.getElementById("dashboard-view");
  if (!view) return;
  const setCount = (id, value) => { document.getElementById(id).textContent = String(value); };
  const loadCounts = async () => {
    if (!client) return;
    const queries = [
      ["books", "book-count", "id", null],
      ["book_submissions", "submission-count", "id", "pending_review"],
      ["posts", "post-count", "id", null],
      ["authors", "author-count", "id", null]
    ];
    const results = await Promise.all(queries.map(async ([table, element, column, status]) => {
      let query = client.from(table).select(column, { count: "exact", head: true });
      if (table !== "authors") query = query.is("deleted_at", null);
      if (status) query = query.eq("status", status);
      const { count, error } = await query;
      return { element, count, error };
    }));
    const failures = [];
    results.forEach(({ element, count, error }) => {
      if (error) { setCount(element, "—"); failures.push(error.message); }
      else setCount(element, count ?? 0);
    });
    if (failures.length) {
      const target = document.getElementById("dashboard-message");
      target.textContent = "Some totals could not be loaded. " + failures[0];
      target.className = "status-message error";
    }
  };
  window.addEventListener("bbc-admin-ready", loadCounts);
})();
