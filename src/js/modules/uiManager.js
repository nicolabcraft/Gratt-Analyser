// uiManager.js - Gestion de l'interface utilisateur
export class UIManager {
    constructor() {
        this.currentView = 'scanner';
    }

    showView(viewName) {
        // Masquer toutes les vues
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });

        // Désactiver tous les boutons de navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        // Afficher la vue sélectionnée
        const view = document.getElementById(`${viewName}-view`);
        if (view) {
            view.classList.add('active');
        }

        // Activer le bouton correspondant
        const btn = document.querySelector(`[data-view="${viewName}"]`);
        if (btn) {
            btn.classList.add('active');
        }

        this.currentView = viewName;
    }

    showProcessing() {
        document.getElementById('processing-status').style.display = 'block';
        document.getElementById('results-section').style.display = 'none';
        this.updateProgress(0, 'Démarrage de l\'analyse...');
    }

    hideProcessing() {
        document.getElementById('processing-status').style.display = 'none';
    }

    updateProgress(percent, text) {
        document.getElementById('progress-fill').style.width = `${percent}%`;
        document.getElementById('status-text').textContent = text;
    }

    showStatus(message) {
        this.updateProgress(0, message);
        document.getElementById('processing-status').style.display = 'block';
    }

    hideStatus() {
        document.getElementById('processing-status').style.display = 'none';
    }

    updateInstruction(text) {
        const instruction = document.querySelector('.instruction');
        if (instruction) {
            instruction.textContent = text;
        }
    }

    showError(message) {
        alert('❌ Erreur: ' + message);
    }

    showSuccess(message) {
        // Créer une notification temporaire
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--success-color);
            color: white;
            padding: 1rem 2rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = '✅ ' + message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    showWarning(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--warning-color);
            color: #333;
            padding: 1rem 2rem;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = '⚠️ ' + message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 4000);
    }

    confirmAction(message) {
        return confirm(message);
    }
}

