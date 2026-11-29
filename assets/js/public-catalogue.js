// Shared public catalogue adapter. Database-published records override matching curated JSON entries.
(() => {
  const esc = value => String(value ?? "");
  const normalize = row => ({
    id:row.id,slug:row.slug,title:row.title,author:row.author_name,description:row.description||"",
    genre:row.genre||"",publication_date:row.publication_date||"",series:row.series||"",
    cover_url:row.cover_url||"",external_read_url:row.external_read_url||"",
    collections:(row.book_collections||[]).map(link=>link.collections?.slug).filter(Boolean),
    author_url:row.authors?.website_url||"",status:"published"
  });
  async function curated(fallbackUrl){
    try{const response=await fetch(fallbackUrl,{cache:"no-store"});if(!response.ok)return[];const json=await response.json();return Array.isArray(json.books)?json.books:[];}catch{return[];}
  }
  async function publishedRows(){
    if(!window.bbcSupabase)return[];
    const {data,error}=await window.bbcSupabase.from("books")
      .select("id,slug,title,author_name,description,genre,publication_date,series,cover_url,external_read_url,book_collections(collections(slug)),authors(website_url)")
      .eq("review_status","approved").eq("publication_status","published").is("deleted_at",null)
      .order("published_at",{ascending:false});
    if(error)throw error;
    return(data||[]).map(normalize);
  }
  window.bbcCatalogue={
    async getBooks(fallbackUrl){
      const [fallback,live]=await Promise.all([curated(fallbackUrl),publishedRows().catch(error=>{console.warn("BBC live catalogue:",error.message);return[];})]);
      const map=new Map(fallback.map(book=>[book.slug,book]));
      live.forEach(book=>map.set(book.slug,book));
      return [...map.values()];
    },
    async getBook(slug,fallbackUrl){
      if(window.bbcSupabase){
        const {data,error}=await window.bbcSupabase.from("books")
          .select("id,slug,title,author_name,description,genre,publication_date,series,cover_url,external_read_url,book_collections(collections(slug)),authors(website_url)")
          .eq("slug",slug).eq("review_status","approved").eq("publication_status","published").is("deleted_at",null).maybeSingle();
        if(!error&&data)return normalize(data);
      }
      return (await curated(fallbackUrl)).find(book=>book.slug===slug)||null;
    }
  };
})();
