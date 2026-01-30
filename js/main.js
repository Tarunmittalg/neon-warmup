'use strict';

/**
 * Main Application Module
 * Initializes and runs the game
 */

// Game loop variables
let lastTime = 0;

/**
 * Main game loop using requestAnimationFrame
 * @param {number} currentTime - Current timestamp
 */
function gameLoop(currentTime) {
    const deltaTime = currentTime - lastTime;
    lastTime = currentTime;

    game.update(deltaTime);
    renderer.render();

    requestAnimationFrame(gameLoop);
}

/**
 * Initialize application on page load
 */
window.addEventListener('load', () => {
    logger.info('Application loaded');
    testRunner.runAll();
    requestAnimationFrame(gameLoop);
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
