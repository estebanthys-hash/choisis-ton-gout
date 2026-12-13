# Choisis ton goût

Site statique de commande de bonbons, connecté au projet Supabase existant.

## Contenu
- `index.html`, `style.css`, `app.js` : site public.
- `supabase/functions/creer-commande/index.ts` : création sécurisée des commandes côté serveur.
- `SECURITE.sql` : politiques RLS à appliquer avant publication.

## Mise en ligne du site
1. Ouvre le dépôt GitHub `estebanthys-hash/choisis-ton-gout`.
2. Appuie sur **Add file** > **Upload files**.
3. Décompresse ce dossier sur ton appareil et téléverse les fichiers et dossiers qu'il contient (pas le ZIP lui-même).
4. Appuie sur **Commit changes**.
5. Dans GitHub, ouvre **Settings** > **Pages**.
6. Dans **Build and deployment**, choisis **Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.

## Configuration Supabase obligatoire
1. Dans Supabase, ouvre **Edge Functions** et déploie la fonction `creer-commande` avec le fichier `supabase/functions/creer-commande/index.ts`. Garde la vérification JWT activée.
2. Ouvre **SQL Editor**, colle le contenu de `SECURITE.sql`, puis exécute-le.
3. Vérifie que le compte administrateur `esteban.thys@icloud.com` est créé dans **Authentication > Users** et que l'adresse est vérifiée.

## Important
- Ne mets JAMAIS une clé `service_role` ou `secret` dans les fichiers du site.
- La clé `sb_publishable_...` présente dans `app.js` est une clé publique.
- N'ouvre pas le site aux commandes avant d'avoir activé RLS et déployé la fonction.
- Le site reprend les six goûts actuellement enregistrés : Fraise, Pastèque, Mangue, Pêche, Raisin, Menthe.
- Le prix actuel enregistré dans Supabase est 12,00 € par commande. Le code enregistre ce prix comme total de commande.
