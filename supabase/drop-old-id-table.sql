do $$
begin
  if to_regclass('public."visitor_ID"') is null then
    raise exception 'Refusing to drop public."ID": public."visitor_ID" does not exist.';
  end if;

  if to_regclass('public."ID"') is not null then
    if to_regclass('public."generated-poems"') is null then
      raise exception 'Refusing to drop public."ID": public."generated-poems" does not exist.';
    end if;

    -- Remove poem records that reference the legacy ID table.
    delete from public."generated-poems" as poems
    using public."ID" as old_visitors
    where poems.visit_id = old_visitors.id;

    -- The foreign key must be removed before its referenced table.
    alter table public."generated-poems"
      drop constraint poems_visit_id_fkey;

    drop table public."ID";
  end if;
end;
$$;

notify pgrst, 'reload schema';
