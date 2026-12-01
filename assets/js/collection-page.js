(() => {
  const labels = {
    featured: { title: "Featured Books", description: "Books receiving a special place in the Better Book Club collection." },
    recommended: { title: "Recommended Books", description: "Books we believe are worth passing along to readers, for reasons that go beyond the noise." },
    "worth-discovering": { title: "Worth Discovering", description: "Not a popularity chart. A space for noteworthy books that deserve a little more attention." },
    "coming-soon": { title: "Coming Soon", description: "A preview of approved books we’re preparing to feature next." },
    "past-features": { title: "Past Features", description: "A growing archive of books that have already had their moment with Better Book Club." }
  };
  const params = new URLSearchParams(window.location.search);
  const requestedKey = params.get("collection") || "featured";
  const key = Object.prototype.hasOwnProperty.call(labels, requestedKey) ? requestedKey : "featured";
  const config = labels[key];
  const title = document.getElementById("collection-title");
  const description = document.getElementById("collection-description");
  const count = document.getElementById("collection-count");
  const grid = document.getElementById("collection-books");
  const empty = document.getElementById("collection-empty");
  const more = document.getElementById("collection-load-more");
  const pageSize = 12;
  let books = [], shown = 0;

  title.textContent = config.title;
  description.textContent = config.description;
  document.title = config.title + " — Better Book Club";
  const pageUrl = new URL(window.location.pathname, window.location.origin); pageUrl.searchParams.set("collection", key);
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
  canonical.href = pageUrl.href;
  const setMeta = (selector, attribute, value) => {
    let node = document.head.querySelector(selector);
    if (!node) { node = document.createElement("meta"); node.setAttribute(attribute, selector.includes("property=") ? selector.match(/property="([^"]+)"/)[1] : selector.match(/name="([^"]+)"/)[1]); document.head.appendChild(node); }
    node.setAttribute("content", value);
  };
  setMeta('meta[name="description"]', "name", config.description);
  setMeta('meta[property="og:title"]', "property", document.title);
  setMeta('meta[property="og:description"]', "property", config.description);
  setMeta('meta[property="og:url"]', "property", pageUrl.href);
  setMeta('meta[property="og:type"]', "property", "website");
  document.querySelectorAll(".collection-nav a").forEach(link => {
    if (new URL(link.href).searchParams.get("collection") === key) link.setAttribute("aria-current", "page");
  });

  const makeCard = book => {
    const article = document.createElement("article");
    article.className = "explore-book-card explore-book-card-cover";
    const href = "book.html?slug=" + encodeURIComponent(book.slug);
    const coverLink = document.createElement("a");
    coverLink.className = "explore-book-cover-link";
    coverLink.href = href;
    coverLink.setAttribute("aria-label", "Read about " + book.title + " by " + book.author);
    const image = document.createElement("img");
    image.className = "explore-book-cover";
    image.src = book.cover_url;
    image.alt = "Cover of " + book.title + " by " + book.author;
    image.loading = "lazy"; image.decoding = "async";
    coverLink.appendChild(image);
    const meta = document.createElement("div"); meta.className = "explore-book-meta";
    const kicker = document.createElement("span"); kicker.className = "explore-book-label"; kicker.textContent = config.title;
    const heading = document.createElement("h2"); heading.className = "explore-book-title";
    const titleLink = document.createElement("a"); titleLink.href = href; titleLink.textContent = book.title;
    heading.appendChild(titleLink);
    const author = document.createElement("p"); author.className = "explore-book-author"; author.textContent = "by " + book.author;
    meta.append(kicker, heading, author);
    if (book.genre) { const genre = document.createElement("span"); genre.className = "explore-book-genre"; genre.textContent = book.genre; meta.appendChild(genre); }
    const action = document.createElement("a"); action.className = "explore-book-read-more"; action.href = href; action.textContent = "Discover this book";
    meta.appendChild(action);
    article.append(coverLink, meta);
    return article;
  };

  const appendNextPage = () => {
    const next = books.slice(shown, shown + pageSize);
    next.forEach(book => grid.appendChild(makeCard(book)));
    shown += next.length;
    count.textContent = "Showing " + shown + " of " + books.length + " books";
    more.hidden = shown >= books.length;
  };

  more.addEventListener("click", appendNextPage);
  (async () => {
    try {
      const all = window.bbcCatalogue
        ? await window.bbcCatalogue.getBooks("../data/books.json")
        : (await fetch("../data/books.json", { cache: "no-store" })).json().then(data => data.books || []);
      const matches = all.filter(book => book && Array.isArray(book.collections)
        && book.collections.includes(key) && book.slug && book.title && book.author && book.cover_url);
      books = window.bbcCatalogue?.sortByCollectionAdded
        ? window.bbcCatalogue.sortByCollectionAdded(matches, key) : matches;
      if (!books.length) {
        count.textContent = "0 books";
        empty.hidden = false;
        return;
      }
      appendNextPage();
    } catch (error) {
      count.textContent = "This collection could not be loaded right now.";
      empty.hidden = false;
      console.warn("Better Book Club collection:", error.message);
    }
  })();
})();
