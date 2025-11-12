# 🔧 Guide de Dépannage - Gratt'Analyser

## Problèmes courants et solutions

### ❌ "Cannot read properties of undefined (reading 'imread')"

**Cause :** OpenCV.js n'est pas encore chargé ou n'a pas été correctement initialisé.

**Solutions :**

1. **Rechargez la page complètement** (Ctrl + F5 ou Cmd + Shift + R)
   
2. **Vérifiez votre connexion internet**
   - OpenCV.js est chargé depuis un CDN
   - Sans connexion, la bibliothèque ne peut pas se charger

3. **Attendez le chargement complet**
   - Une barre de progression s'affiche au démarrage
   - Attendez "Prêt !" avant d'utiliser l'application

4. **Vérifiez la console du navigateur** (F12)
   - Recherchez "✅ OpenCV.js chargé"
   - S'il n'apparaît pas, il y a un problème de chargement

5. **Essayez un autre navigateur**
   - Chrome/Edge : Recommandé
   - Firefox : Bon support
   - Safari : Peut avoir des problèmes

---

### 🚫 "Impossible d'accéder à la caméra"

**Solutions :**

1. **Autorisez l'accès à la caméra**
   - Cliquez sur l'icône de caméra dans la barre d'adresse
   - Sélectionnez "Autoriser"

2. **Vérifiez que la caméra n'est pas utilisée ailleurs**
   - Fermez d'autres applications utilisant la webcam
   - Fermez d'autres onglets utilisant la caméra

3. **Sur mobile :** Autorisez l'accès dans les paramètres du navigateur

---

### 📷 "Détection échoue systématiquement"

**Solutions :**

1. **Améliorez la qualité de l'image**
   - Meilleur éclairage (lumière naturelle idéale)
   - Évitez les reflets
   - Tenez le ticket à plat
   - Rapprochez ou éloignez le ticket

2. **Assurez-vous que le ticket est bien gratté**
   - Toutes les zones doivent être visibles
   - Pas de zone partiellement grattée

3. **Nettoyez l'objectif de votre caméra**

4. **Utilisez une meilleure résolution**
   - Minimum 1280x720
   - Idéalement 1920x1080

---

### 🔍 "Type de ticket non reconnu"

**Solutions :**

1. **Vérifiez que le type est supporté**
   - Consultez la section "Aide" > "Types de jeux supportés"

2. **Assurez-vous que le nom du jeu est visible**
   - Le texte "GOAL", "MOTS CROISÉS", etc. doit être lisible

3. **Tentez plusieurs captures**
   - Ajustez l'angle et l'éclairage

---

### 💾 "Erreur de sauvegarde dans l'historique"

**Solutions :**

1. **Vérifiez l'espace disponible**
   - IndexedDB a des limites de stockage
   - Videz l'historique si nécessaire

2. **Vérifiez les paramètres du navigateur**
   - Les cookies et données locales doivent être autorisés

3. **Mode privé/incognito**
   - IndexedDB est désactivé en mode privé
   - Utilisez une fenêtre normale

---

### 🐌 "Application très lente"

**Solutions :**

1. **Fermez les autres onglets**
   - OpenCV.js est gourmand en ressources

2. **Utilisez des images de taille raisonnable**
   - Évitez les photos trop grandes (>5 MB)

3. **Redémarrez le navigateur**
   - Libère la mémoire

4. **Mettez à jour votre navigateur**
   - Les versions récentes sont plus performantes

---

### 📱 "Ne fonctionne pas sur mobile"

**Solutions :**

1. **Vérifiez la compatibilité**
   - Chrome Mobile : ✅
   - Firefox Mobile : ✅
   - Safari iOS : ⚠️ Peut avoir des problèmes

2. **Autorisez l'accès à la caméra**
   - Paramètres > Applications > Navigateur > Autorisations

3. **Utilisez en mode paysage**
   - Meilleure expérience pour la capture

4. **Assurez-vous d'avoir assez de RAM**
   - Fermez d'autres applications

---

## 🛠️ Vérifications techniques

### Vérifier qu'OpenCV est chargé

Ouvrez la console (F12) et tapez :
```javascript
console.log(typeof cv, cv?.imread)
```

**Attendu :** `"object" function`  
**Si "undefined" :** OpenCV n'est pas chargé

### Vérifier IndexedDB

Console :
```javascript
window.indexedDB
```

**Attendu :** `IDBFactory {}`  
**Si undefined :** IndexedDB non disponible

### Vérifier Tesseract

Console :
```javascript
console.log(typeof Tesseract)
```

**Attendu :** `"object"`

---

## 🔄 Réinitialisation complète

Si rien ne fonctionne :

1. **Videz le cache du navigateur**
   - Ctrl + Shift + Delete
   - Cochez "Images et fichiers en cache"
   - Effacez

2. **Supprimez les données locales**
   - F12 > Application > Storage
   - Clear site data

3. **Redémarrez le navigateur**

4. **Rechargez l'application**

---

## 📧 Support

Si le problème persiste :

1. **Ouvrez une issue GitHub** avec :
   - Description du problème
   - Navigateur et version
   - Message d'erreur (console)
   - Capture d'écran

2. **Consultez les issues existantes**
   - Votre problème a peut-être déjà une solution

---

## 🐛 Mode Debug

Pour activer les logs détaillés :

Console :
```javascript
localStorage.setItem('debug', 'true')
```

Puis rechargez la page.

Pour désactiver :
```javascript
localStorage.removeItem('debug')
```

---

## ✅ Liste de vérification rapide

Avant de signaler un bug :

- [ ] J'ai rechargé la page (Ctrl + F5)
- [ ] OpenCV.js est chargé (voir console)
- [ ] Ma connexion internet fonctionne
- [ ] J'ai autorisé l'accès à la caméra (si utilisée)
- [ ] L'image est de bonne qualité
- [ ] Le ticket est bien gratté
- [ ] J'ai consulté ce guide de dépannage
- [ ] J'ai vérifié les issues GitHub existantes

---

**Besoin d'aide ? Consultez la documentation complète dans README.md**

*Dernière mise à jour : 2025-11-12*

