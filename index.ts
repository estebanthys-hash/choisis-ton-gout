import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const allowedTastes = new Set(["Fraise", "Pastèque", "Mangue", "Pêche", "Raisin", "Menthe"]);
const allowedDays = new Set(["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"]);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply({ error: "Méthode non autorisée." }, 405);

  try {
    const body = await req.json();
    const prenom = String(body.prenom ?? "").trim();
    const nom = String(body.nom ?? "").trim();
    const lieu = String(body.lieu ?? "").trim();
    const jour = String(body.jour ?? "");
    const heure = String(body.heure ?? "");
    const items = body.items;

    if (!prenom || !nom || !lieu || prenom.length > 60 || nom.length > 60 || lieu.length > 160) {
      return reply({ error: "Vérifie ton prénom, ton nom et ton lieu de livraison." }, 400);
    }
    if (!allowedDays.has(jour)) return reply({ error: "Les commandes sont disponibles du lundi au vendredi." }, 400);
    if (!/^(1[6-9]|2[01]):(00|30)$/.test(heure)) return reply({ error: "Choisis une heure à partir de 16 h." }, 400);
    if (!Array.isArray(items) || items.length < 1 || items.length > 6) return reply({ error: "Choisis au moins un goût." }, 400);

    const normalized = [];
    const seen = new Set();
    for (const item of items) {
      const gout = String(item.gout ?? "");
      const quantite = Number(item.quantite);
      if (!allowedTastes.has(gout) || seen.has(gout) || !Number.isInteger(quantite) || quantite < 1 || quantite > 99) {
        return reply({ error: "Un goût ou une quantité n'est pas valide." }, 400);
      }
      seen.add(gout);
      normalized.push({ gout, quantite });
    }

    const url = Deno.env.get("SUPABASE_URL");
    const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
    const secret = secretKeys.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !secret) return reply({ error: "Configuration serveur incomplète." }, 500);

    const admin = createClient(url, secret, { auth: { persistSession: false } });
    const { data: flavors, error: flavorError } = await admin.from("gouts").select("id,nom,actif");
    if (flavorError) throw flavorError;
    const ids = new Map((flavors ?? []).filter((f) => f.actif).map((f) => [f.nom, f.id]));
    if (normalized.some((item) => !ids.has(item.gout))) return reply({ error: "Un goût n'est plus disponible." }, 400);

    const { data: settings, error: settingsError } = await admin.from("parametres").select("prix").eq("id", 1).single();
    if (settingsError) throw settingsError;
    const total = Number(settings.prix);
    if (!Number.isFinite(total) || total < 0) throw new Error("Prix de commande invalide.");

    const { data: order, error: orderError } = await admin.from("commandes").insert({
      nom, prenom, lieu, jour, heure: `${heure}:00`, prix: total
    }).select("id,numero_commande").single();
    if (orderError) throw orderError;

    const rows = normalized.map((item) => ({
      commande_id: order.id, gout_id: ids.get(item.gout), quantite: item.quantite
    }));
    const { error: itemsError } = await admin.from("articles_commande").insert(rows);
    if (itemsError) {
      await admin.from("commandes").delete().eq("id", order.id);
      throw itemsError;
    }
    return reply({ numero_commande: order.numero_commande });
  } catch (error) {
    console.error(error);
    return reply({ error: "Une erreur est survenue. Réessaie dans un instant." }, 500);
  }
});
