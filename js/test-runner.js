'use strict';

/**
 * Test Runner Module
 * Automated testing framework for the game
 */
class TestRunner {
    constructor() {
        this.tests = [];
        this.results = [];
    }

    /**
     * Add a test to the test suite
     * @param {string} name - Test name
     * @param {Function} testFn - Test function
     */
    addTest(name, testFn) {
        this.tests.push({ name, testFn });
    }

    /**
     * Run all tests
     * @returns {Array} Test results
     */
    async runAll() {
        this.results = [];
        const startTime = performance.now();

        for (const test of this.tests) {
            try {
                const testStart = performance.now();
                await test.testFn();
                const testEnd = performance.now();
                this.results.push({
                    name: test.name,
                    status: 'PASS',
                    time: (testEnd - testStart).toFixed(2)
                });
            } catch (error) {
                this.results.push({
                    name: test.name,
                    status: 'FAIL',
                    error: error.message
                });
            }
        }

        const endTime = performance.now();
        const totalTime = (endTime - startTime).toFixed(2);

        this.displayResults(totalTime);
        return this.results;
    }

    /**
     * Display test results in UI
     * @param {number} totalTime - Total execution time
     */
    displayResults(totalTime) {
        const container = document.getElementById('testResults');
        const passed = this.results.filter(r => r.status === 'PASS').length;
        const total = this.results.length;

        let html = `<h3>Test Results: ${passed}/${total} Passed (${totalTime}ms)</h3>`;

        this.results.forEach(result => {
            html += `
                <div class="test-item ${result.status.toLowerCase()}">
                    <span>${result.name}</span>
                    <span class="status-badge ${result.status.toLowerCase()}">${result.status}</span>
                </div>
            `;
        });

        container.innerHTML = html;
    }
}

const testRunner = new TestRunner();

// Define tests
testRunner.addTest('LocalStorage Available', () => {
    if (!window.localStorage) throw new Error('LocalStorage not available');
    localStorage.setItem('test', 'test');
    localStorage.removeItem('test');
});

testRunner.addTest('Canvas Rendering', () => {
    if (!canvas.getContext) throw new Error('Canvas not supported');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context not available');
});

testRunner.addTest('Firebase Initialized', () => {
    if (!firebaseService.initialized) throw new Error('Firebase not initialized');
});

testRunner.addTest('Game Logic - Collision Detection', () => {
    const pos1 = { x: 5, y: 5 };
    const pos2 = { x: 5, y: 5 };
    const pos3 = { x: 6, y: 5 };
    if (!Utils.checkCollision(pos1, pos2)) throw new Error('Collision not detected');
    if (Utils.checkCollision(pos1, pos3)) throw new Error('False collision detected');
});

testRunner.addTest('Game Logic - Random Position', () => {
    const pos = Utils.getRandomPosition();
    if (pos.x < 0 || pos.x >= CONFIG.GRID_SIZE) throw new Error('Invalid X position');
    if (pos.y < 0 || pos.y >= CONFIG.GRID_SIZE) throw new Error('Invalid Y position');
});

testRunner.addTest('Analytics Service', () => {
    if (!analytics.initialized) throw new Error('Analytics not initialized');
});

testRunner.addTest('Game State Management', () => {
    const initialState = game.state;
    game.start();
    if (game.state !== 'PLAYING') throw new Error('Game state not updated');
    game.state = initialState;
});

testRunner.addTest('Performance Monitor', () => {
    if (typeof performanceMonitor === 'undefined') throw new Error('Performance monitor not initialized');
    const metrics = performanceMonitor.getMetrics();
    if (typeof metrics.fps !== 'number') throw new Error('FPS metric not available');
});

testRunner.addTest('Accessibility Manager', () => {
    if (typeof accessibilityManager === 'undefined') throw new Error('Accessibility manager not initialized');
    const report = accessibilityManager.getComplianceReport();
    if (!report.screenReaderSupport) throw new Error('Screen reader support not available');
});

testRunner.addTest('Security Manager', () => {
    if (typeof securityManager === 'undefined') throw new Error('Security manager not initialized');
    const report = securityManager.getSecurityReport();
    if (!report.cspEnabled) throw new Error('CSP not enabled');
    if (!report.inputValidation) throw new Error('Input validation not enabled');
});

testRunner.addTest('Security - Input Sanitization', () => {
    const malicious = '<script>alert("xss")</script>';
    const sanitized = securityManager.sanitize(malicious);
    if (sanitized.includes('<script>')) throw new Error('XSS vulnerability detected');
});

testRunner.addTest('Security - Score Validation', () => {
    // Valid score
    if (!securityManager.validateScoreSubmission(100, 10000)) {
        throw new Error('Valid score rejected');
    }
    // Invalid score (too high for time)
    if (securityManager.validateScoreSubmission(10000, 100)) {
        throw new Error('Invalid score accepted');
    }
});

testRunner.addTest('Accessibility - ARIA Labels', () => {
    const report = accessibilityManager.getComplianceReport();
    if (!report.ariaLabels) throw new Error('Missing ARIA labels');
});

testRunner.addTest('Accessibility - Keyboard Navigation', () => {
    const report = accessibilityManager.getComplianceReport();
    if (!report.keyboardNav) throw new Error('Keyboard navigation not supported');
});

testRunner.addTest('Performance - FPS Target', () => {
    // Run a few frames to get metrics
    for (let i = 0; i < 10; i++) {
        performanceMonitor.startFrame();
        performanceMonitor.endFrame();
    }
    // FPS should be reasonable (allowing for test environment)
    const metrics = performanceMonitor.getMetrics();
    if (metrics.fps < 30) throw new Error('Performance below acceptable threshold');
});
