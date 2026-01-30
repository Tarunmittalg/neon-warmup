'use strict';

/**
 * Utilities Module
 * Helper functions used throughout the application
 */
const Utils = {
    /**
     * Generate a random position on the grid
     * @returns {Object} Position object with x and y coordinates
     */
    getRandomPosition() {
        return {
            x: Math.floor(Math.random() * CONFIG.GRID_SIZE),
            y: Math.floor(Math.random() * CONFIG.GRID_SIZE)
        };
    },

    /**
     * Check if two positions collide
     * @param {Object} pos1 - First position
     * @param {Object} pos2 - Second position
     * @returns {boolean} True if positions match
     */
    checkCollision(pos1, pos2) {
        return pos1.x === pos2.x && pos1.y === pos2.y;
    },

    /**
     * Sanitize user input to prevent XSS attacks
     * @param {string} input - User input string
     * @returns {string} Sanitized string
     */
    sanitizeInput(input) {
        const div = document.createElement('div');
        div.textContent = input;
        return div.innerHTML;
    },

    /**
     * Debounce function to limit execution rate
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @returns {Function} Debounced function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};
