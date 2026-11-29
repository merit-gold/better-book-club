create or replace function private.guard_book_publication()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if new.publication_status = 'published' then
    if new.review_status <> 'approved' then
      raise exception 'A book must be approved before it can be published.';
    end if;
    if new.cover_rights_status not in ('permission_granted', 'licensed', 'public_domain') then
      raise exception 'Cover rights must be verified before a book can be published.';
    end if;
    if nullif(btrim(new.cover_rights_note), '') is null then
      raise exception 'Record the permission, licence, or public-domain basis before publishing.';
    end if;
    if nullif(btrim(new.cover_url), '') is null then
      raise exception 'A public cover image must be ready before publishing.';
    end if;
    if new.deleted_at is not null then
      raise exception 'A deleted book cannot be published.';
    end if;
  end if;
  return new;
end;
$function$;
