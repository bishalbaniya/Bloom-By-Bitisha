-- Bloom by Bitisha — simplify the catalog to what the site actually uses.
-- Run after 0001_init.sql and 0002_images_site_content.sql.

-- ---------- categories: name is all we need ----------
alter table public.categories drop column if exists subtitle;
alter table public.categories drop column if exists description;
alter table public.categories drop column if exists display_order;
alter table public.categories drop column if exists image_url;
alter table public.categories drop column if exists cloudinary_public_id;

-- ---------- site_content: images only, no text fields ----------
alter table public.site_content drop column if exists text_value;

-- ---------- protect categories that still contain products ----------
-- A category may be deleted only when it has no products assigned to it.
create or replace function public.prevent_category_delete_with_products()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if exists (select 1 from public.products where category_id = old.id) then
    raise exception 'Cannot delete category that contains products';
  end if;
  return old;
end;
$$;

drop trigger if exists prevent_category_delete_with_products on public.categories;
create trigger prevent_category_delete_with_products
  before delete on public.categories
  for each row execute function public.prevent_category_delete_with_products();