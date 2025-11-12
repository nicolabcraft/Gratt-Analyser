# Guide de Test - Gratt'Analyser

## 📸 Images de test recommandées

Pour tester l'application, vous pouvez utiliser :

### 1. Images de test simulation
Créez des images de test avec les caractéristiques suivantes :

#### Ticket "Goal" simulé
- Fond vert
- Texte "GOAL" visible
- 15 zones avec des montants (2€, 5€, 10€, etc.)
- Format rectangulaire ~10cm x 15cm
- Résolution minimum : 1280x720px

#### Ticket "Maxi Mots Croisés" simulé
- Fond rouge/orange
- Texte "MOTS CROISÉS" visible
- Grille de lettres 10x10
- Format rectangulaire
- Résolution minimum : 1280x720px

### 2. Conditions de test optimales

**Éclairage :**
- Lumière naturelle diffuse
- Pas de flash direct
- Pas d'ombres portées

**Positionnement :**
- Ticket à plat sur surface unie
- Caméra perpendiculaire au ticket
- Distance : 20-30cm
- Ticket occupe 60-80% du cadre

**Qualité d'image :**
- Résolution : 1280x720 minimum (1920x1080 recommandé)
- Mise au point nette
- Pas de flou de mouvement
- Format : JPG, PNG

### 3. Scénarios de test

#### Test 1 : Détection du type de ticket
1. Charger une image de ticket Goal
2. Vérifier que le type "Goal" est détecté
3. Vérifier le niveau de confiance (>70%)

#### Test 2 : Extraction des zones
1. Charger un ticket bien gratté
2. Vérifier que toutes les zones sont détectées
3. Vérifier que les montants sont lisibles

#### Test 3 : Analyse d'un ticket gagnant
1. Créer un ticket avec 2 montants identiques (ex: 5€, 5€)
2. Vérifier que le statut "GAGNANT" est affiché
3. Vérifier que le montant est correct

#### Test 4 : Analyse d'un ticket perdant
1. Créer un ticket avec tous montants différents
2. Vérifier que le statut "PERDANT" est affiché

#### Test 5 : Gestion des erreurs
1. Charger une image floue
2. Vérifier que l'avertissement est affiché
3. Charger une image sans ticket
4. Vérifier que l'erreur est gérée

#### Test 6 : Webcam en temps réel
1. Activer la webcam
2. Placer un ticket devant la caméra
3. Capturer l'image
4. Vérifier l'analyse

#### Test 7 : Historique et statistiques
1. Scanner plusieurs tickets (3-5)
2. Vérifier que l'historique est sauvegardé
3. Consulter les statistiques
4. Vérifier les calculs (taux de réussite, total gains)

### 4. Cas limites à tester

- ❌ Ticket partiellement gratté
- ❌ Éclairage insuffisant
- ❌ Reflets importants
- ❌ Angle trop prononcé (>30°)
- ❌ Ticket plié ou abîmé
- ❌ Résolution trop faible (<640x480)
- ❌ Format d'image non supporté

### 5. Résultats attendus

#### Détection réussie
- Confiance > 70%
- Type de ticket correct
- Zones extraites : 80%+ du total attendu
- OCR précis sur les montants

#### Détection incertaine (50-70%)
- Avertissement affiché
- Suggestion d'amélioration
- Possibilité de réessayer

#### Détection échouée (<50%)
- Message d'erreur clair
- Conseils pour améliorer la capture
- Option de réessai

## 📝 Checklist de validation

### Fonctionnalités principales
- [ ] Upload d'image fonctionne
- [ ] Webcam s'active correctement
- [ ] Capture d'image réussie
- [ ] Détection du type de ticket
- [ ] Extraction des zones de jeu
- [ ] OCR des montants/lettres
- [ ] Analyse et détermination du résultat
- [ ] Affichage des résultats
- [ ] Sauvegarde dans l'historique

### Interface utilisateur
- [ ] Navigation entre les vues
- [ ] Responsive design (mobile/tablette/desktop)
- [ ] Messages d'erreur clairs
- [ ] Animations fluides
- [ ] Indicateurs de progression

### Stockage et données
- [ ] Sauvegarde locale IndexedDB
- [ ] Récupération de l'historique
- [ ] Suppression d'éléments
- [ ] Vidage de l'historique
- [ ] Calcul des statistiques

### Performance
- [ ] Temps de traitement < 5 secondes
- [ ] Pas de freeze de l'interface
- [ ] Gestion mémoire correcte
- [ ] Pas de fuite mémoire

### Sécurité et conformité
- [ ] Aucune donnée envoyée sur le réseau
- [ ] Stockage local uniquement
- [ ] Avertissements légaux affichés
- [ ] Pas de lecture des codes-barres/QR

## 🔍 Debug et logs

Pour activer les logs de debug, ouvrez la console du navigateur (F12) :

```javascript
// Les logs sont automatiquement affichés pour :
- Chargement d'OpenCV
- Initialisation d'IndexedDB
- Détection du type de ticket
- Extraction des zones
- Résultats OCR
- Erreurs éventuelles
```

## 📊 Métriques de qualité

### Taux de réussite attendu
- **Détection type de ticket :** >85%
- **Extraction zones :** >80%
- **OCR montants :** >75%
- **Analyse résultat :** >90% (si extraction OK)

### Temps de traitement cible
- Prétraitement : <1s
- Détection type : <2s
- Extraction zones : <2s
- OCR : <3s (selon nb de zones)
- **Total :** <8s

## 🆘 Résolution de problèmes

### "Caméra non accessible"
→ Vérifier les permissions du navigateur

### "OpenCV non chargé"
→ Vérifier la connexion internet (CDN)
→ Recharger la page

### "OCR échoue systématiquement"
→ Vérifier Tesseract.js chargé
→ Améliorer qualité d'image

### "Zones non détectées"
→ Améliorer contraste de l'image
→ Meilleur éclairage
→ Ticket à plat

### "Type de ticket non reconnu"
→ Vérifier présence mots-clés
→ Vérifier couleurs dominantes
→ Peut nécessiter ajout de nouveau type

---

**Bon test ! 🚀**

