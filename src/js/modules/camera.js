// camera.js - Gestion de la webcam
export class CameraManager {
    constructor() {
        this.stream = null;
        this.videoElement = null;
    }

    async start(videoElementId) {
        try {
            this.videoElement = document.getElementById(videoElementId);

            const constraints = {
                video: {
                    width: { ideal: 1920 },
                    height: { ideal: 1080 },
                    facingMode: 'environment' // Caméra arrière sur mobile
                }
            };

            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.videoElement.srcObject = this.stream;

            return new Promise((resolve) => {
                this.videoElement.onloadedmetadata = () => {
                    this.videoElement.play();
                    resolve();
                };
            });
        } catch (error) {
            console.error('Erreur d\'accès à la caméra:', error);
            throw new Error('Impossible d\'accéder à la caméra. Vérifiez les permissions.');
        }
    }

    stop() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        if (this.videoElement) {
            this.videoElement.srcObject = null;
        }
    }

    isActive() {
        return this.stream !== null;
    }
}

