(() => {
  const client = window.bbcSupabase;
  const module = document.getElementById("books-module");
  if (!module || !client) return;
  const $ = id => document.getElementById(id);
  const tbody = $("books-table-body");
  const editor = $("book-editor");
  const formMessage = $("book-editor-message");
  const listMessage = $("books-message");
  let books = [], collections = [], activeUser = null, activeRole = null, editingBook = null;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const slugify = value => value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  const say = (el, text, kind="") => { el.textContent=text; el.className="status-message"+(kind?" "+kind:""); };
  const label = value => String(value || "—").replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());
  const collectionIdsFor = bookId => bookId ? client.from("book_collections").select("collection_id").eq("book_id",bookId) : Promise.resolve({data:[],error:null});
  const load = async () => {
    const [b,c] = await Promise.all([
      client.from("books").select("*").order("updated_at",{ascending:false}),
      client.from("collections").select("id,slug,name,sort_order").order("sort_order")
    ]);
    if(b.error || c.error) {
      say(listMessage, (b.error || c.error).message, "error");
      tbody.innerHTML="<tr><td colspan='4'>The catalogue could not be loaded.</td></tr>";
      return;
    }
    books=b.data || []; collections=c.data || []; render();
    $("book-collection-options").innerHTML=collections.map(c=>'<label class="collection-option"><input type="checkbox" name="collection_ids" value="'+esc(c.id)+'"><span>'+esc(c.name)+'</span></label>').join("");
  };
  const render = () => {
    const q=$("book-search").value.trim().toLowerCase(), filter=$("book-filter").value;
    const shown=books.filter(b=>{
      const matches=(b.title+" "+b.author_name+" "+(b.slug||"")).toLowerCase().includes(q);
      const statusMatch=filter==="all" ? !b.deleted_at : filter==="deleted" ? !!b.deleted_at : filter==="published" ? !b.deleted_at && b.publication_status==="published" && !b.archived_at : filter==="unpublished" ? !b.deleted_at && b.publication_status==="unpublished" : filter==="archived" ? !b.deleted_at && !!b.archived_at : !b.deleted_at && b.review_status===filter;
      return matches && statusMatch;
    });
    if(!shown.length){tbody.innerHTML='<tr><td colspan="4" class="empty-cell">No books match this view yet.</td></tr>';return;}
    tbody.innerHTML=shown.map(b=>{
      const pub=b.publication_status==="published";
      const archived=!!b.archived_at;
      const publicationAction=pub
        ? '<button type="button" data-action="unpublish" data-id="'+esc(b.id)+'">Unpublish</button>'
        : '<button type="button" data-action="publish" data-id="'+esc(b.id)+'">Publish</button>';
      const archiveAction=archived
        ? '<button type="button" data-action="unarchive" data-id="'+esc(b.id)+'">Unarchive</button>'
        : pub
          ? '<button type="button" data-action="archive" data-id="'+esc(b.id)+'">Archive</button>'
          : "";
      const actions=b.deleted_at
        ? '<button type="button" data-action="restore" data-id="'+esc(b.id)+'">Restore</button>'
        : '<button type="button" data-edit="'+esc(b.id)+'">Edit</button>'+publicationAction+archiveAction+'<button type="button" class="danger-action" data-action="delete" data-id="'+esc(b.id)+'">Delete</button>';
      const visibilityLabel=archived ? "Archived · Public" : label(b.publication_status);
      const visibilityClass=archived ? "status-archived" : "status-"+esc(b.publication_status);
      return '<tr><td><strong>'+esc(b.title)+'</strong><small>'+esc(b.author_name)+'</small></td><td><span class="status-pill status-'+esc(b.review_status)+'">'+esc(label(b.review_status))+'</span></td><td><span class="status-pill '+visibilityClass+'">'+esc(visibilityLabel)+'</span></td><td><div class="row-actions">'+actions+'</div></td></tr>';
    }).join("");
  };
  const openEditor = async book => {
    editingBook=book || null; $("book-slug").dataset.touched=""; editor.hidden=false;
    $("book-editor-title").textContent=book?"Edit book":"Add a book";
    editor.reset();
    editor.elements.id.value=book?.id || "";
    const fields=["title","author_name","slug","genre","publication_date","series","description","cover_rights_status","cover_rights_note","external_read_url"];
    fields.forEach(name=>{ if(editor.elements[name]) editor.elements[name].value=book?.[name] ?? (name==="cover_rights_status"?"unverified":"");});
    editor.elements.cover_file.value="";
    $("book-cover-preview").textContent=book?.cover_url?"A public cover is attached.":book?.cover_storage_path?"A private cover is awaiting clearance.":"No book cover is attached yet.";
    const recoverButton=$("recover-submission-cover");
    recoverButton.hidden=true;recoverButton.dataset.path="";
    if(book?.cover_storage_path){const preview=await client.storage.from("book-covers-private").createSignedUrl(book.cover_storage_path,1800);if(preview.data?.signedUrl){const img=document.createElement("img");img.src=preview.data.signedUrl;img.alt="Private cover preview";img.style.cssText="display:block;max-height:180px;max-width:130px;object-fit:contain;margin-top:8px";$("book-cover-preview").appendChild(img);}}
    else if(book && !book.cover_url){
      const {data:linkedSubmission,error:submissionError}=await client.from("book_submissions").select("cover_storage_path").eq("converted_book_id",book.id).not("cover_storage_path","is",null).maybeSingle();
      if(submissionError)say(formMessage,"The original submission cover could not be checked: "+submissionError.message,"error");
      else if(linkedSubmission?.cover_storage_path){recoverButton.hidden=false;recoverButton.dataset.path=linkedSubmission.cover_storage_path;}
    }
    $("approve-book-button").hidden=!book || book.review_status==="approved";
    $("reject-book-button").hidden=!book || book.review_status==="rejected";
    $("book-collection-options").querySelectorAll("input").forEach(input=>input.checked=false);
    if(book){
      const {data,error}=await collectionIdsFor(book.id);
      if(error){say(formMessage,error.message,"error");return;}
      const ids=new Set((data||[]).map(x=>x.collection_id));
      $("book-collection-options").querySelectorAll("input").forEach(input=>input.checked=ids.has(input.value));
    }
    say(formMessage,"");
    editor.scrollIntoView({behavior:"smooth",block:"start"});
  };
  const formData = () => {
    const fd=new FormData(editor), value=name=>String(fd.get(name)||"").trim();
    return {
      title:value("title"), author_name:value("author_name"), slug:slugify(value("slug")||value("title")),
      genre:value("genre")||null, publication_date:value("publication_date")||null, series:value("series")||null,
      description:value("description")||null, cover_rights_status:value("cover_rights_status"), cover_rights_note:value("cover_rights_note")||null, external_read_url:value("external_read_url")||null,
      review_status:editingBook?.review_status || "draft",
      publication_status:editingBook?.publication_status || "unpublished"
    };
  };
  const syncCollections = async (bookId, ids) => {
    const {error:delError}=await client.from("book_collections").delete().eq("book_id",bookId);
    if(delError) throw delError;
    if(ids.length){
      const {error}=await client.from("book_collections").insert(ids.map((collection_id,index)=>({book_id:bookId,collection_id,position:index,assigned_by:activeUser.id})));
      if(error) throw error;
    }
  };
  editor.addEventListener("submit",async event=>{
    event.preventDefault();
    const save=$("save-book-button"); save.disabled=true; save.textContent="Saving…";
    try{
      const payload=formData();
      const coverFile=editor.elements.cover_file.files[0];
      if(coverFile && (coverFile.size>5*1024*1024 || !["image/jpeg","image/png","image/webp"].includes(coverFile.type))) throw new Error("Choose a JPG, PNG or WebP cover no larger than 5 MB.");
      // A replacement cover must be reviewed independently; take a currently public book offline first.
      if(coverFile){payload.publication_status="unpublished";payload.cover_rights_status="unverified";payload.cover_rights_note=null;}
      if(!payload.title || !payload.author_name || !payload.slug) throw new Error("Title, author and slug are required.");
      const selected=[...$("book-collection-options").querySelectorAll("input:checked")].map(x=>x.value);
      let result;
      if(editingBook){
        result=await client.from("books").update(payload).eq("id",editingBook.id).select().single();
      }else{
        result=await client.from("books").insert(payload).select().single();
      }
      if(result.error) throw result.error;
      if(coverFile){
        const ext=coverFile.type==="image/png"?"png":coverFile.type==="image/webp"?"webp":"jpg";
        const path=result.data.id+"/"+crypto.randomUUID()+"."+ext;
        const uploaded=await client.storage.from("book-covers-private").upload(path,coverFile,{contentType:coverFile.type,upsert:false});
        if(uploaded.error) throw uploaded.error;
        const saved=await client.from("books").update({cover_storage_path:path,cover_url:null}).eq("id",result.data.id);
        if(saved.error) throw saved.error;
        result.data.cover_storage_path=path;result.data.cover_url=null;
      }
      await syncCollections(result.data.id,selected);
      say(formMessage,"Book saved. It remains unpublished until approved and cleared for publication.","success");
      await load(); await openEditor(result.data);
    }catch(error){say(formMessage,error.message || "The book could not be saved.","error");}
    finally{save.disabled=false;save.innerHTML='Save draft <span>→</span>';}
  });
  const updateBook = async (book,patch) => {
    const {data,error}=await client.from("books").update(patch).eq("id",book.id)
      .select("id,review_status,publication_status,deleted_at,archived_at,cover_url").maybeSingle();
    if(error) throw error;
    if(!data) throw new Error("No book record was updated. Refresh the catalogue and confirm your administrator session is still active.");
    return data;
  };
  $("recover-submission-cover").addEventListener("click",async()=>{
    if(!editingBook)return;
    const button=$("recover-submission-cover"),sourcePath=button.dataset.path;
    if(!sourcePath)return;
    button.disabled=true;button.textContent="Importing cover…";
    let uploadedPath=null;
    try{
      const {data:blob,error:downloadError}=await client.storage.from("submission-covers").download(sourcePath);
      if(downloadError||!blob)throw downloadError||new Error("The original submitted cover could not be downloaded.");
      const mime=blob.type||"image/jpeg";
      const ext=mime==="image/png"?"png":mime==="image/webp"?"webp":mime==="image/jpeg"?"jpg":null;
      if(!ext)throw new Error("The submitted cover is not a supported image type.");
      uploadedPath=editingBook.id+"/"+crypto.randomUUID()+"."+ext;
      const {error:uploadError}=await client.storage.from("book-covers-private").upload(uploadedPath,blob,{contentType:mime,upsert:false});
      if(uploadError)throw uploadError;
      const {error:saveError}=await client.from("books").update({cover_storage_path:uploadedPath}).eq("id",editingBook.id).select("id").single();
      if(saveError)throw saveError;
      say(formMessage,"The original submitted cover is now attached to this book's private review record. It is not public yet; record the rights evidence before publishing.","success");
      await load();await openEditor(books.find(item=>item.id===editingBook.id));
    }catch(error){
      if(uploadedPath)await client.storage.from("book-covers-private").remove([uploadedPath]);
      say(formMessage,error.message||"The submitted cover could not be imported.","error");
    }finally{button.disabled=false;button.textContent="Import original author-submitted cover";}
  });
  $("approve-book-button").addEventListener("click",async()=>{
    if(!editingBook)return;
    const selected=[...$("book-collection-options").querySelectorAll("input:checked")].map(x=>x.value);
    if(!selected.length)return say(formMessage,"Choose at least one catalogue collection before approval.","error");
    try{
      await syncCollections(editingBook.id,selected);
      const {error}=await client.from("books").update({review_status:"approved",approved_at:new Date().toISOString(),approved_by:activeUser.id}).eq("id",editingBook.id);
      if(error)throw error;
      say(formMessage,"Book approved and collections saved.","success");
      await load(); await openEditor(books.find(x=>x.id===editingBook.id));
    }catch(error){say(formMessage,error.message,"error");}
  });
  $("reject-book-button").addEventListener("click",async()=>{
    if(!editingBook)return;
    if(!await window.bbcConfirm("Reject this book? It will remain private and can be edited and resubmitted for review.", { title: "Reject book", confirmLabel: "Reject book", danger: true }))return;
    try{
      const {error}=await client.from("books").update({review_status:"rejected",publication_status:"unpublished",approved_at:null,approved_by:null}).eq("id",editingBook.id);
      if(error)throw error;
      say(formMessage,"Book rejected. It remains private and can be edited later.","success");
      await load(); await openEditor(books.find(x=>x.id===editingBook.id));
    }catch(error){say(formMessage,error.message,"error");}
  });
  tbody.addEventListener("click",async event=>{
    const edit=event.target.closest("[data-edit]");
    if(edit){const book=books.find(x=>x.id===edit.dataset.edit);if(book)openEditor(book);return;}
    const action=event.target.closest("[data-action]"); if(!action)return;
    const book=books.find(x=>x.id===action.dataset.id); if(!book)return;
    const type=action.dataset.action;
    try{
      if(type==="restore"){
        if(!await window.bbcConfirm('Restore "'+book.title+'" to the active catalogue records as an unpublished book?', { title: "Restore book", confirmLabel: "Restore book" }))return;
        const restored=await updateBook(book,{deleted_at:null,publication_status:"unpublished",archived_at:null});
        if(restored.deleted_at!==null || restored.publication_status!=="unpublished")throw new Error("The database did not confirm that the book was restored.");
      }else if(type==="publish"){
        if(book.review_status!=="approved"){
          await openEditor(book);say(formMessage,"Approve this book before publishing. The approval control is available in this editor.","error");return;
        }
        if(!["permission_granted","licensed","public_domain"].includes(book.cover_rights_status)){
          await openEditor(book);say(formMessage,"Before publishing, confirm the cover permission status in this editor.","error");return;
        }
        if(!String(book.cover_rights_note||"").trim()){
          await openEditor(book);say(formMessage,"Add a private note identifying who granted permission, the licence, or the public-domain basis.","error");return;
        }
        if(!book.cover_storage_path&&!book.cover_url){
          await openEditor(book);say(formMessage,"This book has no cover attached yet. Upload a cleared cover, or import its original author-submitted cover if that option is available.","error");return;
        }
        const {data:assigned,error:assignmentError}=await collectionIdsFor(book.id);
        if(assignmentError)throw assignmentError;
        if(!assigned?.length){
          await openEditor(book);say(formMessage,"Assign this book to at least one public collection before publishing.","error");return;
        }
        if(!await window.bbcConfirm('Publish "'+book.title+'" to its selected public collection(s)?', { title: "Publish book", confirmLabel: "Publish book" }))return;
        if(book.cover_storage_path){
          const promoted=await client.functions.invoke("publish-book-cover",{body:{book_id:book.id}});
          if(promoted.error){
            let message=promoted.error.message || "The cover could not be published.";
            try{const response=promoted.error.context;if(response?.clone){const body=await response.clone().json();if(body?.error)message=body.error;}}catch{}
            throw new Error(message);
          }
          if(promoted.data?.error)throw new Error(promoted.data.error);
        }
        const updated=await updateBook(book,{publication_status:"published",published_at:new Date().toISOString(),published_by:activeUser.id,archived_at:null});
        if(updated.publication_status!=="published")throw new Error("The database did not confirm that this book was published.");
      }else if(type==="unpublish"){
        if(!await window.bbcConfirm('Unpublish "'+book.title+'" completely? It will disappear from every public collection and its public book page.', { title: "Unpublish book", confirmLabel: "Unpublish" }))return;
        const past=collections.find(item=>item.slug==="past-features");
        const {data:assigned,error:assignmentError}=await collectionIdsFor(book.id);
        if(assignmentError)throw assignmentError;
        const remaining=(assigned||[]).map(item=>item.collection_id).filter(id=>id!==past?.id);
        await syncCollections(book.id,remaining);
        const updated=await updateBook(book,{publication_status:"unpublished",archived_at:null});
        if(updated.publication_status!=="unpublished" || updated.archived_at!==null)throw new Error("The database did not confirm that the book was unpublished.");
      }else if(type==="archive"){
        if(book.publication_status!=="published")throw new Error("Publish this book before moving it to Past Features.");
        if(!await window.bbcConfirm('Move "'+book.title+'" to Past Features? It will remain publicly visible there, leave the active Featured shelf, and keep any other collection assignments.', { title: "Move to Past Features", confirmLabel: "Move to Past Features" }))return;
        const past=collections.find(item=>item.slug==="past-features");
        const featured=collections.find(item=>item.slug==="featured");
        if(!past)throw new Error('The "Past Features" collection is missing. Create or restore that collection before archiving books.');
        const {data:assigned,error:assignmentError}=await collectionIdsFor(book.id);
        if(assignmentError)throw assignmentError;
        const ids=new Set((assigned||[]).map(item=>item.collection_id));
        if(featured)ids.delete(featured.id);
        ids.add(past.id);
        await syncCollections(book.id,[...ids]);
        const updated=await updateBook(book,{publication_status:"published",archived_at:new Date().toISOString()});
        if(updated.publication_status!=="published" || !updated.archived_at)throw new Error("The database did not confirm that the book was moved to Past Features.");
      }else if(type==="unarchive"){
        if(!await window.bbcConfirm('Remove "'+book.title+'" from Past Features? It will remain published; you can assign it to an active collection in Edit.', { title: "Remove from Past Features", confirmLabel: "Unarchive book" }))return;
        const past=collections.find(item=>item.slug==="past-features");
        const {data:assigned,error:assignmentError}=await collectionIdsFor(book.id);
        if(assignmentError)throw assignmentError;
        const remaining=(assigned||[]).map(item=>item.collection_id).filter(id=>id!==past?.id);
        await syncCollections(book.id,remaining);
        const updated=await updateBook(book,{publication_status:"published",archived_at:null});
        if(updated.publication_status!=="published" || updated.archived_at!==null)throw new Error("The database did not confirm that the book was removed from Past Features.");
      }else if(type==="delete"){
        if(!await window.bbcConfirm('Move "'+book.title+'" to deleted records? This is a soft delete and can be recovered by an administrator.', { title: "Move book to deleted", confirmLabel: "Move to deleted", danger: true }))return;
        const updated=await updateBook(book,{deleted_at:new Date().toISOString(),publication_status:"unpublished",archived_at:null});
        if(!updated.deleted_at)throw new Error("The database did not confirm that the book was moved to deleted records.");
      }
      say(listMessage,"Book updated.","success"); await load();
    }catch(error){say(listMessage,error.message,"error");}
  });
  $("new-book-button").addEventListener("click",()=>openEditor(null));
  $("cancel-book-edit").addEventListener("click",()=>{editor.hidden=true;editingBook=null;});
  $("book-search").addEventListener("input",render);
  $("book-filter").addEventListener("change",render);
  $("book-slug").dataset.touched="";
  $("book-title").addEventListener("input",()=>{if(!$("book-slug").dataset.touched)$("book-slug").value=slugify($("book-title").value);});
  $("book-slug").addEventListener("input",()=>{$("book-slug").dataset.touched="true";});
  window.addEventListener("bbc-admin-ready",event=>{activeUser=event.detail.user;activeRole=event.detail.role;load();});
})();
