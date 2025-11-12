// stats.js - Calcul des statistiques
export class StatsManager {
    constructor() {
        // Configuration des statistiques
    }

    calculate(scans) {
        if (!scans || scans.length === 0) {
            return this.getEmptyStats();
        }

        const totalScans = scans.length;
        const totalWins = scans.filter(s => s.isWinner).length;
        const totalAmount = scans.reduce((sum, s) => sum + (s.amount || 0), 0);
        const totalSpent = scans.reduce((sum, s) => sum + (s.ticketPrice || 0), 0);
        const winRate = totalScans > 0 ? Math.round((totalWins / totalScans) * 100) : 0;

        // Statistiques par type de jeu
        const byGameType = this.calculateByGameType(scans);

        // Statistiques temporelles
        const byDate = this.calculateByDate(scans);

        // Meilleurs gains
        const topWins = this.getTopWins(scans, 5);

        return {
            totalScans,
            totalWins,
            totalAmount: Math.round(totalAmount * 100) / 100,
            totalSpent: Math.round(totalSpent * 100) / 100,
            netProfit: Math.round((totalAmount - totalSpent) * 100) / 100,
            winRate,
            byGameType,
            byDate,
            topWins,
            averageWin: totalWins > 0 ? Math.round((totalAmount / totalWins) * 100) / 100 : 0,
            averageConfidence: this.calculateAverageConfidence(scans)
        };
    }

    getEmptyStats() {
        return {
            totalScans: 0,
            totalWins: 0,
            totalAmount: 0,
            totalSpent: 0,
            netProfit: 0,
            winRate: 0,
            byGameType: {},
            byDate: {},
            topWins: [],
            averageWin: 0,
            averageConfidence: 0
        };
    }

    calculateByGameType(scans) {
        const stats = {};

        scans.forEach(scan => {
            const gameType = scan.gameType || 'Inconnu';

            if (!stats[gameType]) {
                stats[gameType] = {
                    count: 0,
                    wins: 0,
                    totalAmount: 0,
                    totalSpent: 0,
                    winRate: 0
                };
            }

            stats[gameType].count++;
            if (scan.isWinner) {
                stats[gameType].wins++;
                stats[gameType].totalAmount += scan.amount || 0;
            }
            stats[gameType].totalSpent += scan.ticketPrice || 0;
        });

        // Calculer le taux de réussite pour chaque type
        Object.keys(stats).forEach(gameType => {
            const data = stats[gameType];
            data.winRate = data.count > 0 ? Math.round((data.wins / data.count) * 100) : 0;
            data.netProfit = Math.round((data.totalAmount - data.totalSpent) * 100) / 100;
        });

        return stats;
    }

    calculateByDate(scans) {
        const stats = {};

        scans.forEach(scan => {
            const date = new Date(scan.date);
            const dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD

            if (!stats[dateKey]) {
                stats[dateKey] = {
                    count: 0,
                    wins: 0,
                    amount: 0,
                    spent: 0
                };
            }

            stats[dateKey].count++;
            if (scan.isWinner) {
                stats[dateKey].wins++;
                stats[dateKey].amount += scan.amount || 0;
            }
            stats[dateKey].spent += scan.ticketPrice || 0;
        });

        return stats;
    }

    getTopWins(scans, limit = 5) {
        return scans
            .filter(s => s.isWinner && s.amount > 0)
            .sort((a, b) => b.amount - a.amount)
            .slice(0, limit)
            .map(s => ({
                id: s.id,
                date: s.date,
                gameType: s.gameType,
                amount: s.amount,
                image: s.image
            }));
    }

    calculateAverageConfidence(scans) {
        if (scans.length === 0) return 0;

        const totalConfidence = scans.reduce((sum, s) => sum + (s.confidence || 0), 0);
        return Math.round((totalConfidence / scans.length) * 100);
    }

    getMonthlyStats(scans) {
        const monthlyStats = {};

        scans.forEach(scan => {
            const date = new Date(scan.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

            if (!monthlyStats[monthKey]) {
                monthlyStats[monthKey] = {
                    count: 0,
                    wins: 0,
                    amount: 0,
                    spent: 0,
                    profit: 0
                };
            }

            monthlyStats[monthKey].count++;
            if (scan.isWinner) {
                monthlyStats[monthKey].wins++;
                monthlyStats[monthKey].amount += scan.amount || 0;
            }
            monthlyStats[monthKey].spent += scan.ticketPrice || 0;
        });

        // Calculer le profit pour chaque mois
        Object.keys(monthlyStats).forEach(month => {
            const data = monthlyStats[month];
            data.profit = Math.round((data.amount - data.spent) * 100) / 100;
        });

        return monthlyStats;
    }

    generateReport(scans) {
        const stats = this.calculate(scans);
        const monthlyStats = this.getMonthlyStats(scans);

        return {
            summary: stats,
            monthly: monthlyStats,
            generatedAt: new Date().toISOString(),
            reportType: 'full'
        };
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: 'EUR'
        }).format(amount);
    }

    formatPercentage(value) {
        return `${value}%`;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    }
}

