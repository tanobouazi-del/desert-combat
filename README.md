# 🎮 Desert Combat - PWA

## 📱 Comment installer le jeu sur votre téléphone

### Pour Android (Chrome/Edge/Samsung Internet):

1. **Ouvrez les fichiers** sur un serveur web local ou hébergez-les en ligne
2. **Accédez au jeu** via votre navigateur mobile
3. **Cliquez sur le menu** (⋮) en haut à droite
4. **Sélectionnez "Ajouter à l'écran d'accueil"** ou "Installer l'application"
5. **Confirmez l'installation**
6. Le jeu apparaîtra comme une vraie application sur votre écran d'accueil !

### Pour iOS (Safari):

1. **Ouvrez le jeu** dans Safari
2. **Appuyez sur le bouton Partager** (carré avec flèche vers le haut)
3. **Faites défiler** et sélectionnez "Sur l'écran d'accueil"
4. **Nommez l'application** et appuyez sur "Ajouter"
5. L'icône du jeu apparaîtra sur votre écran d'accueil !

### Pour tester localement:

1. **Installez Python** (si ce n'est pas déjà fait)
2. **Ouvrez un terminal** dans le dossier contenant les fichiers
3. **Lancez un serveur web**:
   ```bash
   python -m http.server 8000
   ```
4. **Ouvrez votre navigateur** et allez à `http://localhost:8000`
5. Vous pouvez aussi accéder depuis votre téléphone en utilisant l'adresse IP de votre ordinateur

### Alternative: Hébergement en ligne

Vous pouvez héberger gratuitement ces fichiers sur:
- **Netlify** (netlify.com) - Drag & drop
- **Vercel** (vercel.com) - Gratuit et rapide
- **GitHub Pages** (pages.github.com)
- **Render** (render.com)

Il suffit de mettre tous les fichiers dans un dossier et de le téléverser !

## 📂 Fichiers inclus

- `index.html` - Page principale
- `game.jsx` - Code du jeu
- `manifest.json` - Configuration PWA
- `sw.js` - Service Worker (mode hors ligne)
- `icon-192.png` - Icône petite taille
- `icon-512.png` - Icône grande taille

## 🎮 Contrôles

### PC:
- **W/S / Flèches ↑↓**: Avancer/Reculer
- **A/D / Flèches ←→**: Tourner
- **Q/E**: Déplacement latéral
- **Souris**: Viser
- **Clic gauche**: Tirer
- **Espace**: Sauter
- **R**: Recharger

### Mobile:
- **Gauche**: Joystick de déplacement
- **Droite**: Viser et tirer

## ✨ Fonctionnalités PWA

✅ Installation comme application native
✅ Fonctionne hors ligne après le premier chargement
✅ Plein écran automatique
✅ Pas besoin du Play Store ou App Store
✅ Mises à jour automatiques
✅ Léger et rapide

Bon jeu ! 🏜️🔫
