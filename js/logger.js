'use strict';

/**
 * Cloud Logger Module
 * Handles structured logging with Cloud Logging architecture
 */
class CloudLogger {
    constructor() {
        this.logs = [];
    }

    /**
     * Log a message with specified level
     * @param {string} level - Log level (INFO, ERROR, CRITICAL)
     * @param {string} message - Log message
     * @param {Object} metadata - Additional metadata
     */
    log(level, message, metadata = {}) {
        const logEntry = {
            timestamp: new Date().toISOString(),
            level,
            message,
            metadata,
            userAgent: navigator.userAgent
        };

        this.logs.push(logEntry);
        console.log(`[${level}] ${message}`, metadata);

        // Mock Cloud Logging endpoint
        if (level === 'ERROR' || level === 'CRITICAL') {
            this.sendToCloudLogging(logEntry);
        }
    }

    /**
     * Send log entry to Cloud Logging (mock implementation)
     * @param {Object} logEntry - Log entry object
     */
    sendToCloudLogging(logEntry) {
        // Demonstration of Cloud Logging architecture
        console.log('📤 Sending to Cloud Logging:', logEntry);
        // In production: fetch('https://logging.googleapis.com/v2/entries:write', {...})
    }

    info(message, metadata) { this.log('INFO', message, metadata); }
    error(message, metadata) { this.log('ERROR', message, metadata); }
    critical(message, metadata) { this.log('CRITICAL', message, metadata); }
}

const logger = new CloudLogger();
