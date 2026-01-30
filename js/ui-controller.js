'use strict';

/**
 * UI Controller Module
 * Manages UI interactions and updates
 */
class UIController {
    constructor() {
        this.setupTabs();
        this.setupButtons();
        this.loadLeaderboard();
    }

    /**
     * Setup tab navigation
     */
    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetTab = btn.dataset.tab;

                tabBtns.forEach(b => {
                    b.classList.remove('active');
                    b.setAttribute('aria-selected', 'false');
                });
                tabContents.forEach(c => c.classList.remove('active'));

                btn.classList.add('active');
                btn.setAttribute('aria-selected', 'true');
                document.getElementById(`${targetTab}-panel`).classList.add('active');

                if (targetTab === 'leaderboard') {
                    this.loadLeaderboard();
                }
            });
        });
    }

    /**
     * Setup button event listeners
     */
    setupButtons() {
        document.getElementById('startBtn').addEventListener('click', () => {
            game.start();
        });

        document.getElementById('pauseBtn').addEventListener('click', () => {
            game.pause();
        });

        document.getElementById('restartBtn').addEventListener('click', () => {
            document.getElementById('gameOverModal').style.display = 'none';
            game.start();
        });

        document.getElementById('closeModalBtn').addEventListener('click', () => {
            document.getElementById('gameOverModal').style.display = 'none';
        });

        document.getElementById('signInBtn').addEventListener('click', () => {
            firebaseService.signIn();
        });

        document.getElementById('signOutBtn').addEventListener('click', () => {
            firebaseService.signOut();
        });

        document.getElementById('runTestsBtn').addEventListener('click', () => {
            testRunner.runAll().then(() => {
                // Append performance and security reports
                const container = document.getElementById('testResults');
                container.innerHTML += '<h3 style="margin-top: 20px;">Performance Metrics</h3>';
                container.innerHTML += performanceMonitor.getReport();
                container.innerHTML += '<h3 style="margin-top: 20px;">Security Status</h3>';
                container.innerHTML += securityManager.getDetailedReport();
            });
        });
    }

    /**
     * Load and display leaderboard
     */
    async loadLeaderboard() {
        const list = document.getElementById('leaderboard-list');
        const loading = document.getElementById('leaderboardLoading');

        loading.style.display = 'block';
        list.innerHTML = '';

        const scores = await firebaseService.loadLeaderboard();

        loading.style.display = 'none';

        if (scores.length === 0) {
            list.innerHTML = '<li class="leaderboard-item">No scores yet. Be the first!</li>';
            return;
        }

        scores.forEach((score, index) => {
            const li = document.createElement('li');
            li.className = 'leaderboard-item';
            li.innerHTML = `
                <div>
                    <strong>#${index + 1} ${Utils.sanitizeInput(score.displayName)}</strong>
                    <br>
                    <small>${score.timestamp ? new Date(score.timestamp.toDate()).toLocaleDateString() : 'Recent'}</small>
                </div>
                <div style="font-size: 1.5rem; font-weight: bold;">${score.score}</div>
            `;
            list.appendChild(li);
        });
    }
}

const uiController = new UIController();
