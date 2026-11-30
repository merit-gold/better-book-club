(() => {
  const client=window.bbcSupabase, root=document.getElementById("review-module");
  if(!root || !client)return;
  const $=id=>document.getElementById(id);
  let submissions=[],authors=[],collections=[],invitations=[],activeUser=null,selectedSubmission=null,editingAuthor=null;
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const say=(el,msg,kind="")=>{el.textContent=msg;el.className="status-message"+(kind?" "+kind:"");};
  const date=v=>v?new Date(v).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}):"—";
  const label=v=>String(v||"—").replace(/_/g," ").replace(/\b\w/g,c=>c.toUpperCase());
  const loadAll=async()=>{
    const [s,a,c,i]=await Promise.all([
      client.from("book_submissions").select("*").is("deleted_at",null).order("created_at",{ascending:false}),
      client.from("authors").select("*").order("display_name"),
      client.from("collections").select("id,name,sort_order").eq("is_active",true).order("sort_order"),
      client.from("author_invitations").select("author_id,status,invited_at,last_error,attempt_count")
    ]);
    if(s.error||a.error||c.error||i.error){say($("submissions-message"),(s.error||a.error||c.error||i.error).message,"error");return;}
    submissions=s.data||[];authors=a.data||[];collections=c.data||[];invitations=i.data||[];
    renderSubmissions();renderAuthors();
    $("submission-collections").innerHTML=collections.map(c=>'<label class="collection-option"><input type="checkbox" value="'+esc(c.id)+'"><span>'+esc(c.name)+'</span></label>').join("");
  };
  const renderSubmissions=()=>{
    const q=$("submission-search").value.trim().toLowerCase(),filter=$("submission-filter").value;
    const rows=submissions.filter(s=>{
      const match=(s.book_title+" "+s.author_name+" "+s.submitter_name+" "+s.submitter_email).toLowerCase().includes(q);
      const state=filter==="all" || (filter==="open"?(s.status==="pending_review"||s.status==="in_review"):s.status===filter);
      return match&&state;
    });
    $("submissions-table-body").innerHTML=rows.length?rows.map(s=>'<tr><td><strong>'+esc(s.book_title)+'</strong><small>'+esc(s.author_name)+'</small></td><td>'+esc(s.submitter_name)+'<small>'+esc(s.submitter_email)+'</small></td><td><span class="status-pill status-'+esc(s.status)+'">'+esc(label(s.status))+'</span></td><td>'+esc(date(s.created_at))+'</td><td><div class="row-actions"><button type="button" data-review="'+esc(s.id)+'">Review</button></div></td></tr>').join(""):'<tr><td colspan="5" class="empty-cell">No submissions in this view.</td></tr>';
  };
  const renderAuthors=()=>{
    const q=$("author-search").value.trim().toLowerCase();
    const rows=authors.filter(a=>(a.display_name+" "+(a.email||"")).toLowerCase().includes(q));
    $("authors-table-body").innerHTML=rows.length?rows.map(a=>{
      const invite=invitations.find(x=>x.author_id===a.id);
      const consented=submissions.some(s=>s.author_id===a.id&&!!s.account_creation_consent_at);
      const state=a.auth_user_id?"Account active":label(invite?.status||(consented?"not invited":"consent not given"));
      const inviteAction=a.auth_user_id?"":(a.email&&consented?'<button type="button" data-author-invite="'+esc(a.id)+'">'+(invite?.status==="sent"?"Resend setup link":invite?.status==="pending"?"Retry setup link":invite?.status==="failed"?"Retry invitation":"Invite author")+'</button>':"");
      return '<tr><td><strong>'+esc(a.display_name)+'</strong><small>'+esc(state)+'</small></td><td>'+esc(a.email||"—")+'</td><td>'+(a.website_url?'<a href="'+esc(a.website_url)+'" target="_blank" rel="noopener noreferrer">Visit ↗</a>':"—")+'</td><td><div class="row-actions">'+inviteAction+'<button type="button" data-author-edit="'+esc(a.id)+'">Edit</button></div></td></tr>';
    }).join(""):'<tr><td colspan="4" class="empty-cell">No author records yet.</td></tr>';
  };
  const openSubmission=s=>{
    selectedSubmission=s;
    $("submission-review-title").textContent=s.book_title+" — "+s.author_name;
    const authorOptedIn=submissions.some(item=>item.author_id===s.author_id&&!!item.account_creation_consent_at);
    $("invite-submission-author-button").hidden=!s.author_id||!authorOptedIn||!!authors.find(a=>a.id===s.author_id)?.auth_user_id;
    const inviteStatus=invitations.find(i=>i.author_id===s.author_id)?.status;
    $("invite-submission-author-button").textContent=inviteStatus==="sent"?"Resend author invitation":inviteStatus==="failed"?"Retry author invitation":"Invite author to dashboard";
    const invitation=invitations.find(i=>i.author_id===s.author_id);
    const invitationState=invitation?.status||(s.account_invite_sent_at?"sent":s.account_creation_consent_at?"not_sent":"not_requested");
    $("submission-summary").innerHTML='<p><strong>Submitted by:</strong> '+esc(s.submitter_name)+' · '+esc(s.submitter_email)+'</p><p><strong>Genre:</strong> '+esc(s.genre||"Not supplied")+'</p><p>'+esc(s.book_description||"No description supplied.")+'</p>'+(s.author_note?'<p><strong>Author note (private):</strong> '+esc(s.author_note)+'</p>':"")+(s.book_url?'<p><a href="'+esc(s.book_url)+'" target="_blank" rel="noopener noreferrer">Where readers find the book ↗</a></p>':"")+(s.author_website_url?'<p><a href="'+esc(s.author_website_url)+'" target="_blank" rel="noopener noreferrer">Author website / social ↗</a></p>':"")+(s.cover_storage_path?'<p id="submission-cover-preview">Preparing private cover preview…</p>':"")+'<p class="submission-consent">Author account: '+(s.author_id?"Profile linked":"Profile not linked")+'</p><p class="submission-consent">Account invitation: '+esc(label(invitationState))+'</p>'+(invitation?.last_error?'<p class="submission-consent">'+esc(invitation.last_error)+'</p>':"");
    if(s.cover_storage_path){client.storage.from("submission-covers").createSignedUrl(s.cover_storage_path,3600).then(({data,error})=>{const target=$("submission-cover-preview");if(!target)return;target.innerHTML=error?"Private cover preview unavailable.":'<a href="'+esc(data.signedUrl)+'" target="_blank" rel="noopener noreferrer">View submitted cover ↗</a>';});}
    $("submission-admin-notes").value=s.admin_notes||"";
    $("submission-collections").querySelectorAll("input").forEach(x=>x.checked=false);
    $("submission-review-card").hidden=false;
    $("approve-submission-button").disabled=!(s.status==="pending_review"||s.status==="in_review");
    $("mark-in-review-button").disabled=!(s.status==="pending_review");
    $("reject-submission-button").disabled=!(s.status==="pending_review"||s.status==="in_review");
    say($("submission-review-message"),"");
    $("submission-review-card").scrollIntoView({behavior:"smooth",block:"start"});
  };
  $("submissions-table-body").addEventListener("click",e=>{
    const b=e.target.closest("[data-review]");if(!b)return;
    const s=submissions.find(x=>x.id===b.dataset.review);if(s)openSubmission(s);
  });
  const saveNotes=async status=>{
    if(!selectedSubmission)return;
    const {error}=await client.from("book_submissions").update({status,admin_notes:$("submission-admin-notes").value.trim()||null,reviewed_by:activeUser.id,reviewed_at:new Date().toISOString()}).eq("id",selectedSubmission.id);
    if(error)throw error;
  };
  $("mark-in-review-button").addEventListener("click",async()=>{
    try{await saveNotes("in_review");say($("submission-review-message"),"Submission marked in review.","success");await loadAll();selectedSubmission=submissions.find(s=>s.id===selectedSubmission.id);if(selectedSubmission)openSubmission(selectedSubmission);}
    catch(e){say($("submission-review-message"),e.message,"error");}
  });
  $("reject-submission-button").addEventListener("click",async()=>{
    if(!selectedSubmission||!await window.bbcConfirm('Reject the submission for "'+selectedSubmission.book_title+'"?', { title: "Reject submission", confirmLabel: "Reject submission", danger: true }))return;
    try{await saveNotes("rejected");say($("submission-review-message"),"Submission rejected. It remains private in the review history.","success");await loadAll();$("submission-review-card").hidden=true;}
    catch(e){say($("submission-review-message"),e.message,"error");}
  });
  $("approve-submission-button").addEventListener("click",async()=>{
    if(!selectedSubmission)return;
    const ids=[...$("submission-collections").querySelectorAll("input:checked")].map(x=>x.value);
    if(!ids.length)return say($("submission-review-message"),"Choose at least one catalogue collection before approval.","error");
    if(!await window.bbcConfirm('Approve "'+selectedSubmission.book_title+'" and create its BBC book record? The new book will remain unpublished until its cover rights are verified.', { title: "Approve submission", confirmLabel: "Approve and add book" }))return;
    const btn=$("approve-submission-button");btn.disabled=true;btn.textContent="Approving…";
    try{
      const {data,error}=await client.rpc("approve_book_submission",{p_submission_id:selectedSubmission.id,p_collection_ids:ids});
      if(error)throw error;
      const note=$("submission-admin-notes").value.trim();
      if(note){
        const {error:noteError}=await client.from("book_submissions").update({admin_notes:note}).eq("id",selectedSubmission.id);
        if(noteError)throw noteError;
      }
      let coverNotice="";
      // Preserve the author's private cover when the submission becomes a catalogue record.
      // The original remains in submission-covers; a private admin-review copy is made for the book.
      if(selectedSubmission.cover_storage_path){
        try{
          const {data:coverBlob,error:downloadError}=await client.storage.from("submission-covers").download(selectedSubmission.cover_storage_path);
          if(downloadError||!coverBlob)throw downloadError||new Error("The submitted cover file could not be downloaded.");
          const mime=coverBlob.type||"image/jpeg";
          const ext=mime==="image/png"?"png":mime==="image/webp"?"webp":mime==="image/jpeg"?"jpg":null;
          if(!ext)throw new Error("The submitted cover is not a supported image type.");
          const privatePath=data+"/"+crypto.randomUUID()+"."+ext;
          const {error:uploadError}=await client.storage.from("book-covers-private").upload(privatePath,coverBlob,{contentType:mime,upsert:false});
          if(uploadError)throw uploadError;
          const {error:saveError}=await client.from("books").update({cover_storage_path:privatePath}).eq("id",data).select("id").single();
          if(saveError)throw saveError;
          coverNotice=" The submitted cover has been transferred to the book's private review area.";
        }catch(coverError){
          coverNotice=" The submission was approved, but its cover could not be transferred automatically: "+(coverError.message||"unknown storage error")+". Open the book record and upload the cover manually.";
        }
      }
      say($("submission-review-message"),"Approved. A private, unpublished book record has been created. Book ID: "+data+"."+coverNotice,"success");
      await loadAll();$("submission-review-card").hidden=true;
    }catch(e){say($("submission-review-message"),e.message,"error");}
    finally{btn.disabled=false;btn.innerHTML='Approve &amp; add book <span>→</span>';}
  });
  $("close-submission-review").addEventListener("click",()=>$("submission-review-card").hidden=true);
  const inviteAuthor=async(authorId,messageTarget,button)=>{
    if(!authorId)return say(messageTarget,"This submission is not linked to an author profile yet.","error");
    const original=button.textContent;button.disabled=true;button.textContent="Sending invitation…";
    try{
      if(!await window.bbcConfirm("Has this author explicitly asked BBC to create an author account? Only continue if they have requested it.",{title:"Confirm author account request",confirmLabel:"Yes, send invitation"}))return;
      const {data,error}=await client.functions.invoke("invite-author",{body:{author_id:authorId,resend:["sent","pending"].includes(invitations.find(i=>i.author_id===authorId)?.status),confirm_author_request:true}});
      if(error)throw error;if(data?.error)throw new Error(data.error);
      say(messageTarget,data?.message||"Invitation request completed.","success");
      await loadAll();
      if(selectedSubmission){selectedSubmission=submissions.find(s=>s.id===selectedSubmission.id)||selectedSubmission;openSubmission(selectedSubmission);}
    }catch(err){say(messageTarget,err.message,"error");}
    finally{button.disabled=false;button.textContent=original;}
  };
  $("invite-submission-author-button").addEventListener("click",()=>inviteAuthor(selectedSubmission?.author_id,$("submission-review-message"),$("invite-submission-author-button")));
  $("authors-table-body").addEventListener("click",e=>{
    const button=e.target.closest("[data-author-invite]");if(!button)return;
    inviteAuthor(button.dataset.authorInvite,$("authors-message"),button);
  });
  const openAuthor=a=>{
    editingAuthor=a||null;$("author-editor").hidden=false;$("author-editor").reset();
    $("author-editor-title").textContent=a?"Edit author":"Add author";
    $("author-editor").elements.id.value=a?.id||"";
    ["display_name","email","website_url","biography"].forEach(k=>{if($("author-editor").elements[k])$("author-editor").elements[k].value=a?.[k]||"";});
    say($("author-editor-message"),"");
    $("author-editor").scrollIntoView({behavior:"smooth",block:"start"});
  };
  $("authors-table-body").addEventListener("click",e=>{
    const b=e.target.closest("[data-author-edit]");if(!b)return;
    const a=authors.find(x=>x.id===b.dataset.authorEdit);if(a)openAuthor(a);
  });
  $("author-editor").addEventListener("submit",async e=>{
    e.preventDefault();
    const fd=new FormData(e.currentTarget),value=k=>String(fd.get(k)||"").trim();
    const payload={display_name:value("display_name"),email:value("email")||null,website_url:value("website_url")||null,biography:value("biography")||null};
    try{
      const q=editingAuthor?client.from("authors").update(payload).eq("id",editingAuthor.id):client.from("authors").insert(payload);
      const {error}=await q;if(error)throw error;
      say($("author-editor-message"),"Author record saved.","success");await loadAll();$("author-editor").hidden=true;
    }catch(err){say($("author-editor-message"),err.message,"error");}
  });
  $("new-author-button").addEventListener("click",()=>openAuthor(null));
  $("close-author-editor").addEventListener("click",()=>$("author-editor").hidden=true);
  $("submission-search").addEventListener("input",renderSubmissions);
  $("submission-filter").addEventListener("change",renderSubmissions);
  $("author-search").addEventListener("input",renderAuthors);
  root.querySelectorAll("[data-review-tab]").forEach(button=>button.addEventListener("click",()=>{
    root.querySelectorAll("[data-review-tab]").forEach(b=>b.classList.toggle("active",b===button));
    const authorsTab=button.dataset.reviewTab==="authors";
    $("submissions-panel").hidden=authorsTab;$("authors-panel").hidden=!authorsTab;
  }));
  window.addEventListener("bbc-admin-ready",e=>{activeUser=e.detail.user;loadAll();});
})();
