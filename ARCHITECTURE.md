# 🏗️ Architecture Technique - Gratt'Analyser

## Vue d'ensemble

Gratt'Analyser est une application web monopage (SPA) utilisant JavaScript vanilla (ES6+) avec une architecture modulaire.

## 📐 Architecture globale

```
┌─────────────────────────────────────────────────────────────┐
│                      Interface Utilisateur                   │
│  (HTML5 + CSS3 + JavaScript ES6+)                           │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│                     Couche Application                       │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ Camera   │  │  Image   │  │  Ticket  │  │   UI     │   │
│  │ Manager  │  │Processor │  │ Analyzer │  │ Manager  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                                                              │
│  ┌──────────┐  ┌──────────┐                                │
│  │ Storage  │  │  Stats   │                                │
│  │ Manager  │  │ Manager  │                                │
│  └──────────┘  └──────────┘                                │
└─────────────────┬───────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────────────┐
│                   Bibliothèques tierces                      │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                 │
│  │ OpenCV.js│  │Tesseract │  │IndexedDB │                 │
│  │(Vision)  │  │  (OCR)   │  │(Storage) │                 │
│  └──────────┘  └──────────┘  └──────────┘                 │
└─────────────────────────────────────────────────────────────┘
```

## 📦 Modules principaux

### 1. **main.js** - Orchestrateur principal
**Responsabilités :**
- Initialisation de l'application
- Coordination entre les modules
- Gestion du cycle de vie de l'analyse
- Gestion des événements utilisateur

**Flux principal :**
```javascript
init() → waitForOpenCV() → setupEventListeners() → ready
```

**Méthodes clés :**
- `analyzeTicket(imageData)` : Lance l'analyse complète
- `displayResults(data)` : Affiche les résultats
- `saveResult()` : Sauvegarde dans l'historique

---

### 2. **camera.js** - Gestion de la webcam
**Responsabilités :**
- Accès à la MediaDevices API
- Gestion du flux vidéo
- Configuration des contraintes caméra

**API :**
```javascript
// Démarrer la caméra
await camera.start(videoElementId)

// Arrêter la caméra
camera.stop()

// Vérifier si active
camera.isActive()
```

**Contraintes caméra :**
- Résolution idéale : 1920x1080
- facingMode: 'environment' (caméra arrière sur mobile)

---

### 3. **imageProcessor.js** - Traitement d'image avec OpenCV
**Responsabilités :**
- Prétraitement des images (contraste, netteté, débruitage)
- Détection et extraction des zones de jeu
- Correction de perspective
- Évaluation de la qualité

**Pipeline de traitement :**
```
Image brute
    ↓
Conversion RGB
    ↓
Débruitage (fastNlMeansDenoisingColored)
    ↓
Amélioration netteté (filtre convolution)
    ↓
Image prétraitée
```

**API :**
```javascript
// Prétraitement
const processed = await imageProcessor.preprocess(imageData)

// Extraction de zones
const zones = await imageProcessor.cropGameZones(processed, ticketType)

// Correction perspective
const corrected = await imageProcessor.correctPerspective(imageData, corners)

// Qualité du grattage
const quality = await imageProcessor.detectScratchQuality(imageData)
```

**Algorithmes OpenCV utilisés :**
- `cvtColor()` : Conversion d'espaces colorimétriques
- `fastNlMeansDenoisingColored()` : Débruitage
- `filter2D()` : Amélioration de la netteté
- `adaptiveThreshold()` : Seuillage adaptatif
- `findContours()` : Détection de contours
- `boundingRect()` : Extraction de rectangles englobants
- `getPerspectiveTransform()` : Transformation de perspective

---

### 4. **ticketAnalyzer.js** - Analyse et reconnaissance
**Responsabilités :**
- Détection du type de ticket (mots-clés + couleurs)
- Extraction des données (OCR)
- Application des règles de validation
- Calcul des gains

**Types de tickets supportés :**
```javascript
{
  'goal': { price: 3€, rule: 'matching_amounts' },
  'mots-croises': { price: 5€, rule: 'word_count' },
  'cash': { price: 2€, rule: 'symbol_count' },
  'millionnaire': { price: 10€, rule: 'matching_amounts' }
}
```

**Méthodes de détection :**

1. **Par mots-clés (OCR)**
   - Extraction du texte complet
   - Recherche de mots-clés spécifiques
   - Score de confiance basé sur les correspondances

2. **Par couleurs dominantes**
   - Analyse HSV de l'image
   - Comparaison avec profils de couleur
   - Score de similarité

**Règles de validation :**

```javascript
// Type 1: Montants identiques (Goal, Millionnaire)
checkMatchingAmounts(numbers, minMatches)
→ Recherche de N montants identiques
→ Retourne isWinner + amount

// Type 2: Comptage de mots (Mots Croisés)
checkWordCount(words, minWords)
→ Compte les mots valides
→ Table de gains selon nombre

// Type 3: Comptage de symboles (Cash)
checkSymbolCount(symbols, targetSymbol, minCount)
→ Compte les symboles cibles
→ Validation selon règle
```

**API :**
```javascript
// Détection du type
const ticketType = await analyzer.detectTicketType(imageData)

// Extraction des données
const data = await analyzer.extractGameData(zones, ticketType)

// Analyse des résultats
const result = await analyzer.analyzeResults(data, ticketType)
```

---

### 5. **uiManager.js** - Gestion de l'interface
**Responsabilités :**
- Navigation entre les vues
- Affichage des statuts et progression
- Notifications (succès, erreurs, avertissements)

**API :**
```javascript
// Navigation
ui.showView('scanner' | 'history' | 'stats' | 'help')

// Progression
ui.showProcessing()
ui.updateProgress(percent, message)
ui.hideProcessing()

// Notifications
ui.showSuccess(message)
ui.showError(message)
ui.showWarning(message)
```

---

### 6. **storage.js** - Stockage IndexedDB
**Responsabilités :**
- Gestion de la base de données locale
- CRUD des scans
- Export/Import de données

**Structure de données :**
```javascript
{
  id: number,              // Timestamp unique
  date: string,            // ISO 8601
  gameType: string,        // Nom du jeu
  gameTypeId: string,      // ID du jeu
  isWinner: boolean,       // Gagnant/Perdant
  amount: number,          // Montant du gain
  ticketPrice: number,     // Prix du ticket
  confidence: number,      // 0-1
  image: string,           // Base64
  extractedData: object,   // Zones extraites
  warnings: array          // Avertissements
}
```

**API :**
```javascript
// Initialisation
await storage.init()

// CRUD
await storage.saveScan(scanData)
await storage.getScan(id)
await storage.getAllScans()
await storage.deleteScan(id)
await storage.clearAll()

// Requêtes
await storage.getScansBy('gameType', 'goal')
await storage.getScansBy('isWinner', true)

// Export/Import
await storage.exportData()
await storage.importData(jsonString)
```

---

### 7. **stats.js** - Calcul des statistiques
**Responsabilités :**
- Agrégation des données
- Calculs statistiques
- Génération de rapports

**Statistiques calculées :**
```javascript
{
  totalScans: number,           // Nombre total
  totalWins: number,            // Tickets gagnants
  totalAmount: number,          // Total des gains
  totalSpent: number,           // Total dépensé
  netProfit: number,            // Profit net
  winRate: number,              // Taux de réussite (%)
  averageWin: number,           // Gain moyen
  averageConfidence: number,    // Confiance moyenne
  byGameType: object,           // Stats par jeu
  byDate: object,               // Stats par date
  topWins: array                // Top 5 gains
}
```

**API :**
```javascript
// Calcul global
const stats = stats.calculate(scans)

// Statistiques mensuelles
const monthly = stats.getMonthlyStats(scans)

// Rapport complet
const report = stats.generateReport(scans)

// Formatage
stats.formatCurrency(amount)
stats.formatPercentage(value)
stats.formatDate(dateString)
```

---

## 🔄 Flux de traitement complet

### Scénario : Analyse d'un ticket Goal

```
1. USER: Click "Capturer" ou "Upload"
   ↓
2. CAMERA/UPLOAD: Récupération de l'image
   ↓
3. MAIN: analyzeTicket(imageData)
   ↓
4. IMAGE PROCESSOR: preprocess(imageData)
   ├─ Conversion RGB
   ├─ Débruitage
   └─ Amélioration netteté
   → processed image
   ↓
5. TICKET ANALYZER: detectTicketType(processed)
   ├─ OCR global (Tesseract)
   ├─ Recherche mots-clés "GOAL"
   ├─ Analyse couleurs dominantes (vert)
   └─ Score de confiance
   → ticketType = 'goal' (85%)
   ↓
6. IMAGE PROCESSOR: cropGameZones(processed, ticketType)
   ├─ Conversion en niveau de gris
   ├─ Seuillage adaptatif
   ├─ Détection de contours
   ├─ Filtrage par taille
   └─ Extraction ROI
   → 15 zones extraites
   ↓
7. TICKET ANALYZER: extractGameData(zones, ticketType)
   ├─ Pour chaque zone:
   │  ├─ OCR (Tesseract)
   │  ├─ Extraction nombres
   │  └─ Confiance
   └─ Agrégation
   → numbers: [2, 5, 10, 5, 3, ...]
   ↓
8. TICKET ANALYZER: analyzeResults(data, ticketType)
   ├─ Application règle: matching_amounts
   ├─ Recherche montants identiques (5€ x2)
   ├─ Validation: minMatches = 2 ✓
   └─ Calcul gain
   → isWinner: true, amount: 5€
   ↓
9. MAIN: displayResults(result)
   ├─ UI update
   ├─ Affichage résultat
   └─ Affichage zones
   ↓
10. USER: Click "Sauvegarder"
   ↓
11. STORAGE: saveScan(scanData)
   └─ IndexedDB.add()
   ↓
12. UI: showSuccess("Sauvegardé!")
```

**Temps total estimé :** 5-8 secondes

---

## 🎯 Points d'extension

### Ajouter un nouveau type de ticket

1. **ticketAnalyzer.js** - `initTicketTypes()`
```javascript
'nouveau-jeu': {
  id: 'nouveau-jeu',
  name: 'Nouveau Jeu',
  price: 5,
  zoneCount: 20,
  validationRules: {
    type: 'custom_rule',
    customParam: value
  },
  keywords: ['KEYWORD1', 'KEYWORD2'],
  colorProfile: { h: [x, y], s: [x, y], v: [x, y] }
}
```

2. **ticketAnalyzer.js** - `applyValidationRules()`
```javascript
case 'custom_rule':
  const result = this.checkCustomRule(data, rules)
  // ... logique personnalisée
  break
```

3. **index.html** - Ajouter dans la liste des jeux supportés

---

### Améliorer l'OCR

**Prétraitement personnalisé :**
```javascript
// imageProcessor.js
async preprocessForOCR(imageData) {
  // Binarisation
  // Redimensionnement
  // Rotation
  // Morphologie
  return optimizedImage
}
```

**Configuration Tesseract :**
```javascript
// ticketAnalyzer.js
await Tesseract.recognize(image, 'fra', {
  tessedit_char_whitelist: '0123456789€',
  tessedit_pageseg_mode: PSM_SINGLE_WORD,
  tessedit_ocr_engine_mode: OEM_LSTM_ONLY
})
```

---

### Ajouter des graphiques (Chart.js)

1. **Installer Chart.js**
```bash
npm install chart.js
```

2. **stats.js** - Créer les données
```javascript
getChartData(scans) {
  return {
    labels: [...],
    datasets: [{
      label: 'Gains',
      data: [...]
    }]
  }
}
```

3. **main.js** - Afficher le graphique
```javascript
import Chart from 'chart.js/auto'

displayChart(data) {
  new Chart(ctx, {
    type: 'line',
    data: data,
    options: {...}
  })
}
```

---

## 🔐 Sécurité

### Validation des entrées
- Vérification du type MIME des fichiers
- Limite de taille d'image (5MB max recommandé)
- Sanitization des données avant stockage

### Stockage
- Aucune donnée sensible (pas de codes-barres)
- Stockage local uniquement (IndexedDB)
- Possibilité de tout effacer à tout moment

### Performance
- Lazy loading des bibliothèques lourdes
- Web Workers pour traitement lourd (à implémenter)
- Optimisation mémoire (delete des Mat OpenCV)

---

## 📊 Performance

### Optimisations actuelles
- ✅ Débruitage limité (paramètres ajustés)
- ✅ Échantillonnage couleurs (1 pixel sur 10)
- ✅ Libération mémoire OpenCV (mat.delete())
- ✅ Compression images stockées (JPEG 95%)

### Optimisations futures
- [ ] Web Workers pour OCR parallèle
- [ ] Redimensionnement avant traitement
- [ ] Cache des résultats intermédiaires
- [ ] Service Worker pour mode offline

---

## 🧪 Tests

### Tests unitaires recommandés
```javascript
// imageProcessor.test.js
test('preprocess améliore le contraste', async () => {
  const result = await processor.preprocess(testImage)
  expect(result).toBeDefined()
})

// ticketAnalyzer.test.js
test('détecte un ticket Goal', async () => {
  const result = await analyzer.detectTicketType(goalImage)
  expect(result.id).toBe('goal')
})

// storage.test.js
test('sauvegarde et récupère un scan', async () => {
  await storage.saveScan(mockScan)
  const retrieved = await storage.getScan(mockScan.id)
  expect(retrieved).toEqual(mockScan)
})
```

---

## 📚 Ressources

- **OpenCV.js** : https://docs.opencv.org/4.x/d5/d10/tutorial_js_root.html
- **Tesseract.js** : https://tesseract.projectnaptha.com/
- **IndexedDB** : https://developer.mozilla.org/fr/docs/Web/API/IndexedDB_API
- **MediaDevices** : https://developer.mozilla.org/fr/docs/Web/API/MediaDevices

---

**Architecture maintenue et évolutive ! 🏗️**

