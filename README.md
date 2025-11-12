# 🎰 Gratt'Analyser

## Application web de reconnaissance automatique de tickets à gratter FDJ

**Version:** 1.0.0 (POC/Prototype)  
**Status:** 🚧 En développement

---

## 📋 Description

Gratt'Analyser est une application web capable de reconnaître automatiquement les tickets à gratter FDJ à partir d'une image ou d'une webcam. Elle ajuste automatiquement le cadrage sur la zone de jeu, puis interprète les résultats grattés visuellement pour déterminer si le ticket est gagnant.

### ⚠️ Avertissement Important

**Cette application est un outil à usage informatif et privé uniquement.**
- ❌ Elle ne remplace PAS la validation officielle FDJ
- ❌ Aucune garantie sur la précision des résultats
- ✅ Aucune donnée d'identification FDJ (codes-barres, QR) n'est utilisée
- ✅ Toutes les analyses sont effectuées localement dans votre navigateur
- ✅ Aucune donnée n'est envoyée sur internet

Pour valider officiellement un gain, présentez toujours votre ticket chez un buraliste agréé FDJ.

---

## 🚀 Fonctionnalités

### 1. Autodétection & Cadrage Intelligent
- ✅ Détection automatique du type de jeu (Goal, Maxi Mots Croisés, Cash, etc.)
- ✅ Vision par ordinateur avec OpenCV.js pour le cadrage automatique
- ✅ Gestion des angles, déformations et mauvais éclairage
- ✅ Détection des tickets insuffisamment grattés
- ✅ Correction automatique de perspective

### 2. Analyse Multi-Jeux
Chaque type de ticket a sa propre logique d'analyse :

- **⚽ Goal** : Extraction et comparaison des montants autour des ballons
- **📝 Maxi Mots Croisés** : OCR des lettres et validation des mots
- **💵 Cash** : Détection et comptage des symboles €
- **🎰 Millionnaire** : Recherche de montants identiques

### 3. Extraction & OCR
- ✅ Reconnaissance optique de caractères (Tesseract.js)
- ✅ Extraction des zones de jeu pertinentes
- ✅ Détection de nombres, lettres et symboles
- ✅ Calcul automatique de la rentabilité

### 4. Interface Utilisateur
- 📸 Capture via webcam en temps réel
- 📁 Upload d'images existantes
- 🎨 Affichage visuel des zones détectées
- 📊 Résultats détaillés avec niveau de confiance
- ⚠️ Alertes en cas de problèmes de détection

### 5. Historique & Statistiques
- 💾 Sauvegarde locale avec IndexedDB
- 📜 Historique complet des tickets scannés
- 📈 Statistiques détaillées :
  - Nombre de tickets scannés
  - Taux de réussite
  - Total des gains
  - Répartition par type de jeu
- 🗂️ Filtrage par jeu et résultat

### 6. Aide & Tutoriel
- 💡 Conseils pour améliorer la détection
- 📖 Guide d'utilisation complet
- ⚖️ Mentions légales et conformité
- ❓ FAQ détaillée

---

## 🛠️ Technologies Utilisées

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Vision par ordinateur:** OpenCV.js
- **OCR:** Tesseract.js
- **Stockage:** IndexedDB
- **Build:** Vite
- **Caméra:** MediaDevices API

### Architecture

```
src/
├── js/
│   ├── main.js                 # Point d'entrée
│   └── modules/
│       ├── camera.js           # Gestion webcam
│       ├── imageProcessor.js   # Traitement d'image (OpenCV)
│       ├── ticketAnalyzer.js   # Analyse et reconnaissance
│       ├── uiManager.js        # Interface utilisateur
│       ├── storage.js          # Stockage IndexedDB
│       └── stats.js            # Calcul statistiques
└── styles/
    └── main.css                # Styles globaux
```

---

## 📦 Installation

### Prérequis
- Node.js 16+ et npm

### Installation des dépendances

```powershell
npm install
```

### Lancement en mode développement

```powershell
npm run dev
```

L'application sera accessible sur `http://localhost:3000`

### Build de production

```powershell
npm run build
```

Les fichiers de production seront dans le dossier `dist/`

### Prévisualisation de la production

```powershell
npm run preview
```

---

## 📱 Utilisation

### 1. Scanner un ticket

#### Option A : Webcam
1. Cliquez sur "Utiliser la webcam"
2. Autorisez l'accès à votre caméra
3. Placez le ticket dans le cadre
4. Cliquez sur "Capturer"

#### Option B : Upload
1. Cliquez sur "Charger une image"
2. Sélectionnez une photo de votre ticket
3. L'analyse démarre automatiquement

### 2. Analyse automatique

L'application va :
1. **Prétraiter l'image** (amélioration contraste, débruitage)
2. **Détecter le type de ticket** (par mots-clés et couleurs)
3. **Cadrer automatiquement** les zones de jeu
4. **Extraire les données** avec OCR
5. **Analyser les résultats** selon les règles du jeu
6. **Afficher le verdict** (gagnant/perdant + montant)

### 3. Consulter les résultats

Les résultats affichent :
- ✅ Type de jeu détecté (+ niveau de confiance)
- ✅ Statut du ticket (gagnant/perdant)
- ✅ Montant du gain estimé
- ✅ Prix du ticket
- ✅ Rentabilité (+/- €)
- ✅ Zones extraites visuellement
- ⚠️ Avertissements éventuels

### 4. Sauvegarder

Cliquez sur "💾 Sauvegarder" pour enregistrer le résultat dans l'historique local.

---

## 💡 Conseils pour une meilleure détection

### ✅ À FAIRE
- Gratter complètement toutes les zones de jeu
- Utiliser un éclairage uniforme et naturel
- Tenir le ticket à plat et bien droit
- Éviter les ombres et les reflets
- Prendre une photo nette (pas floue)
- Assurer une bonne résolution (1280x720 minimum)

### ❌ À ÉVITER
- Tickets partiellement grattés
- Éclairage insuffisant ou trop fort
- Reflets sur la surface du ticket
- Photos floues ou de mauvaise qualité
- Tickets pliés ou abîmés
- Angles trop prononcés

---

## 🎮 Types de jeux supportés

| Jeu | Prix | Détection | Analyse | Status |
|-----|------|-----------|---------|--------|
| ⚽ Goal | 3€ | ✅ | ✅ | Opérationnel |
| 📝 Maxi Mots Croisés | 5€ | ✅ | ⚠️ | En cours |
| 💵 Cash | 2€ | ✅ | ✅ | Opérationnel |
| 🎰 Millionnaire | 10€ | ✅ | ⚠️ | En cours |

**Note :** La liste des jeux supportés est évolutive. Les nouveaux types seront ajoutés progressivement.

---

## 🔧 Configuration

### Personnalisation des types de tickets

Modifiez `src/js/modules/ticketAnalyzer.js` pour ajouter de nouveaux types :

```javascript
{
  id: 'nouveau-jeu',
  name: 'Nouveau Jeu',
  price: 5,
  description: 'Description du jeu',
  zoneCount: 20,
  validationRules: {
    type: 'matching_amounts',
    minMatches: 2
  },
  keywords: ['MOT1', 'MOT2'],
  colorProfile: { h: [0, 20], s: [100, 255], v: [100, 255] }
}
```

### Ajustement des paramètres OCR

Dans `ticketAnalyzer.js`, méthode `performOCR()` :

```javascript
await this.tesseract.recognize(imageData, 'fra', {
  logger: () => {},
  tessedit_char_whitelist: '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ€',
  tessedit_pageseg_mode: '6' // Mode segmentation
});
```

---

## 📊 API et Modules

### CameraManager
```javascript
const camera = new CameraManager();
await camera.start('video-element-id');
camera.stop();
```

### ImageProcessor
```javascript
const processor = new ImageProcessor();
const processed = await processor.preprocess(imageData);
const zones = await processor.cropGameZones(processed, ticketType);
```

### TicketAnalyzer
```javascript
const analyzer = new TicketAnalyzer();
const ticketType = await analyzer.detectTicketType(imageData);
const data = await analyzer.extractGameData(zones, ticketType);
const result = await analyzer.analyzeResults(data, ticketType);
```

### StorageManager
```javascript
const storage = new StorageManager();
await storage.init();
await storage.saveScan(scanData);
const scans = await storage.getAllScans();
```

---

## 🐛 Problèmes connus

1. **OCR imprécis sur certaines polices**
   - Solution : Améliorer la qualité de l'image source
   - Prétraitement plus agressif en cours de développement

2. **Détection de zones sensible à l'éclairage**
   - Solution : Utiliser un éclairage uniforme
   - Algorithmes de normalisation en cours d'optimisation

3. **Performance sur mobile**
   - OpenCV.js peut être lent sur appareils peu puissants
   - Version optimisée WebAssembly en cours

4. **Compatibilité navigateurs**
   - Chrome/Edge : ✅ Excellent
   - Firefox : ✅ Bon
   - Safari : ⚠️ Testé partiellement
   - Internet Explorer : ❌ Non supporté

---

## 🔒 Sécurité & Confidentialité

### Données collectées
**AUCUNE donnée n'est envoyée sur internet.**

### Stockage local
- Utilisation d'IndexedDB (stockage navigateur)
- Les images sont stockées en base64 localement
- Aucune transmission réseau
- Données effaçables à tout moment

### Code-barres et QR codes
**L'application ne lit NI ne stocke les codes-barres ou QR codes des tickets FDJ.**
Seule l'analyse visuelle des zones de jeu est effectuée.

---

## ⚖️ Mentions légales

### Disclaimer
- Cette application est un projet éducatif/POC
- Non affiliée à la Française des Jeux (FDJ)
- Usage strictement personnel et informatif
- Aucune garantie de précision des résultats
- Ne remplace pas la validation officielle FDJ

### Responsabilité
L'auteur décline toute responsabilité en cas de :
- Erreur de détection ou d'analyse
- Utilisation inappropriée de l'application
- Dommages directs ou indirects liés à l'usage

### Droits d'auteur
- Code source : MIT License
- Les marques FDJ appartiennent à la Française des Jeux
- Aucune image officielle FDJ n'est incluse dans ce projet

---

## 🚀 Roadmap

### Version 1.1 (À venir)
- [ ] Support de plus de types de jeux
- [ ] Amélioration de la précision OCR
- [ ] Mode batch (analyse de plusieurs tickets)
- [ ] Export PDF des résultats

### Version 1.2
- [ ] PWA (Progressive Web App)
- [ ] Mode hors-ligne complet
- [ ] Synchronisation cloud (optionnelle)
- [ ] Graphiques statistiques interactifs

### Version 2.0
- [ ] Machine Learning pour améliorer la détection
- [ ] Support des tickets anciens/nouveaux formats
- [ ] API REST pour intégration externe
- [ ] Application mobile native

---

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour contribuer :

1. Fork le projet
2. Créez une branche (`git checkout -b feature/AmazingFeature`)
3. Committez vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrez une Pull Request

---

## 📞 Support

Pour toute question ou problème :
- 🐛 Issues GitHub
- 📧 Email (si disponible)
- 💬 Discussions GitHub

---

## 📄 License

MIT License - Voir le fichier `LICENSE` pour plus de détails.

---

## 🙏 Remerciements

- **OpenCV.js** - Vision par ordinateur
- **Tesseract.js** - OCR
- **FDJ** - Pour les jeux (non affilié)
- **Communauté Open Source**

---

**Développé avec ❤️ pour la communauté**

*Dernière mise à jour : 2025-11-12*

