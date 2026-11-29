(() => {
  const client=window.bbcSupabase,root=document.getElementById("posts-module");
  if(!root||!client)return;
  const $=id=>document.getElementById(id);
  let posts=[],activeUser=null,editing=null;
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const say=(el,msg,kind="")=>{el.textContent=msg;el.className="status-message"+(kind?" "+kind:"");};
  const slugify=v=>v.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const date=v=>v?new Date(v).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}):"—";
  const load=async()=>{
    const {data,error}=await client.from("posts").select("*").eq("origin","admin_created").order("updated_at",{ascending:false});
    if(error){say($("posts-message"),error.message,"error");return;}
    posts=data||[];render();
  };
  const render=()=>{
    const q=$("post-search").value.trim().toLowerCase(),filter=$("post-filter").value;
    const rows=posts.filter(p=>{
      const match=(p.title+" "+p.slug).toLowerCase().includes(q);
      const state=filter==="all"?!p.deleted_at:filter==="deleted"?!!p.deleted_at:!p.deleted_at&&p.status===filter;
      return match&&state;
    });
    $("posts-table-body").innerHTML=rows.length?rows.map(p=>{
      const actions=p.deleted_at?'<button type="button" data-post-action="restore" data-id="'+esc(p.id)+'">Restore</button>':
        '<button type="button" data-post-edit="'+esc(p.id)+'">Edit</button>'+
        (p.status==="published"?'<button type="button" data-post-action="unpublish" data-id="'+esc(p.id)+'">Unpublish</button>':'<button type="button" data-post-action="publish" data-id="'+esc(p.id)+'">Publish</button>')+
        '<button type="button" data-post-action="archive" data-id="'+esc(p.id)+'">Archive</button>'+
        '<button type="button" class="danger-action" data-post-action="delete" data-id="'+esc(p.id)+'">Delete</button>';
      return '<tr><td><strong>'+esc(p.title)+'</strong><small>'+esc(p.slug)+'</small></td><td>BBC admin</td><td><span class="status-pill status-'+esc(p.status)+'">'+esc(p.deleted_at?"Deleted":p.status)+'</span></td><td>'+esc(date(p.updated_at))+'</td><td><div class="row-actions">'+actions+'</div></td></tr>';
    }).join(""):'<tr><td colspan="5" class="empty-cell">No posts in this view.</td></tr>';
  };
  const open=p=>{
    editing=p||null;$("post-editor").hidden=false;$("post-editor").reset();
    $("post-editor-title").textContent=p?"Edit post":"Write a post";
    $("post-editor").elements.id.value=p?.id||"";
    ["title","slug","excerpt","body","cover_image_url"].forEach(k=>{if($("post-editor").elements[k])$("post-editor").elements[k].value=p?.[k]||"";});
    $("publish-post-button").hidden=p?.status==="published";
    $("post-slug").dataset.touched="";
    say($("post-editor-message"),"");
    $("post-editor").scrollIntoView({behavior:"smooth",block:"start"});
  };
  const save=async publish=>{
    const fd=new FormData($("post-editor")),v=k=>String(fd.get(k)||"").trim();
    const payload={title:v("title"),slug:slugify(v("slug")||v("title")),excerpt:v("excerpt")||null,body:v("body"),cover_image_url:v("cover_image_url")||null};
    if(!payload.title||!payload.slug||!payload.body)throw new Error("Title, slug and post content are required.");
    let result;
    if(editing)result=await client.from("posts").update({...payload,updated_by:activeUser.id}).eq("id",editing.id).select().single();
    else result=await client.from("posts").insert({...payload,origin:"admin_created",status:"draft",created_by:activeUser.id,updated_by:activeUser.id}).select().single();
    if(result.error)throw result.error;
    if(publish){
      const {error}=await client.from("posts").update({status:"published",published_at:new Date().toISOString(),published_by:activeUser.id,updated_by:activeUser.id}).eq("id",result.data.id);
      if(error)throw error;
    }
    await load();editing=posts.find(p=>p.id===result.data.id)||null;
    if(editing)open(editing);else $("post-editor").hidden=true;
    say($("post-editor-message"),publish?"Post saved and published.":"Draft saved.","success");
  };
  $("post-editor").addEventListener("submit",async e=>{
    e.preventDefault();const b=e.submitter;b.disabled=true;
    try{await save(false);}catch(err){say($("post-editor-message"),err.message,"error");}
    finally{b.disabled=false;}
  });
  $("publish-post-button").addEventListener("click",async()=>{
    const b=$("publish-post-button");b.disabled=true;
    try{await save(true);}catch(err){say($("post-editor-message"),err.message,"error");}
    finally{b.disabled=false;}
  });
  $("posts-table-body").addEventListener("click",async e=>{
    const edit=e.target.closest("[data-post-edit]");
    if(edit){const p=posts.find(x=>x.id===edit.dataset.postEdit);if(p)open(p);return;}
    const action=e.target.closest("[data-post-action]");if(!action)return;
    const p=posts.find(x=>x.id===action.dataset.id);if(!p)return;
    const type=action.dataset.postAction;
    try{
      let patch={},question="";
      if(type==="publish"){patch={status:"published",published_at:new Date().toISOString(),published_by:activeUser.id};question='Publish "'+p.title+'"?';}
      if(type==="unpublish"){patch={status:"unpublished"};question='Unpublish "'+p.title+'"?';}
      if(type==="archive"){patch={status:"archived",archived_at:new Date().toISOString()};question='Archive "'+p.title+'"?';}
      if(type==="delete"){patch={deleted_at:new Date().toISOString(),status:"unpublished"};question='Move "'+p.title+'" to deleted posts?';}
      if(type==="restore"){patch={deleted_at:null,status:"draft"};question='Restore "'+p.title+'" as a draft?';}
      if(!await window.bbcConfirm(question, { title: "Confirm journal action", confirmLabel: "Continue", danger: type === "delete" }))return;
      const {error}=await client.from("posts").update({...patch,updated_by:activeUser.id}).eq("id",p.id);
      if(error)throw error;
      say($("posts-message"),"Post updated.","success");await load();
    }catch(err){say($("posts-message"),err.message,"error");}
  });
  $("new-post-button").addEventListener("click",()=>open(null));
  $("close-post-editor").addEventListener("click",()=>$("post-editor").hidden=true);
  $("post-search").addEventListener("input",render);
  $("post-filter").addEventListener("change",render);
  $("post-title").addEventListener("input",()=>{if(!$("post-slug").dataset.touched)$("post-slug").value=slugify($("post-title").value);});
  $("post-slug").addEventListener("input",()=>{$("post-slug").dataset.touched="true";});
  window.addEventListener("bbc-admin-ready",e=>{activeUser=e.detail.user;load();});
})();
