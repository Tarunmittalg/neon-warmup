'use strict';

/**
 * Renderer Module
 * Handles canvas rendering
 */
class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.cellSize = CONFIG.CELL_SIZE;
    }

    /**
     * Main render function
     */
    render() {
        this.clear();
        this.drawGrid();
        this.drawFood();
        this.drawSnake();
    }

    /**
     * Clear the canvas
     */
    clear() {
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Draw grid lines
     */
    drawGrid() {
        this.ctx.strokeStyle = CONFIG.COLORS.GRID;
        this.ctx.lineWidth = 0.5;

        for (let i = 0; i <= CONFIG.GRID_SIZE; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.cellSize, 0);
            this.ctx.lineTo(i * this.cellSize, this.canvas.height);
            this.ctx.stroke();

            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.cellSize);
            this.ctx.lineTo(this.canvas.width, i * this.cellSize);
            this.ctx.stroke();
        }
    }

    /**
     * Draw the snake
     */
    drawSnake() {
        game.snake.forEach((segment, index) => {
            const x = segment.x * this.cellSize;
            const y = segment.y * this.cellSize;

            this.ctx.fillStyle = CONFIG.COLORS.SNAKE;
            this.ctx.fillRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4);

            if (index === 0) {
                this.ctx.shadowBlur = 20;
                this.ctx.shadowColor = CONFIG.COLORS.GLOW;
                this.ctx.fillRect(x + 2, y + 2, this.cellSize - 4, this.cellSize - 4);
                this.ctx.shadowBlur = 0;
            }
        });
    }

    /**
     * Draw the food
     */
    drawFood() {
        const x = game.food.x * this.cellSize;
        const y = game.food.y * this.cellSize;

        this.ctx.fillStyle = CONFIG.COLORS.FOOD;
        this.ctx.shadowBlur = 20;
        this.ctx.shadowColor = '#ff00ff';
        this.ctx.beginPath();
        this.ctx.arc(x + this.cellSize / 2, y + this.cellSize / 2, this.cellSize / 2 - 2, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
    }
}

const canvas = document.getElementById('gameCanvas');
const renderer = new Renderer(canvas);
