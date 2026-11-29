(async()=>{
const list=document.getElementById("journal-list"),article=document.getElementById("journal-article"),content=document.getElementById("journal-article-content");
if(!list||!window.bbcSupabase)return;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const params=new URLSearchParams(location.search),slug=params.get("slug");
const {data,error}=await window.bbcSupabase.from("posts").select("slug,title,excerpt,body,cover_image_url,published_at").eq("status","published").is("deleted_at",null).order("published_at",{ascending:false});
if(error){list.innerHTML="<p class='journal-empty'>Journal stories are temporarily unavailable. Please try again later.</p>";return;}
const posts=data||[];
if(slug){
const post=posts.find(p=>p.slug===slug);
if(!post){list.innerHTML="<p class='journal-empty'>That journal story could not be found.</p>";return;}
list.hidden=true;article.hidden=false;document.title=post.title+" — Club Journal | Better Book Club";
const paragraphs=String(post.body||"").split(/\r?\n\s*\r?\n/).map(x=>x.trim()).filter(Boolean).map(x=>"<p>"+esc(x).replace(/\r?\n/g,"<br>")+"</p>").join("");
content.innerHTML=(post.cover_image_url?"<img class='journal-article-cover' src='"+esc(post.cover_image_url)+"' alt=''>":"")+"<p class='eyebrow'>CLUB JOURNAL · "+esc(new Date(post.published_at).toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"}))+"</p><h1>"+esc(post.title)+"</h1>"+(post.excerpt?"<p class='journal-article-excerpt'>"+esc(post.excerpt)+"</p>":"")+"<div class='journal-article-body'>"+paragraphs+"</div>";
return;
}
if(!posts.length){list.innerHTML="<p class='journal-empty'>No stories have been published just yet. Check back soon.</p>";return;}
list.innerHTML="<div class='journal-grid'>"+posts.map(p=>"<article class='journal-card'>"+(p.cover_image_url?"<a href='journal.html?slug="+encodeURIComponent(p.slug)+"'><img src='"+esc(p.cover_image_url)+"' alt='' loading='lazy'></a>":"")+"<p class='eyebrow'>"+esc(new Date(p.published_at).toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"}))+"</p><h2><a href='journal.html?slug="+encodeURIComponent(p.slug)+"'>"+esc(p.title)+"</a></h2>"+(p.excerpt?"<p>"+esc(p.excerpt)+"</p>":"")+"<a class='journal-read-more' href='journal.html?slug="+encodeURIComponent(p.slug)+"'>Read story ↗</a></article>").join("")+"</div>";
})();
