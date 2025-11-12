// ticketAnalyzer.js - Analyse et reconnaissance des tickets FDJ
export class TicketAnalyzer {
    constructor() {
        this.ticketTypes = this.initTicketTypes();
        this.tesseract = window.Tesseract;
    }

    initTicketTypes() {
        return {
            'goal': {
                id: 'goal',
                name: 'Goal',
                price: 3,
                description: 'Trouvez 2 montants identiques pour gagner',
                zoneCount: 15,
                validationRules: {
                    type: 'goal_rule'
                },
                keywords: ['GOAL', 'BUT', 'BALLON', 'FOOTBALL', 'MATCH'],
                colorProfile: { h: [80, 120], s: [60, 255], v: [60, 255] } // Vert plus spécifique
            },
            'mots-croises': {
                id: 'mots-croises',
                name: 'Maxi Mots Croisés',
                price: 5,
                description: 'Trouvez 3 mots ou plus pour gagner',
                zoneCount: 50,
                validationRules: {
                    type: 'word_count',
                    minWords: 3
                },
                keywords: ['MOTS', 'CROISÉS', 'GRILLE', 'LETTRES', 'MOTS CROISÉS'],
                colorProfile: { h: [0, 30], s: [80, 255], v: [80, 255] } // Rouge plus spécifique
            },
            'cash': {
                id: 'cash',
                name: 'Cash',
                price: 2,
                description: 'Trouvez 2 montants identiques à la case de référence (bas-gauche)',
                zoneCount: 9,
                validationRules: {
                    type: 'reference_match',
                    reference: 'bottom_left',
                    minMatches: 2
                },
                keywords: ['CASH', 'EUROS', 'ARGENT', '€', 'MONNAIE'],
                colorProfile: { h: [25, 55], s: [80, 255], v: [70, 255] } // Jaune/Or plus spécifique
            },
            'millionnaire': {
                id: 'millionnaire',
                name: 'Millionnaire',
                price: 10,
                description: 'Trouvez 3 montants identiques pour gagner',
                zoneCount: 25,
                validationRules: {
                    type: 'matching_amounts',
                    minMatches: 3
                },
                keywords: ['MILLIONNAIRE', 'MILLION'],
                colorProfile: { h: [140, 180], s: [50, 255], v: [50, 255] } // Bleu
            },
            'unknown': {
                id: 'unknown',
                name: 'Type inconnu',
                price: 0,
                description: 'Type de ticket non reconnu',
                zoneCount: 0,
                validationRules: { type: 'none' },
                keywords: [],
                colorProfile: null
            }
        };
    }

    async detectTicketType(imageData) {
        try {
            // Méthode 1: Détection par OCR des mots-clés
            const ocrResult = await this.performOCR(imageData, 'fra');
            console.log('🔍 OCR Text:', ocrResult.text);

            const detectedByKeywords = this.detectByKeywords(ocrResult.text);
            console.log('🔍 Keywords detection:', detectedByKeywords);

            // Si un jeu est détecté par mots-clés, on le privilégie directement
            if (detectedByKeywords && detectedByKeywords.id && detectedByKeywords.id !== 'unknown' && detectedByKeywords.confidence > 0) {
                return {
                    ...detectedByKeywords,
                    detectionMethod: 'keywords',
                    ocrText: ocrResult.text
                };
            }

            // Méthode 2: Détection par couleurs dominantes
            const detectedByColor = await this.detectByColor(imageData);
            console.log('🔍 Color detection:', detectedByColor);

            // Méthode 3: Détection par structure (nombre de zones)
            const detectedByStructure = await this.detectByStructure(imageData);

            // Logique de combinaison améliorée
            const results = [
                { method: 'color', ...detectedByColor },
                { method: 'structure', ...detectedByStructure }
            ].filter(r => r.confidence > 0);

            console.log('🔍 All detection results:', results);

            if (results.length === 0) {
                console.log('❌ No detection method found a match');
                return {
                    ...this.ticketTypes['unknown'],
                    confidence: 0,
                    detectionMethod: 'none',
                    ocrText: ocrResult.text
                };
            }

            // Trier par confiance décroissante
            results.sort((a, b) => b.confidence - a.confidence);
            console.log('🔍 Sorted results:', results);

            // Dernier recours
            console.log('⚠️ Using best available result:', results[0]);
            return {
                ...results[0],
                detectionMethod: results[0].method,
                ocrText: ocrResult.text
            };

        } catch (error) {
            console.error('❌ Erreur détection type:', error);
            return {
                ...this.ticketTypes['unknown'],
                confidence: 0,
                error: error.message
            };
        }
    }

    detectByKeywords(text) {
        const upperText = text.toUpperCase();
        let bestMatch = null;
        let maxScore = 0;

        for (const [key, ticket] of Object.entries(this.ticketTypes)) {
            if (key === 'unknown') continue;

            let score = 0;
            ticket.keywords.forEach(keyword => {
                if (upperText.includes(keyword)) {
                    score += 1;
                }
            });

            if (score > maxScore) {
                maxScore = score;
                bestMatch = ticket;
            }
        }

        if (bestMatch && maxScore > 0) {
            const confidence = Math.min(maxScore / bestMatch.keywords.length, 1);
            return { ...bestMatch, confidence };
        }

        return { ...this.ticketTypes['unknown'], confidence: 0 };
    }

    async detectByColor(imageData) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                canvas.width = img.width;
                canvas.height = img.height;
                ctx.drawImage(img, 0, 0);

                // Échantillonner les couleurs
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const dominantColor = this.getDominantColor(imageData);

                // Comparer avec les profils de couleur
                let bestMatch = null;
                let maxScore = 0;

                for (const [key, ticket] of Object.entries(this.ticketTypes)) {
                    if (!ticket.colorProfile) continue;

                    const score = this.colorSimilarity(dominantColor, ticket.colorProfile);
                    if (score > maxScore) {
                        maxScore = score;
                        bestMatch = ticket;
                    }
                }

                if (bestMatch && maxScore > 0.5) {
                    resolve({ ...bestMatch, confidence: maxScore });
                } else {
                    resolve({ ...this.ticketTypes['unknown'], confidence: 0 });
                }
            };
            img.src = imageData;
        });
    }

    async detectByStructure(imageData) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                // Pour l'instant, retourner une détection inconnue
                // Cette méthode pourrait être étendue pour analyser la structure
                resolve({ ...this.ticketTypes['unknown'], confidence: 0 });
            };
            img.src = imageData;
        });
    }

    getDominantColor(imageData) {
        const pixels = imageData.data;
        const colorCounts = {};

        // Échantillonner 1 pixel sur 10 pour la performance
        for (let i = 0; i < pixels.length; i += 40) {
            const r = pixels[i];
            const g = pixels[i + 1];
            const b = pixels[i + 2];

            // Ignorer les pixels blancs/gris/noirs
            if ((r > 200 && g > 200 && b > 200) ||
                (r < 50 && g < 50 && b < 50) ||
                (Math.abs(r - g) < 30 && Math.abs(g - b) < 30)) {
                continue;
            }

            const hsv = this.rgbToHsv(r, g, b);
            const hue = Math.round(hsv.h / 10) * 10; // Grouper par tranches de 10

            colorCounts[hue] = (colorCounts[hue] || 0) + 1;
        }

        // Trouver la teinte dominante
        let dominantHue = 0;
        let maxCount = 0;

        for (const [hue, count] of Object.entries(colorCounts)) {
            if (count > maxCount) {
                maxCount = count;
                dominantHue = parseInt(hue);
            }
        }

        return { h: dominantHue, s: 150, v: 150 }; // Valeurs moyennes pour S et V
    }

    rgbToHsv(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;

        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const delta = max - min;

        let h = 0;
        const s = max === 0 ? 0 : delta / max;
        const v = max;

        if (delta !== 0) {
            if (max === r) {
                h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
            } else if (max === g) {
                h = ((b - r) / delta + 2) / 6;
            } else {
                h = ((r - g) / delta + 4) / 6;
            }
        }

        return {
            h: h * 360,
            s: s * 255,
            v: v * 255
        };
    }

    colorSimilarity(color, profile) {
        const hInRange = color.h >= profile.h[0] && color.h <= profile.h[1];
        const sInRange = color.s >= profile.s[0] && color.s <= profile.s[1];
        const vInRange = color.v >= profile.v[0] && color.v <= profile.v[1];

        let score = 0;
        if (hInRange) score += 0.6;
        if (sInRange) score += 0.2;
        if (vInRange) score += 0.2;

        return score;
    }

    async extractGameData(zones, ticketType) {
        const extractedData = {
            zones: [],
            rawText: '',
            numbers: [],
            words: [],
            symbols: []
        };

        for (const zone of zones) {
            try {
                // OCR sur chaque zone
                const ocrResult = await this.performOCR(zone.image, 'fra');
                const text = ocrResult.text.trim();

                // Extraire les nombres
                const numbers = this.extractNumbers(text);

                // Extraire les mots (pour mots croisés)
                const words = this.extractWords(text);

                // Extraire les symboles
                const symbols = this.extractSymbols(text);

                extractedData.zones.push({
                    index: zone.index,
                    image: zone.image,
                    label: `Zone ${zone.index + 1}`,
                    value: text || '?',
                    numbers,
                    words,
                    symbols,
                    confidence: ocrResult.confidence
                });

                extractedData.rawText += text + ' ';
                extractedData.numbers.push(...numbers);
                extractedData.words.push(...words);
                extractedData.symbols.push(...symbols);

            } catch (error) {
                console.error(`Erreur extraction zone ${zone.index}:`, error);
                extractedData.zones.push({
                    index: zone.index,
                    image: zone.image,
                    label: `Zone ${zone.index + 1}`,
                    value: 'Erreur',
                    numbers: [],
                    words: [],
                    symbols: [],
                    confidence: 0
                });
            }
        }

        return extractedData;
    }

    async performOCR(imageData, lang = 'fra') {
        try {
            const result = await this.tesseract.recognize(imageData, lang, {
                logger: () => {} // Désactiver les logs
            });

            return {
                text: result.data.text,
                confidence: result.data.confidence / 100
            };
        } catch (error) {
            console.error('Erreur OCR:', error);
            return { text: '', confidence: 0 };
        }
    }

    extractNumbers(text) {
        const numbers = [];
        const regex = /\d+(?:[.,]\d+)?/g;
        let match;

        while ((match = regex.exec(text)) !== null) {
            const num = parseFloat(match[0].replace(',', '.'));
            if (!isNaN(num)) {
                numbers.push(num);
            }
        }

        return numbers;
    }

    extractWords(text) {
        const words = [];
        const regex = /[A-ZÀ-ÿ]{3,}/gi;
        let match;

        while ((match = regex.exec(text)) !== null) {
            words.push(match[0].toUpperCase());
        }

        return words;
    }

    extractSymbols(text) {
        const symbols = [];
        const symbolRegex = /[€$£¥@#★☆♠♥♦♣]/g;
        let match;

        while ((match = symbolRegex.exec(text)) !== null) {
            symbols.push(match[0]);
        }

        return symbols;
    }

    async analyzeResults(extractedData, ticketType) {
        const warnings = [];
        let isWinner = false;
        let amount = 0;

        // Vérifier la qualité de l'extraction
        const avgConfidence = extractedData.zones.reduce((sum, z) => sum + z.confidence, 0) /
                             extractedData.zones.length;

        if (avgConfidence < 0.5) {
            warnings.push('Faible confiance dans la lecture. Vérifiez que le ticket est bien gratté et bien éclairé.');
        }

        if (extractedData.zones.length < ticketType.zoneCount * 0.5) {
            warnings.push('Nombre de zones détectées insuffisant. Le ticket est peut-être partiellement gratté.');
        }

        // Analyser selon les règles du jeu
        const analysis = this.applyValidationRules(extractedData, ticketType);
        isWinner = analysis.isWinner;
        amount = analysis.amount;
        warnings.push(...analysis.warnings);

        return {
            isWinner,
            amount,
            warnings,
            confidence: avgConfidence,
            details: analysis.details
        };
    }

    applyValidationRules(extractedData, ticketType) {
        const rules = ticketType.validationRules;
        const warnings = [];
        let isWinner = false;
        let amount = 0;
        let details = {};

        switch (rules.type) {
            case 'matching_amounts':
                const result = this.checkMatchingAmounts(
                    extractedData.numbers,
                    rules.minMatches
                );
                isWinner = result.isWinner;
                amount = result.amount;
                details = result.details;

                if (result.isWinner) {
                    warnings.push(`${result.matchCount} montants identiques trouvés: ${result.matchedValue}€`);
                }
                break;

            case 'word_count':
                const wordResult = this.checkWordCount(
                    extractedData.words,
                    rules.minWords
                );
                isWinner = wordResult.isWinner;
                amount = wordResult.amount;
                details = wordResult.details;

                if (wordResult.isWinner) {
                    warnings.push(`${wordResult.wordCount} mots trouvés (minimum requis: ${rules.minWords})`);
                }
                break;

            case 'symbol_count':
                const symbolResult = this.checkSymbolCount(
                    extractedData.symbols,
                    rules.targetSymbol,
                    rules.minCount
                );
                isWinner = symbolResult.isWinner;
                amount = symbolResult.amount;
                details = symbolResult.details;

                if (symbolResult.isWinner) {
                    warnings.push(`${symbolResult.count} symboles ${rules.targetSymbol} trouvés`);
                }
                break;

            default:
                warnings.push('Impossible de valider ce type de ticket automatiquement.');
                break;
        }

        return { isWinner, amount, warnings, details };
    }

    checkMatchingAmounts(numbers, minMatches) {
        const counts = {};

        numbers.forEach(num => {
            counts[num] = (counts[num] || 0) + 1;
        });

        let maxCount = 0;
        let matchedValue = 0;

        for (const [value, count] of Object.entries(counts)) {
            if (count >= minMatches && count > maxCount) {
                maxCount = count;
                matchedValue = parseFloat(value);
            }
        }

        return {
            isWinner: maxCount >= minMatches,
            amount: maxCount >= minMatches ? matchedValue : 0,
            matchCount: maxCount,
            matchedValue,
            details: { counts, maxCount, matchedValue }
        };
    }

    checkWordCount(words, minWords) {
        const uniqueWords = [...new Set(words)];
        const wordCount = uniqueWords.length;

        // Table de gains fictive (ajuster selon les vraies valeurs FDJ)
        let amount = 0;
        if (wordCount >= 3) amount = 5;
        if (wordCount >= 5) amount = 10;
        if (wordCount >= 7) amount = 20;
        if (wordCount >= 10) amount = 50;

        return {
            isWinner: wordCount >= minWords,
            amount,
            wordCount,
            details: { words: uniqueWords, wordCount }
        };
    }

    checkSymbolCount(symbols, targetSymbol, minCount) {
        const count = symbols.filter(s => s === targetSymbol).length;

        // Table de gains fictive
        let amount = 0;
        if (count >= 3) amount = 2;
        if (count >= 5) amount = 5;
        if (count >= 7) amount = 10;

        return {
            isWinner: count >= minCount,
            amount,
            count,
            details: { symbols, count, targetSymbol }
        };
    }
}
