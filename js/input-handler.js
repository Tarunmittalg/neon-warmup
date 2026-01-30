'use strict';

/**
 * Input Handler Module
 * Manages keyboard and touch input
 */
class InputHandler {
    constructor() {
        this.setupKeyboard();
        this.setupTouch();
    }

    /**
     * Setup keyboard event listeners
     */
    setupKeyboard() {
        document.addEventListener('keydown', (e) => {
            if (game.state !== 'PLAYING') return;

            const keyMap = {
                'ArrowUp': { x: 0, y: -1 },
                'ArrowDown': { x: 0, y: 1 },
                'ArrowLeft': { x: -1, y: 0 },
                'ArrowRight': { x: 1, y: 0 },
                'w': { x: 0, y: -1 },
                's': { x: 0, y: 1 },
                'a': { x: -1, y: 0 },
                'd': { x: 1, y: 0 }
            };

            const direction = keyMap[e.key];
            if (direction) {
                e.preventDefault();
                game.changeDirection(direction);
            }

            if (e.key === ' ') {
                e.preventDefault();
                game.pause();
            }

            if (e.key === 'Enter' && game.state === 'GAMEOVER') {
                e.preventDefault();
                game.start();
            }
        });
    }

    /**
     * Setup touch event listeners for mobile
     */
    setupTouch() {
        let touchStartX = 0;
        let touchStartY = 0;

        canvas.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        }, { passive: true });

        canvas.addEventListener('touchend', (e) => {
            if (game.state !== 'PLAYING') return;

            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;

            const dx = touchEndX - touchStartX;
            const dy = touchEndY - touchStartY;

            if (Math.abs(dx) > Math.abs(dy)) {
                game.changeDirection(dx > 0 ? { x: 1, y: 0 } : { x: -1, y: 0 });
            } else {
                game.changeDirection(dy > 0 ? { x: 0, y: 1 } : { x: 0, y: -1 });
            }
        }, { passive: true });
    }
}

const inputHandler = new InputHandler();
