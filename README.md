# Haffar — Prix de référence (Marchés publics Maroc)

Application web pour le calcul du **prix de référence (P)** et l'analyse des offres, conforme au **Décret n° 2-22-431** du 8 mars 2023 (articles 43 et 44).

## Fonctionnalités

- Calcul automatique de P et sélection de la meilleure offre
- Seuils d'écartement par type de marché (travaux, fournitures, services, études)
- Notation technique + prix (optionnelle)
- Historique, sauvegarde locale, import/export (JSON, CSV, Excel, PDF)
- Mode sombre, rapports imprimables, références juridiques

## Déploiement sur Cloudflare Pages

### Option A — Dashboard (recommandé)

1. Créez un compte sur [Cloudflare](https://dash.cloudflare.com/)
2. **Workers & Pages** → **Create** → **Pages** → **Connect to Git** (ou **Direct Upload**)
3. Dossier de build / racine : **`public`**
4. Build command : *(vide — site statique)*
5. Deploy

### Option B — Ligne de commande

```bash
npm install -g wrangler
wrangler login
npm run deploy
```

### Option C — GitHub Actions

Poussez ce dépôt sur GitHub, connectez le repo dans Cloudflare Pages avec :

- **Build output directory** : `public`
- **Framework preset** : None

## Développement local

```bash
npm run dev
```

Ouvrez http://localhost:3000

## Structure

```
public/
  index.html          # Application principale
  assets/css/         # Styles
  assets/js/          # Logique métier + UX
  manifest.json       # PWA
  _headers            # En-têtes sécurité Cloudflare
wrangler.toml         # Config Cloudflare Pages
```

## Avertissement

Outil d'aide au calcul. Les décisions d'attribution relèvent de la commission d'appel d'offres et du maître d'ouvrage, conformément à la réglementation en vigueur.

© HAFFAR ABDELFETTAH
