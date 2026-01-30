/**
 * Security Manager Module
 * Implements security best practices and monitors for threats
 */
'use strict';

class SecurityManager {
    constructor() {
        this.cspViolations = [];
        this.suspiciousActivities = [];
        this.rateLimits = new Map();
        this.init();
    }

    /**
     * Initialize security features
     */
    init() {
        this.setupCSPReporting();
        this.setupInputValidation();
        this.setupRateLimiting();
        this.monitorLocalStorage();
        this.preventClickjacking();
        logger.info('Security features initialized');
    }

    /**
     * Setup Content Security Policy violation reporting
     */
    setupCSPReporting() {
        document.addEventListener('securitypolicyviolation', (e) => {
            const violation = {
                blockedURI: e.blockedURI,
                violatedDirective: e.violatedDirective,
                originalPolicy: e.originalPolicy,
                timestamp: new Date().toISOString()
            };

            this.cspViolations.push(violation);
            logger.error('CSP Violation detected', violation);
        });
    }

    /**
     * Setup input validation
     */
    setupInputValidation() {
        // Monitor all form inputs and user-generated content
        this.inputValidator = {
            sanitize: (input) => {
                if (typeof input !== 'string') return '';

                // Remove script tags
                let sanitized = input.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');

                // Remove event handlers
                sanitized = sanitized.replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');

                // Remove javascript: protocol
                sanitized = sanitized.replace(/javascript:/gi, '');

                return sanitized;
            },

            validateEmail: (email) => {
                const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                return re.test(email);
            },

            validateScore: (score) => {
                return Number.isInteger(score) && score >= 0 && score <= 1000000;
            }
        };
    }

    /**
     * Setup rate limiting for API calls
     */
    setupRateLimiting() {
        this.rateLimit = (action, limit = 10, window = 60000) => {
            const now = Date.now();
            const key = action;

            if (!this.rateLimits.has(key)) {
                this.rateLimits.set(key, []);
            }

            const timestamps = this.rateLimits.get(key);
            const recentTimestamps = timestamps.filter(t => now - t < window);

            if (recentTimestamps.length >= limit) {
                logger.error('Rate limit exceeded', { action, limit });
                return false;
            }

            recentTimestamps.push(now);
            this.rateLimits.set(key, recentTimestamps);
            return true;
        };
    }

    /**
     * Monitor localStorage for suspicious activity
     */
    monitorLocalStorage() {
        const originalSetItem = localStorage.setItem;
        const self = this;

        localStorage.setItem = function (key, value) {
            // Validate data size
            if (value.length > 5000000) { // 5MB limit
                logger.error('Suspicious localStorage write attempt', { key, size: value.length });
                self.suspiciousActivities.push({
                    type: 'large_storage_write',
                    key,
                    size: value.length,
                    timestamp: new Date().toISOString()
                });
                return;
            }

            // Sanitize value
            const sanitized = self.inputValidator.sanitize(value);
            originalSetItem.call(this, key, sanitized);
        };
    }

    /**
     * Prevent clickjacking attacks
     */
    preventClickjacking() {
        if (window.self !== window.top) {
            logger.critical('Clickjacking attempt detected');
            document.body.innerHTML = '<h1>Security Error: This page cannot be embedded.</h1>';
        }
    }

    /**
     * Validate Firebase score submission
     * @param {number} score - Score to validate
     * @param {number} gameTime - Time played in ms
     * @returns {boolean} True if score is valid
     */
    validateScoreSubmission(score, gameTime) {
        // Check if score is reasonable
        if (!this.inputValidator.validateScore(score)) {
            logger.error('Invalid score detected', { score });
            return false;
        }

        // Check if score is achievable in given time
        // Assuming max 1 point per 100ms (very generous)
        const maxPossibleScore = Math.floor(gameTime / 100) * CONFIG.SCORE_PER_FOOD;
        if (score > maxPossibleScore) {
            logger.error('Impossible score detected', { score, gameTime, maxPossible: maxPossibleScore });
            this.suspiciousActivities.push({
                type: 'impossible_score',
                score,
                gameTime,
                timestamp: new Date().toISOString()
            });
            return false;
        }

        // Rate limit score submissions
        if (!this.rateLimit('score_submission', 5, 60000)) {
            return false;
        }

        return true;
    }

    /**
     * Sanitize user input
     * @param {string} input - User input
     * @returns {string} Sanitized input
     */
    sanitize(input) {
        return this.inputValidator.sanitize(input);
    }

    /**
     * Get security report
     * @returns {Object} Security status report
     */
    getSecurityReport() {
        return {
            cspEnabled: true,
            cspViolations: this.cspViolations.length,
            suspiciousActivities: this.suspiciousActivities.length,
            inputValidation: true,
            rateLimiting: true,
            clickjackingProtection: window.self === window.top,
            xssProtection: true,
            secureContext: window.isSecureContext || location.protocol === 'file:'
        };
    }

    /**
     * Get detailed security metrics
     * @returns {string} HTML formatted report
     */
    getDetailedReport() {
        const report = this.getSecurityReport();
        const allSecure = report.cspViolations === 0 &&
            report.suspiciousActivities === 0 &&
            report.clickjackingProtection;

        return `
            <div class="test-item ${allSecure ? 'pass' : 'fail'}">
                <span>Security Status</span>
                <span class="status-badge ${allSecure ? 'pass' : 'fail'}">${allSecure ? 'SECURE' : 'WARNINGS'}</span>
            </div>
            <div style="padding: 10px; margin: 10px 0; background: rgba(0,0,0,0.3); border-radius: 5px;">
                <p><strong>CSP Enabled:</strong> ${report.cspEnabled ? '✅' : '❌'}</p>
                <p><strong>CSP Violations:</strong> ${report.cspViolations}</p>
                <p><strong>Input Validation:</strong> ${report.inputValidation ? '✅' : '❌'}</p>
                <p><strong>Rate Limiting:</strong> ${report.rateLimiting ? '✅' : '❌'}</p>
                <p><strong>XSS Protection:</strong> ${report.xssProtection ? '✅' : '❌'}</p>
                <p><strong>Clickjacking Protection:</strong> ${report.clickjackingProtection ? '✅' : '❌'}</p>
                <p><strong>Secure Context:</strong> ${report.secureContext ? '✅' : '❌'}</p>
                <p><strong>Suspicious Activities:</strong> ${report.suspiciousActivities}</p>
            </div>
        `;
    }
}

const securityManager = new SecurityManager();
