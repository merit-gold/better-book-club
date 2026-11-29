// Shared public catalogue adapter. Only approved, published database records are exposed.
(() => {
  const normalize = row => {
    const collectionMeta = Object.fromEntries((row.book_collections || [])
      .filter(link => link.collections?.slug)
      .map(link => [link.collections.slug, {
        assigned_at: link.assigned_at || null,
        position: Number.isFinite(link.position) ? link.position : null
      }]));
    return {
      id: row.id, slug: row.slug, title: row.title, author: row.author_name,
      description: row.description || "", genre: row.genre || "",
      publication_date: row.publication_date || "", series: row.series || "",
      cover_url: row.cover_url || "", external_read_url: row.external_read_url || "",
      collections: Object.keys(collectionMeta), collection_meta: collectionMeta,
      created_at: row.created_at || null, published_at: row.published_at || null,
      status: "published"
    };
  };
  async function curated(fallbackUrl) {
    try {
      const response = await fetch(fallbackUrl, { cache: "no-store" });
      if (!response.ok) return [];
      const json = await response.json();
      return Array.isArray(json.books) ? json.books : [];
    } catch { return []; }
  }
  async function publishedRows() {
    if (!window.bbcSupabase) return [];
    const { data, error } = await window.bbcSupabase.from("books")
      .select("id,slug,title,author_name,description,genre,publication_date,series,cover_url,external_read_url,created_at,published_at,book_collections(assigned_at,position,collections(slug))")
      .eq("review_status", "approved").eq("publication_status", "published").is("deleted_at", null)
      .order("published_at", { ascending: false });
    if (error) throw error;
    return (data || []).map(normalize);
  }
  const sortByCollectionAdded = (books, slug) => books.map((book, index) => ({ book, index }))
    .sort((a, b) => {
      const am = a.book.collection_meta?.[slug] || {};
      const bm = b.book.collection_meta?.[slug] || {};
      const at = am.assigned_at ? Date.parse(am.assigned_at) : 0;
      const bt = bm.assigned_at ? Date.parse(bm.assigned_at) : 0;
      if (at !== bt) return bt - at;
      const ac = a.book.created_at ? Date.parse(a.book.created_at) : 0;
      const bc = b.book.created_at ? Date.parse(b.book.created_at) : 0;
      if (ac !== bc) return bc - ac;
      const ap = a.book.published_at ? Date.parse(a.book.published_at) : 0;
      const bp = b.book.published_at ? Date.parse(b.book.published_at) : 0;
      return ap !== bp ? bp - ap : a.index - b.index;
    }).map(item => item.book);
  window.bbcCatalogue = {
    sortByCollectionAdded,
    async getBooks(fallbackUrl) {
      const [fallback, live] = await Promise.all([
        curated(fallbackUrl),
        publishedRows().catch(error => { console.warn("BBC live catalogue:", error.message); return []; })
      ]);
      const map = new Map(fallback.map(book => [book.slug, book]));
      live.forEach(book => map.set(book.slug, book));
      return [...map.values()];
    },
    async getBook(slug, fallbackUrl) {
      if (window.bbcSupabase) {
        try {
          const { data, error } = await window.bbcSupabase.from("books")
            .select("id,slug,title,author_name,description,genre,publication_date,series,cover_url,external_read_url,created_at,published_at,book_collections(assigned_at,position,collections(slug))")
            .eq("slug", slug).eq("review_status", "approved").eq("publication_status", "published").is("deleted_at", null).maybeSingle();
          if (!error && data) return normalize(data);
        } catch (error) {
          console.warn("BBC live book profile:", error.message);
        }
      }
      return (await curated(fallbackUrl)).find(book => book.slug === slug) || null;
    }
  };
})();
