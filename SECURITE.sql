-- À exécuter dans Supabase > SQL Editor AVANT de rendre le site public.
-- Cela ferme l'accès public aux commandes et aux articles de commande.
-- Les visiteurs peuvent uniquement lire les goûts actifs et le prix.
-- L'administration par email passe par une session Supabase Auth vérifiée.

alter table public.parametres enable row level security;
alter table public.gouts enable row level security;
alter table public.commandes enable row level security;
alter table public.articles_commande enable row level security;

drop policy if exists "Public can read price" on public.parametres;
create policy "Public can read price"
on public.parametres for select to anon, authenticated
using (true);

drop policy if exists "Public can read flavors" on public.gouts;
create policy "Public can read flavors"
on public.gouts for select to anon, authenticated
using (actif = true);

drop policy if exists "Admin can read orders" on public.commandes;
create policy "Admin can read orders"
on public.commandes for select to authenticated
using ((auth.jwt() ->> 'email') = 'esteban.thys@icloud.com');

drop policy if exists "Admin can update orders" on public.commandes;
create policy "Admin can update orders"
on public.commandes for update to authenticated
using ((auth.jwt() ->> 'email') = 'esteban.thys@icloud.com')
with check ((auth.jwt() ->> 'email') = 'esteban.thys@icloud.com');

drop policy if exists "Admin can delete orders" on public.commandes;
create policy "Admin can delete orders"
on public.commandes for delete to authenticated
using ((auth.jwt() ->> 'email') = 'esteban.thys@icloud.com');

drop policy if exists "Admin can read order items" on public.articles_commande;
create policy "Admin can read order items"
on public.articles_commande for select to authenticated
using (
  exists (
    select 1 from public.commandes c
    where c.id = articles_commande.commande_id
      and (auth.jwt() ->> 'email') = 'esteban.thys@icloud.com'
  )
);

-- Aucun droit INSERT/UPDATE/DELETE n'est donné à anon sur les tables de commandes.
-- Les commandes sont créées par l'Edge Function côté serveur.
