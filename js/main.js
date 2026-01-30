'use strict';

/**
 * Main Application Module
 * Initializes and runs the game with performance monitoring
 */

// Game loop variables
let lastTime = 0;
let gameStartTime = 0;

/**
 * Main game loop using requestAnimationFrame with performance monitoring
 * @param {number} currentTime - Current timestamp
 */
function gameLoop(currentTime) {
    performanceMonitor.startFrame();

    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;

    // Measure update performance
    performanceMonitor.measureUpdate(() => {
        game.update(deltaTime);
    });

    // Measure render performance
    performanceMonitor.measureRender(() => {
        renderer.render();
    });

    performanceMonitor.endFrame();
    requestAnimationFrame(gameLoop);
}

/**
 * Initialize application on page load
 */
window.addEventListener('load', () => {
    logger.info('Application loaded');

    // Run automated tests
    testRunner.runAll();

    // Announce to screen readers
    accessibilityManager.announce('Neon Snake game loaded. Press H for keyboard shortcuts.');

    // Start game loop
    requestAnimationFrame(gameLoop);

    logger.info('Game loop started');
});

/**
 * Handle window resize events
 */
window.addEventListener('resize', Utils.debounce(() => {
    // Canvas is fixed size, but could add responsive logic here
    logger.info('Window resized');
}, 250));

/**
 * Global error handler
 */
window.addEventListener('error', (event) => {
    logger.critical('Unhandled error', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno
    });
});

/**
 * Handle visibility change for performance optimization
 */
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (game.state === 'PLAYING') {
            game.pause();
            accessibilityManager.announce('Game paused due to tab switch');
        }
        logger.info('Tab hidden - game paused');
    } else {
        logger.info('Tab visible');
    }
});
