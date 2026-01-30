/**
 * Performance Monitor Module
 * Tracks and optimizes game performance metrics
 */
'use strict';

class PerformanceMonitor {
    constructor() {
        this.metrics = {
            fps: 0,
            frameTime: 0,
            memoryUsage: 0,
            renderTime: 0,
            updateTime: 0
        };
        this.frameTimes = [];
        this.maxSamples = 60;
        this.lastFrameTime = performance.now();
    }

    /**
     * Start performance measurement
     */
    startFrame() {
        this.frameStartTime = performance.now();
    }

    /**
     * End performance measurement and calculate metrics
     */
    endFrame() {
        const currentTime = performance.now();
        const frameTime = currentTime - this.frameStartTime;

        // Track frame times
        this.frameTimes.push(frameTime);
        if (this.frameTimes.length > this.maxSamples) {
            this.frameTimes.shift();
        }

        // Calculate FPS
        const avgFrameTime = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
        this.metrics.fps = Math.round(1000 / avgFrameTime);
        this.metrics.frameTime = avgFrameTime.toFixed(2);

        // Memory usage (if available)
        if (performance.memory) {
            this.metrics.memoryUsage = (performance.memory.usedJSHeapSize / 1048576).toFixed(2);
        }
    }

    /**
     * Measure render time
     */
    measureRender(callback) {
        const start = performance.now();
        callback();
        this.metrics.renderTime = (performance.now() - start).toFixed(2);
    }

    /**
     * Measure update time
     */
    measureUpdate(callback) {
        const start = performance.now();
        callback();
        this.metrics.updateTime = (performance.now() - start).toFixed(2);
    }

    /**
     * Get current metrics
     * @returns {Object} Performance metrics
     */
    getMetrics() {
        return { ...this.metrics };
    }

    /**
     * Check if performance is optimal
     * @returns {boolean} True if performance is good
     */
    isPerformanceGood() {
        return this.metrics.fps >= 55; // Allow some variance from 60 FPS
    }

    /**
     * Get performance report
     * @returns {string} HTML formatted report
     */
    getReport() {
        const status = this.isPerformanceGood() ? 'Excellent' : 'Needs Optimization';
        const statusClass = this.isPerformanceGood() ? 'pass' : 'fail';

        return `
            <div class="test-item ${statusClass}">
                <span>Performance Status: ${status}</span>
                <span class="status-badge ${statusClass}">${this.metrics.fps} FPS</span>
            </div>
            <div style="padding: 10px; margin: 10px 0; background: rgba(0,0,0,0.3); border-radius: 5px;">
                <p><strong>Frame Time:</strong> ${this.metrics.frameTime}ms</p>
                <p><strong>Render Time:</strong> ${this.metrics.renderTime}ms</p>
                <p><strong>Update Time:</strong> ${this.metrics.updateTime}ms</p>
                ${this.metrics.memoryUsage ? `<p><strong>Memory Usage:</strong> ${this.metrics.memoryUsage}MB</p>` : ''}
            </div>
        `;
    }
}

const performanceMonitor = new PerformanceMonitor();
