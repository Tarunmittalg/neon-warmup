'use strict';

/**
 * Analytics Service Module
 * Handles Google Analytics 4 integration
 */
class AnalyticsService {
    constructor() {
        this.initialized = false;
        this.init();
    }

    /**
     * Initialize Google Analytics
     */
    init() {
        try {
            window.dataLayer = window.dataLayer || [];
            window.gtag = function () { dataLayer.push(arguments); };
            gtag('js', new Date());
            gtag('config', CONFIG.GA_ID);
            this.initialized = true;
            logger.info('Analytics initialized');
        } catch (error) {
            logger.error('Analytics initialization failed', { error: error.message });
        }
    }

    /**
     * Track custom event
     * @param {string} eventName - Name of the event
     * @param {Object} params - Event parameters
     */
    trackEvent(eventName, params = {}) {
        if (!this.initialized) return;
        try {
            gtag('event', eventName, params);
            logger.info(`Analytics event: ${eventName}`, params);
        } catch (error) {
            logger.error('Analytics tracking failed', { eventName, error: error.message });
        }
    }
}

const analytics = new AnalyticsService();
