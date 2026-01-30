'use strict';

/**
 * Configuration Module
 * Contains all game constants and settings
 */
const CONFIG = {
    CANVAS_SIZE: 600,
    GRID_SIZE: 30,
    CELL_SIZE: 20,
    INITIAL_SPEED: 150,
    SPEED_INCREMENT: 5,
    SCORE_PER_FOOD: 10,
    MILESTONE_SCORES: [100, 500, 1000],
    COLORS: {
        SNAKE: '#00ffff',
        FOOD: '#ff00ff',
        GRID: '#1a1a2e',
        GLOW: 'rgba(0, 255, 255, 0.5)'
    },
    FIREBASE_CONFIG: {
        apiKey: "YOUR_API_KEY",
        authDomain: "YOUR_PROJECT.firebaseapp.com",
        projectId: "YOUR_PROJECT_ID",
        storageBucket: "YOUR_PROJECT.appspot.com",
        messagingSenderId: "YOUR_SENDER_ID",
        appId: "YOUR_APP_ID"
    },
    GA_ID: "G-XXXXXXXXXX"
};
