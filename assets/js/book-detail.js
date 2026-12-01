(async function renderBookDetail() {
  const root = document.getElementById("book-detail-content");
  if (!root) return;
  const slug = new URLSearchParams(window.location.search).get("slug");
  const escapeHtml = value => String(value || "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  try {
    const book = window.bbcCatalogue ? await window.bbcCatalogue.getBook(slug,"../data/books.json") : (await fetch("../data/books.json",{cache:"no-store"})).json().then(data=>(data.books||[]).find(item=>item.slug===slug));
    if (!book) { let robots = document.head.querySelector('meta[name="robots"]'); if (!robots) { robots = document.createElement("meta"); robots.name = "robots"; document.head.appendChild(robots); } robots.content = "noindex,follow"; root.innerHTML = "<p class='eyebrow'>Better Book Club</p><h1>We couldn't find that book.</h1><p>Please return to the collections and choose another title.</p><a class='book-detail-cta' href='explore.html'>Explore books</a>"; return; }
    document.title = book.title + " by " + book.author + " | Better Book Club";
    const pageUrl = new URL(window.location.pathname, window.location.origin); pageUrl.searchParams.set("slug", slug);
    const meta = (selector, attr, value) => {
      let node = document.head.querySelector(selector);
      if (!node) { node = document.createElement("meta"); node.setAttribute(attr, selector.match(/property=/) ? selector.match(/property="([^"]+)"/)[1] : selector.match(/name="([^"]+)"/)[1]); document.head.appendChild(node); }
      node.setAttribute("content", value);
    };
    const description = (book.description || ("Discover " + book.title + " by " + book.author + " in the Better Book Club collection.")).slice(0, 300);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = pageUrl.href;
    meta('meta[name="description"]', "name", description);
    meta('meta[property="og:title"]', "property", document.title);
    meta('meta[property="og:description"]', "property", description);
    meta('meta[property="og:url"]', "property", pageUrl.href);
    meta('meta[property="og:type"]', "property", "book");
    meta('meta[name="twitter:card"]', "name", book.cover_url ? "summary_large_image" : "summary");
    if (book.cover_url) meta('meta[property="og:image"]', "property", book.cover_url);
    const bookSchema = { "@context": "https://schema.org", "@type": "Book", "name": book.title, "author": { "@type": "Person", "name": book.author }, "description": description, "url": pageUrl.href };
    if (book.cover_url) bookSchema.image = book.cover_url;
    if (book.genre) bookSchema.genre = book.genre;
    if (book.publication_date) bookSchema.datePublished = book.publication_date;
    let schemaNode = document.getElementById("bbc-book-structured-data");
    if (!schemaNode) { schemaNode = document.createElement("script"); schemaNode.id = "bbc-book-structured-data"; schemaNode.type = "application/ld+json"; document.head.appendChild(schemaNode); }
    schemaNode.textContent = JSON.stringify(bookSchema).replace(/</g, "\\u003c");
    const image = book.cover_url ? "<img class='book-detail-cover' src='" + escapeHtml(book.cover_url) + "' alt='Cover of " + escapeHtml(book.title) + " by " + escapeHtml(book.author) + "'>" : "";
    const badge = book.status === "past-feature" ? "Past feature" : (book.collections || []).includes("featured") ? "Featured book" : (book.collections || []).includes("worth-discovering") ? "Worth discovering" : "BBC book";
    const facts = [book.genre, book.publication_date ? "First published " + book.publication_date : "", book.series || ""].filter(Boolean);
    root.innerHTML = "<div class='book-detail-layout'><div class='book-detail-art'>" + image + "</div><div class='book-detail-copy'><p class='eyebrow'>" + escapeHtml(badge) + "</p><h1>" + escapeHtml(book.title) + "</h1><p class='book-detail-byline'>by " + escapeHtml(book.author) + "</p><p class='book-detail-facts'>" + facts.map(escapeHtml).join(" <span aria-hidden='true'>·</span> ") + "</p><div class='book-detail-description'><h2>About the book</h2><p>" + escapeHtml(book.description || "A fuller description for this title is being prepared.") + "</p></div><div class='book-detail-actions'><a class='book-detail-cta' href='" + escapeHtml(book.external_read_url || book.detail_source_url || book.source_url || "#") + "' target='_blank' rel='noopener noreferrer'>Visit publication page ↗</a>" + (book.author_url ? "<a class='book-detail-secondary' href='" + escapeHtml(book.author_url) + "' target='_blank' rel='noopener noreferrer'>Visit the author's website</a>" : "") + "</div></div></div>";
  } catch (error) { let robots = document.head.querySelector('meta[name="robots"]'); if (!robots) { robots = document.createElement("meta"); robots.name = "robots"; document.head.appendChild(robots); } robots.content = "noindex,follow"; root.innerHTML = "<h1>Book details are temporarily unavailable.</h1><p>Please try again later or return to the catalogue.</p>"; console.warn("Better Book Club book detail:", error.message); }
})();
