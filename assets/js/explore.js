// Explore page shows a five-book preview for every collection; full catalogues live on their own page.
async function renderExploreCollections() {
  const sections = document.querySelectorAll(".explore-collection[data-collection]");
  if (!sections.length) return;
  const labels = {
    featured: "Featured Books", recommended: "Recommended Books",
    "worth-discovering": "Worth Discovering", "coming-soon": "Coming Soon",
    "past-features": "Past Features"
  };
  try {
    const books = window.bbcCatalogue
      ? await window.bbcCatalogue.getBooks("../data/books.json")
      : (await fetch("../data/books.json", { cache: "no-store" })).json().then(data => data.books || []);
    sections.forEach(section => {
      const key = section.dataset.collection;
      const matches = books.filter(book => book && Array.isArray(book.collections)
        && book.collections.includes(key) && book.slug && book.title && book.author && book.cover_url);
      const ordered = window.bbcCatalogue?.sortByCollectionAdded
        ? window.bbcCatalogue.sortByCollectionAdded(matches, key) : matches;
      const preview = ordered.slice(0, 5);
      const emptyState = section.querySelector(".explore-empty-state");
      const container = section.querySelector(".container");
      if (!preview.length) {
        if (emptyState) emptyState.hidden = false;
        return;
      }
      if (emptyState) emptyState.remove();
      const grid = document.createElement("div");
      grid.className = "explore-book-grid explore-book-grid-covers";
      preview.forEach(book => {
        const article = document.createElement("article");
        article.className = "explore-book-card explore-book-card-cover";
        const href = "book.html?slug=" + encodeURIComponent(book.slug);
        const coverLink = document.createElement("a");
        coverLink.className = "explore-book-cover-link";
        coverLink.href = href;
        coverLink.setAttribute("aria-label", "Read about " + book.title + " by " + book.author);
        const cover = document.createElement("img");
        cover.className = "explore-book-cover";
        cover.src = book.cover_url;
        cover.alt = "Cover of " + book.title + " by " + book.author;
        cover.loading = "lazy"; cover.decoding = "async";
        coverLink.appendChild(cover); article.appendChild(coverLink);
        const meta = document.createElement("div"); meta.className = "explore-book-meta";
        const label = document.createElement("span"); label.className = "explore-book-label";
        label.textContent = labels[key] || "Better Book Club";
        meta.appendChild(label);
        const title = document.createElement("h3"); title.className = "explore-book-title";
        const titleLink = document.createElement("a"); titleLink.href = href; titleLink.textContent = book.title;
        title.appendChild(titleLink); meta.appendChild(title);
        const author = document.createElement("p"); author.className = "explore-book-author";
        author.textContent = "by " + book.author; meta.appendChild(author);
        if (book.genre) {
          const genre = document.createElement("span"); genre.className = "explore-book-genre";
          genre.textContent = book.genre; meta.appendChild(genre);
        }
        const more = document.createElement("a"); more.className = "explore-book-read-more";
        more.href = href; more.textContent = "Discover this book"; meta.appendChild(more);
        article.appendChild(meta); grid.appendChild(article);
      });
      container.appendChild(grid);
      const more = document.createElement("p");
      more.className = "explore-see-more";
      const link = document.createElement("a");
      link.href = "collection.html?collection=" + encodeURIComponent(key);
      link.textContent = "See more of " + (labels[key] || "this collection");
      more.appendChild(link);
      container.appendChild(more);
    });
  } catch (error) {
    console.warn("Better Book Club catalogue:", error.message);
  }
}
renderExploreCollections();
