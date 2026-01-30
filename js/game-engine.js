'use strict';

/**
 * Game Engine Module
 * Core game logic and state management
 */
class GameEngine {
    constructor() {
        this.state = 'MENU'; // MENU, PLAYING, PAUSED, GAMEOVER
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('highScore') || '0');
        this.snake = [{ x: 15, y: 15 }];
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.food = Utils.getRandomPosition();
        this.speed = CONFIG.INITIAL_SPEED;
        this.lastUpdate = 0;
        this.milestoneReached = [];
    }

    /**
     * Start a new game
     */
    start() {
        this.state = 'PLAYING';
        this.score = 0;
        this.snake = [{ x: 15, y: 15 }];
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.food = Utils.getRandomPosition();
        this.speed = CONFIG.INITIAL_SPEED;
        this.milestoneReached = [];
        this.gameStartTime = performance.now();
        this.updateUI();
        analytics.trackEvent('game_start', { game_mode: 'classic' });
        accessibilityManager.announceGameEvent('game_start');
        logger.info('Game started');
    }

    /**
     * Toggle pause state
     */
    pause() {
        if (this.state === 'PLAYING') {
            this.state = 'PAUSED';
            this.updateUI();
            accessibilityManager.announceGameEvent('game_pause');
        } else if (this.state === 'PAUSED') {
            this.state = 'PLAYING';
            this.updateUI();
            accessibilityManager.announceGameEvent('game_resume');
        }
    }

    /**
     * Update game state
     * @param {number} deltaTime - Time since last update
     */
    update(deltaTime) {
        if (this.state !== 'PLAYING') return;

        this.lastUpdate += deltaTime;
        if (this.lastUpdate < this.speed) return;

        this.lastUpdate = 0;
        this.direction = this.nextDirection;

        const head = {
            x: this.snake[0].x + this.direction.x,
            y: this.snake[0].y + this.direction.y
        };

        // Wall collision
        if (head.x < 0 || head.x >= CONFIG.GRID_SIZE || head.y < 0 || head.y >= CONFIG.GRID_SIZE) {
            this.gameOver();
            return;
        }

        // Self collision
        if (this.snake.some(segment => Utils.checkCollision(head, segment))) {
            this.gameOver();
            return;
        }

        this.snake.unshift(head);

        // Food collision
        if (Utils.checkCollision(head, this.food)) {
            this.score += CONFIG.SCORE_PER_FOOD;
            this.speed = Math.max(50, this.speed - CONFIG.SPEED_INCREMENT);
            this.food = Utils.getRandomPosition();
            this.updateUI();
            accessibilityManager.announceGameEvent('food_eaten');

            // Check milestones
            CONFIG.MILESTONE_SCORES.forEach(milestone => {
                if (this.score >= milestone && !this.milestoneReached.includes(milestone)) {
                    this.milestoneReached.push(milestone);
                    analytics.trackEvent('score_milestone', { milestone });
                    accessibilityManager.announceGameEvent('milestone', { milestone });
                }
            });
        } else {
            this.snake.pop();
        }
    }

    /**
     * Handle game over
     */
    gameOver() {
        this.state = 'GAMEOVER';
        const gameTime = performance.now() - this.gameStartTime;

        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('highScore', this.highScore.toString());
            document.getElementById('highScoreMsg').textContent = '🎉 NEW HIGH SCORE! 🎉';
            accessibilityManager.announceGameEvent('high_score', { score: this.score });
        } else {
            document.getElementById('highScoreMsg').textContent = '';
        }

        this.updateUI();
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('gameOverModal').style.display = 'flex';

        analytics.trackEvent('game_over', { final_score: this.score, game_time: gameTime });
        accessibilityManager.announceGameEvent('game_over', { score: this.score });
        logger.info('Game over', { score: this.score, gameTime });

        // Validate and save score with security check
        if (securityManager.validateScoreSubmission(this.score, gameTime)) {
            firebaseService.saveScore(this.score);
        } else {
            logger.error('Score submission blocked - failed security validation');
        }
    }

    /**
     * Change snake direction
     * @param {Object} newDirection - New direction object
     */
    changeDirection(newDirection) {
        // Prevent 180-degree turns
        if (newDirection.x === -this.direction.x && newDirection.y === -this.direction.y) return;
        this.nextDirection = newDirection;
    }

    /**
     * Update UI elements
     */
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('highScore').textContent = this.highScore;

        const statusMap = {
            'MENU': 'Ready',
            'PLAYING': 'Playing',
            'PAUSED': 'Paused',
            'GAMEOVER': 'Game Over'
        };
        document.getElementById('gameStatus').textContent = statusMap[this.state];

        document.getElementById('pauseBtn').disabled = this.state !== 'PLAYING' && this.state !== 'PAUSED';
    }
}

const game = new GameEngine();
