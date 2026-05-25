# GlowTrack - Collecte d'emails

Application de landing page avec formulaire multi-étapes et tracking analytics.

## 🚀 Déploiement sur Vercel

### Étape 1 : Préparer le repo GitHub

1. Crée un nouveau repository sur GitHub (nom: `glowtrack` ou ce que tu veux)
2. Dans ton terminal, tape :

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/TON_USERNAME/TON_REPO.git
git push -u origin main
```

### Étape 2 : Déployer sur Vercel

1. Va sur [vercel.com](https://vercel.com)
2. Clique sur "Sign Up" et connecte-toi avec GitHub
3. Clique sur "New Project"
4. Importe ton repository GitHub
5. Vercel détecte automatiquement la config
6. Clique sur "Deploy"
7. Attends 1-2 minutes ⏳
8. **C'est en ligne !** 🎉

Tu auras une URL gratuite genre : `glowtrack.vercel.app`

### Étape 3 : Accéder aux pages

- **Landing page** : `https://ton-projet.vercel.app/index.html`
- **Dashboard stats** : `https://ton-projet.vercel.app/dashboard.html`
- **API emails** : `https://ton-projet.vercel.app/api/data`

## 📊 Fonctionnalités

- ✅ Formulaire multi-étapes (prénom → âge → email)
- ✅ Tracking complet des événements
- ✅ Dashboard analytics en temps réel
- ✅ Message personnalisé selon le genre
- ✅ Responsive mobile

## ⚠️ Important

Les données sont stockées **en mémoire** sur Vercel (temporaire).

Pour une vraie production avec sauvegarde permanente, il faut ajouter une base de données :
- MongoDB Atlas (gratuit)
- Supabase (gratuit)
- PostgreSQL sur Vercel

## 🔧 Développement local

```bash
# Installer les dépendances
npm install

# Lancer le serveur
npm start
```

Puis ouvre `index.html` dans ton navigateur.

## 📱 URLs

- Landing : `/index.html`
- Dashboard : `/dashboard.html`
- API Submit : `/api/submit`
- API Track : `/api/track`
- API Stats : `/api/stats`
- API Data : `/api/data`

