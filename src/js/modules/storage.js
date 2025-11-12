// storage.js - Gestion du stockage local avec IndexedDB
export class StorageManager {
    constructor() {
        this.dbName = 'GrattAnalyserDB';
        this.version = 1;
        this.db = null;
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.version);

            request.onerror = () => {
                console.error('Erreur ouverture IndexedDB:', request.error);
                reject(request.error);
            };

            request.onsuccess = () => {
                this.db = request.result;
                console.log('✅ IndexedDB initialisé');
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Créer le store pour les scans
                if (!db.objectStoreNames.contains('scans')) {
                    const objectStore = db.createObjectStore('scans', { keyPath: 'id' });
                    objectStore.createIndex('date', 'date', { unique: false });
                    objectStore.createIndex('gameType', 'gameTypeId', { unique: false });
                    objectStore.createIndex('isWinner', 'isWinner', { unique: false });
                }

                console.log('✅ Structure IndexedDB créée');
            };
        });
    }

    async saveScan(scanData) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['scans'], 'readwrite');
            const objectStore = transaction.objectStore('scans');
            const request = objectStore.add(scanData);

            request.onsuccess = () => {
                console.log('✅ Scan sauvegardé:', scanData.id);
                resolve(scanData.id);
            };

            request.onerror = () => {
                console.error('Erreur sauvegarde:', request.error);
                reject(request.error);
            };
        });
    }

    async getScan(id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['scans'], 'readonly');
            const objectStore = transaction.objectStore('scans');
            const request = objectStore.get(id);

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async getAllScans() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['scans'], 'readonly');
            const objectStore = transaction.objectStore('scans');
            const request = objectStore.getAll();

            request.onsuccess = () => {
                resolve(request.result || []);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async deleteScan(id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['scans'], 'readwrite');
            const objectStore = transaction.objectStore('scans');
            const request = objectStore.delete(id);

            request.onsuccess = () => {
                console.log('✅ Scan supprimé:', id);
                resolve();
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async clearAll() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['scans'], 'readwrite');
            const objectStore = transaction.objectStore('scans');
            const request = objectStore.clear();

            request.onsuccess = () => {
                console.log('✅ Historique vidé');
                resolve();
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async getScansBy(indexName, value) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['scans'], 'readonly');
            const objectStore = transaction.objectStore('scans');
            const index = objectStore.index(indexName);
            const request = index.getAll(value);

            request.onsuccess = () => {
                resolve(request.result || []);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    async exportData() {
        const scans = await this.getAllScans();
        const dataStr = JSON.stringify(scans, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });

        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `gratt-analyser-export-${Date.now()}.json`;
        link.click();

        URL.revokeObjectURL(url);
    }

    async importData(jsonString) {
        try {
            const data = JSON.parse(jsonString);

            if (!Array.isArray(data)) {
                throw new Error('Format de données invalide');
            }

            const transaction = this.db.transaction(['scans'], 'readwrite');
            const objectStore = transaction.objectStore('scans');

            for (const scan of data) {
                objectStore.add(scan);
            }

            return new Promise((resolve, reject) => {
                transaction.oncomplete = () => {
                    console.log('✅ Données importées');
                    resolve(data.length);
                };

                transaction.onerror = () => {
                    reject(transaction.error);
                };
            });

        } catch (error) {
            throw new Error('Erreur d\'importation: ' + error.message);
        }
    }
}

