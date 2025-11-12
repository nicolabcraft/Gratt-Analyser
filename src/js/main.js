// main.js - Point d'entrée de l'application
import { CameraManager } from './modules/camera.js';
import { ImageProcessor } from './modules/imageProcessor.js';
import { TicketAnalyzer } from './modules/ticketAnalyzer.js';
import { UIManager } from './modules/uiManager.js';
import { StorageManager } from './modules/storage.js';
import { StatsManager } from './modules/stats.js';

class GrattAnalyser {
    constructor() {
        this.camera = new CameraManager();
        this.imageProcessor = new ImageProcessor();
        this.ticketAnalyzer = new TicketAnalyzer();
        this.ui = new UIManager();
        this.storage = new StorageManager();
        this.stats = new StatsManager();

        this.currentImage = null;
        this.isProcessing = false;

        this.init();
    }

    async init() {
        console.log('🎰 Initialisation de Gratt\'Analyser...');

        // Afficher un indicateur de chargement
        this.ui.showStatus('Chargement des bibliothèques...');
        this.ui.updateProgress(20, 'Chargement d\'OpenCV.js...');

        // Attendre que OpenCV soit chargé
        await this.waitForOpenCV();

        this.ui.updateProgress(60, 'Initialisation du stockage...');

        // Initialiser les gestionnaires
        await this.storage.init();

        this.ui.updateProgress(80, 'Configuration de l\'interface...');
        this.setupEventListeners();

        this.ui.updateProgress(100, 'Prêt !');

        // Masquer l'indicateur après un court délai
        setTimeout(() => {
            this.ui.hideStatus();
            this.ui.showView('scanner');
        }, 500);

        console.log('✅ Application prête!');
    }

    waitForOpenCV() {
        return new Promise((resolve) => {
            const checkOpenCV = () => {
                if (typeof cv !== 'undefined' && cv.imread) {
                    console.log('✅ OpenCV.js chargé et prêt');
                    resolve();
                } else {
                    console.log('⏳ En attente d\'OpenCV.js...');
                    setTimeout(checkOpenCV, 100);
                }
            };

            if (typeof cv !== 'undefined' && cv.imread) {
                console.log('✅ OpenCV.js déjà chargé');
                resolve();
            } else {
                // Définir le callback global
                window.onOpenCvReady = () => {
                    console.log('✅ OpenCV.js chargé via callback');
                    resolve();
                };
                // Vérifier aussi périodiquement au cas où le callback ne se déclenche pas
                checkOpenCV();
            }
        });
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.target.dataset.view;
                this.ui.showView(view);
                this.handleViewChange(view);
            });
        });

        // Boutons de capture
        document.getElementById('webcam-btn').addEventListener('click', () => this.startWebcam());
        document.getElementById('upload-btn').addEventListener('click', () => this.triggerFileUpload());
        document.getElementById('file-input').addEventListener('change', (e) => this.handleFileUpload(e));

        // Contrôles caméra
        document.getElementById('capture-btn').addEventListener('click', () => this.captureImage());
        document.getElementById('stop-camera-btn').addEventListener('click', () => this.stopCamera());

        // Résultats
        document.getElementById('save-result-btn').addEventListener('click', () => this.saveResult());
        document.getElementById('new-scan-btn').addEventListener('click', () => this.resetScanner());

        // Historique
        document.getElementById('clear-history-btn').addEventListener('click', () => this.clearHistory());
        document.getElementById('filter-game-type').addEventListener('change', () => this.filterHistory());
        document.getElementById('filter-result').addEventListener('change', () => this.filterHistory());
    }

    handleViewChange(view) {
        if (view === 'history') {
            this.loadHistory();
        } else if (view === 'stats') {
            this.loadStats();
        } else if (view === 'scanner') {
            this.stopCamera();
        }
    }

    // === WEBCAM ===
    async startWebcam() {
        try {
            this.ui.showStatus('Démarrage de la caméra...');
            await this.camera.start('video');

            document.getElementById('video').style.display = 'block';
            document.getElementById('canvas').style.display = 'none';
            document.getElementById('capture-controls').style.display = 'flex';
            document.getElementById('overlay').style.display = 'flex';

            this.ui.hideStatus();
            this.ui.updateInstruction('Placez le ticket dans le cadre');

        } catch (error) {
            console.error('Erreur caméra:', error);
            this.ui.showError('Impossible d\'accéder à la caméra. Vérifiez les permissions.');
        }
    }

    stopCamera() {
        this.camera.stop();
        document.getElementById('video').style.display = 'none';
        document.getElementById('capture-controls').style.display = 'none';
        document.getElementById('overlay').style.display = 'none';
    }

    captureImage() {
        const video = document.getElementById('video');
        const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);

        this.currentImage = canvas.toDataURL('image/jpeg');

        this.stopCamera();
        canvas.style.display = 'block';

        // Analyser l'image
        this.analyzeTicket(this.currentImage);
    }

    // === UPLOAD FILE ===
    triggerFileUpload() {
        document.getElementById('file-input').click();
    }

    handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            this.ui.showError('Veuillez sélectionner une image valide');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.currentImage = e.target.result;
            this.displayImage(this.currentImage);
            this.analyzeTicket(this.currentImage);
        };
        reader.readAsDataURL(file);
    }

    displayImage(imageData) {
        const canvas = document.getElementById('canvas');
        const ctx = canvas.getContext('2d');
        const img = new Image();

        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            canvas.style.display = 'block';
        };
        img.src = imageData;

        document.getElementById('overlay').style.display = 'none';
    }

    // === ANALYSE ===
    async analyzeTicket(imageData) {
        if (this.isProcessing) return;

        this.isProcessing = true;
        this.ui.showProcessing();

        try {
            // Étape 1: Prétraitement de l'image
            this.ui.updateProgress(10, 'Prétraitement de l\'image...');
            const processedImage = await this.imageProcessor.preprocess(imageData);

            // Étape 2: Détection du type de ticket
            this.ui.updateProgress(30, 'Détection du type de ticket...');
            const ticketType = await this.ticketAnalyzer.detectTicketType(processedImage);

            // Étape 3: Cadrage automatique
            this.ui.updateProgress(50, 'Cadrage automatique...');
            const croppedZones = await this.imageProcessor.cropGameZones(processedImage, ticketType);

            // Étape 4: Extraction des données
            this.ui.updateProgress(70, 'Extraction des zones de jeu...');
            const extractedData = await this.ticketAnalyzer.extractGameData(croppedZones, ticketType);

            // Étape 5: Analyse et détermination du gain
            this.ui.updateProgress(90, 'Analyse des résultats...');
            const result = await this.ticketAnalyzer.analyzeResults(extractedData, ticketType);

            // Étape 6: Affichage des résultats
            this.ui.updateProgress(100, 'Terminé!');

            setTimeout(() => {
                this.displayResults({
                    ticketType,
                    extractedData,
                    result,
                    imageData,
                    processedImage
                });
                this.ui.hideProcessing();
            }, 500);

        } catch (error) {
            console.error('Erreur d\'analyse:', error);
            this.ui.hideProcessing();

            let errorMessage = 'Erreur lors de l\'analyse du ticket';

            if (error.message.includes('OpenCV')) {
                errorMessage = 'OpenCV.js n\'est pas encore chargé. Veuillez recharger la page et réessayer.';
            } else if (error.message.includes('OCR')) {
                errorMessage = 'Erreur de reconnaissance de texte. Vérifiez la qualité de l\'image.';
            } else {
                errorMessage += ': ' + error.message;
            }

            this.ui.showError(errorMessage);
        } finally {
            this.isProcessing = false;
        }
    }

    displayResults(data) {
        const resultsSection = document.getElementById('results-section');
        resultsSection.style.display = 'block';
        resultsSection.scrollIntoView({ behavior: 'smooth' });

        // Type de jeu et confiance
        document.getElementById('game-type').textContent = data.ticketType.name;
        const confidenceBadge = document.getElementById('confidence-badge');
        confidenceBadge.textContent = `Confiance: ${Math.round(data.ticketType.confidence * 100)}%`;
        confidenceBadge.className = 'badge';
        if (data.ticketType.confidence > 0.8) {
            confidenceBadge.classList.add('high');
        } else if (data.ticketType.confidence > 0.5) {
            confidenceBadge.classList.add('medium');
        } else {
            confidenceBadge.classList.add('low');
        }

        // Image traitée
        document.getElementById('processed-image').src = data.processedImage;

        // Résultats
        const winStatus = document.getElementById('win-status');
        winStatus.textContent = data.result.isWinner ? '🎉 GAGNANT!' : '😔 Perdant';
        winStatus.className = data.result.isWinner ? 'win-status winner' : 'win-status loser';

        document.getElementById('win-amount').textContent =
            data.result.isWinner ? `${data.result.amount}€` : '0€';
        document.getElementById('ticket-price').textContent = `${data.ticketType.price}€`;

        const profit = data.result.amount - data.ticketType.price;
        const profitEl = document.getElementById('profitability');
        profitEl.textContent = profit > 0 ? `+${profit}€` : `${profit}€`;
        profitEl.style.color = profit > 0 ? 'var(--success-color)' : 'var(--danger-color)';

        // Zones extraites
        this.displayExtractedZones(data.extractedData);

        // Avertissements
        if (data.result.warnings && data.result.warnings.length > 0) {
            this.displayWarnings(data.result.warnings);
        } else {
            document.getElementById('warnings-container').style.display = 'none';
        }

        // Stocker le résultat courant pour sauvegarde
        this.currentResult = data;
    }

    displayExtractedZones(extractedData) {
        const container = document.getElementById('zones-container');
        container.innerHTML = '';

        extractedData.zones.forEach((zone, index) => {
            const zoneEl = document.createElement('div');
            zoneEl.className = 'zone-item';
            zoneEl.innerHTML = `
                <img src="${zone.image}" alt="Zone ${index + 1}">
                <div class="zone-label">${zone.label}</div>
                <div class="zone-value">${zone.value}</div>
            `;
            container.appendChild(zoneEl);
        });
    }

    displayWarnings(warnings) {
        const container = document.getElementById('warnings-container');
        const list = document.getElementById('warnings-list');

        container.style.display = 'block';
        list.innerHTML = '';

        warnings.forEach(warning => {
            const li = document.createElement('li');
            li.textContent = warning;
            list.appendChild(li);
        });
    }

    // === SAUVEGARDE ===
    async saveResult() {
        if (!this.currentResult) return;

        const scanData = {
            id: Date.now(),
            date: new Date().toISOString(),
            gameType: this.currentResult.ticketType.name,
            gameTypeId: this.currentResult.ticketType.id,
            isWinner: this.currentResult.result.isWinner,
            amount: this.currentResult.result.amount,
            ticketPrice: this.currentResult.ticketType.price,
            confidence: this.currentResult.ticketType.confidence,
            image: this.currentImage,
            extractedData: this.currentResult.extractedData,
            warnings: this.currentResult.result.warnings || []
        };

        await this.storage.saveScan(scanData);
        this.ui.showSuccess('Résultat sauvegardé dans l\'historique!');
    }

    resetScanner() {
        this.currentImage = null;
        this.currentResult = null;
        document.getElementById('results-section').style.display = 'none';
        document.getElementById('canvas').style.display = 'none';
        document.getElementById('overlay').style.display = 'flex';
        document.getElementById('file-input').value = '';
    }

    // === HISTORIQUE ===
    async loadHistory() {
        const scans = await this.storage.getAllScans();
        this.displayHistory(scans);
    }

    displayHistory(scans) {
        const container = document.getElementById('history-list');

        if (scans.length === 0) {
            container.innerHTML = '<p class="empty-state">Aucun ticket scanné pour le moment</p>';
            return;
        }

        container.innerHTML = '';

        scans.reverse().forEach(scan => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <div class="history-item-header">
                    <div class="history-item-title">${scan.gameType}</div>
                    <div class="history-item-date">${new Date(scan.date).toLocaleDateString('fr-FR')}</div>
                </div>
                <img src="${scan.image}" alt="${scan.gameType}" class="history-item-image">
                <div class="history-item-details">
                    <div class="history-item-detail">
                        <span>Statut:</span>
                        <strong style="color: ${scan.isWinner ? 'var(--success-color)' : 'var(--secondary-color)'}">
                            ${scan.isWinner ? '🏆 Gagnant' : '😔 Perdant'}
                        </strong>
                    </div>
                    <div class="history-item-detail">
                        <span>Gain:</span>
                        <strong>${scan.amount}€</strong>
                    </div>
                    <div class="history-item-detail">
                        <span>Confiance:</span>
                        <strong>${Math.round(scan.confidence * 100)}%</strong>
                    </div>
                </div>
                <div class="history-item-actions">
                    <button class="btn btn-secondary" onclick="app.viewHistoryDetail(${scan.id})">
                        👁️ Détails
                    </button>
                    <button class="btn btn-danger-outline" onclick="app.deleteHistoryItem(${scan.id})">
                        🗑️ Supprimer
                    </button>
                </div>
            `;
            container.appendChild(item);
        });
    }

    async filterHistory() {
        const gameTypeFilter = document.getElementById('filter-game-type').value;
        const resultFilter = document.getElementById('filter-result').value;

        let scans = await this.storage.getAllScans();

        if (gameTypeFilter !== 'all') {
            scans = scans.filter(s => s.gameTypeId === gameTypeFilter);
        }

        if (resultFilter !== 'all') {
            scans = scans.filter(s => {
                if (resultFilter === 'win') return s.isWinner;
                if (resultFilter === 'lose') return !s.isWinner;
                return true;
            });
        }

        this.displayHistory(scans);
    }

    async viewHistoryDetail(id) {
        const scan = await this.storage.getScan(id);
        // Afficher les détails du scan (peut être implémenté avec une modal)
        alert('Fonctionnalité de détails en cours de développement');
    }

    async deleteHistoryItem(id) {
        if (confirm('Êtes-vous sûr de vouloir supprimer cet élément ?')) {
            await this.storage.deleteScan(id);
            this.loadHistory();
            this.ui.showSuccess('Élément supprimé');
        }
    }

    async clearHistory() {
        if (confirm('Êtes-vous sûr de vouloir vider tout l\'historique ?')) {
            await this.storage.clearAll();
            this.loadHistory();
            this.ui.showSuccess('Historique vidé');
        }
    }

    // === STATISTIQUES ===
    async loadStats() {
        const scans = await this.storage.getAllScans();
        const stats = this.stats.calculate(scans);
        this.displayStats(stats);
    }

    displayStats(stats) {
        document.getElementById('total-scans').textContent = stats.totalScans;
        document.getElementById('total-wins').textContent = stats.totalWins;
        document.getElementById('total-amount').textContent = `${stats.totalAmount}€`;
        document.getElementById('win-rate').textContent = `${stats.winRate}%`;

        // Les graphiques peuvent être implémentés avec Chart.js si nécessaire
    }
}

// Initialiser l'application
window.app = new GrattAnalyser();

