// imageProcessor.js - Traitement d'image avec OpenCV.js
export class ImageProcessor {
    constructor() {
        this.cv = null;
    }

    ensureOpenCV() {
        if (!this.cv && window.cv && window.cv.imread) {
            this.cv = window.cv;
        }
        if (!this.cv || !this.cv.imread) {
            throw new Error('OpenCV.js n\'est pas encore chargé. Veuillez patienter...');
        }
        return this.cv;
    }

    async preprocess(imageData) {
        const cv = this.ensureOpenCV();
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                try {
                    // Convertir l'image en Mat OpenCV
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);

                    const src = cv.imread(canvas);
                    const processed = new cv.Mat();

                    // Amélioration du contraste et de la luminosité
                    cv.cvtColor(src, processed, cv.COLOR_RGBA2RGB);

                    // Débruitage simple (remplacement de fastNlMeansDenoisingColored)
                    const denoised = new cv.Mat();
                    cv.medianBlur(processed, denoised, 3); // Débruitage médian simple

                    // Amélioration de la netteté
                    const sharpened = this.sharpen(denoised);

                    // Convertir en base64
                    const outputCanvas = document.createElement('canvas');
                    cv.imshow(outputCanvas, sharpened);
                    const result = outputCanvas.toDataURL('image/jpeg', 0.95);

                    // Nettoyage
                    src.delete();
                    processed.delete();
                    denoised.delete();
                    sharpened.delete();

                    resolve(result);
                } catch (error) {
                    reject(error);
                }
            };
            img.onerror = reject;
            img.src = imageData;
        });
    }

    sharpen(src) {
        const cv = this.ensureOpenCV();
        const kernel = cv.matFromArray(3, 3, cv.CV_32F, [
            0, -1, 0,
            -1, 5, -1,
            0, -1, 0
        ]);
        const dst = new cv.Mat();
        cv.filter2D(src, dst, cv.CV_8U, kernel);
        kernel.delete();
        return dst;
    }

    async cropGameZones(imageData, ticketType) {
        const cv = this.ensureOpenCV();
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);

                    const src = cv.imread(canvas);

                    // Détection des contours pour trouver les zones de jeu
                    const gray = new cv.Mat();
                    cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

                    // Seuillage adaptatif
                    const binary = new cv.Mat();
                    cv.adaptiveThreshold(
                        gray, binary, 255,
                        cv.ADAPTIVE_THRESH_GAUSSIAN_C,
                        cv.THRESH_BINARY, 11, 2
                    );

                    // Détection des contours
                    const contours = new cv.MatVector();
                    const hierarchy = new cv.Mat();
                    cv.findContours(
                        binary, contours, hierarchy,
                        cv.RETR_EXTERNAL,
                        cv.CHAIN_APPROX_SIMPLE
                    );

                    // Extraire les zones selon le type de ticket
                    const zones = this.extractZonesByTicketType(
                        src, contours, ticketType
                    );

                    // Nettoyage
                    src.delete();
                    gray.delete();
                    binary.delete();
                    contours.delete();
                    hierarchy.delete();

                    resolve(zones);
                } catch (error) {
                    reject(error);
                }
            };
            img.onerror = reject;
            img.src = imageData;
        });
    }

    extractZonesByTicketType(src, contours, ticketType) {
        const cv = this.ensureOpenCV();
        const zones = [];
        const minArea = (src.rows * src.cols) * 0.01; // 1% de l'image minimum
        const maxArea = (src.rows * src.cols) * 0.3;  // 30% de l'image maximum

        // Filtrer les contours par taille
        const validContours = [];
        for (let i = 0; i < contours.size(); i++) {
            const contour = contours.get(i);
            const area = cv.contourArea(contour);

            if (area > minArea && area < maxArea) {
                validContours.push({
                    contour,
                    area,
                    rect: cv.boundingRect(contour)
                });
            }
        }

        // Trier par position (de haut en bas, gauche à droite)
        validContours.sort((a, b) => {
            const rowDiff = Math.abs(a.rect.y - b.rect.y);
            if (rowDiff < 50) { // Même ligne
                return a.rect.x - b.rect.x;
            }
            return a.rect.y - b.rect.y;
        });

        // Extraire les zones d'image
        validContours.forEach((item, index) => {
            const rect = item.rect;
            const roi = src.roi(rect);

            const canvas = document.createElement('canvas');
            cv.imshow(canvas, roi);

            zones.push({
                index,
                rect,
                image: canvas.toDataURL('image/jpeg'),
                area: item.area
            });

            roi.delete();
        });

        return zones;
    }

    // Détection de la qualité du grattage
    async detectScratchQuality(imageData) {
        const cv = this.ensureOpenCV();
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);

                const src = cv.imread(canvas);
                const gray = new cv.Mat();
                cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

                // Calcul de la variance (netteté)
                const mean = new cv.Mat();
                const stddev = new cv.Mat();
                cv.meanStdDev(gray, mean, stddev);

                const variance = Math.pow(stddev.data64F[0], 2);
                const quality = {
                    variance,
                    isSharp: variance > 100,
                    isBlurry: variance < 50,
                    quality: variance > 100 ? 'good' : variance > 50 ? 'medium' : 'poor'
                };

                src.delete();
                gray.delete();
                mean.delete();
                stddev.delete();

                resolve(quality);
            };
            img.src = imageData;
        });
    }

    // Correction de perspective
    async correctPerspective(imageData, corners) {
        const cv = this.ensureOpenCV();
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);

                    const src = cv.imread(canvas);

                    // Points source (coins détectés)
                    const srcPoints = cv.matFromArray(4, 1, cv.CV_32FC2, [
                        corners[0].x, corners[0].y,
                        corners[1].x, corners[1].y,
                        corners[2].x, corners[2].y,
                        corners[3].x, corners[3].y
                    ]);

                    // Points destination (rectangle)
                    const width = Math.max(
                        this.distance(corners[0], corners[1]),
                        this.distance(corners[2], corners[3])
                    );
                    const height = Math.max(
                        this.distance(corners[0], corners[3]),
                        this.distance(corners[1], corners[2])
                    );

                    const dstPoints = cv.matFromArray(4, 1, cv.CV_32FC2, [
                        0, 0,
                        width, 0,
                        width, height,
                        0, height
                    ]);

                    // Transformation de perspective
                    const M = cv.getPerspectiveTransform(srcPoints, dstPoints);
                    const dst = new cv.Mat();
                    const dsize = new cv.Size(width, height);
                    cv.warpPerspective(src, dst, M, dsize);

                    // Convertir en base64
                    const outputCanvas = document.createElement('canvas');
                    cv.imshow(outputCanvas, dst);
                    const result = outputCanvas.toDataURL('image/jpeg');

                    // Nettoyage
                    src.delete();
                    srcPoints.delete();
                    dstPoints.delete();
                    M.delete();
                    dst.delete();

                    resolve(result);
                } catch (error) {
                    reject(error);
                }
            };
            img.onerror = reject;
            img.src = imageData;
        });
    }

    distance(p1, p2) {
        return Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
    }
}
