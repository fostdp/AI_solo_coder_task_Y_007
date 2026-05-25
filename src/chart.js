export class PopulationChart {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.data = {
            producers: [],
            consumers: [],
            decomposers: []
        };
        this.colors = {
            producers: '#4caf50',
            consumers: '#ff9800',
            decomposers: '#9c27b0'
        };
        this.maxDataPoints = 200;
        this.gridColor = 'rgba(255, 255, 255, 0.1)';
        this.axisColor = 'rgba(255, 255, 255, 0.5)';
    }

    update(counts) {
        this.data.producers.push(counts.producers || 0);
        this.data.consumers.push(counts.consumers || 0);
        this.data.decomposers.push(counts.decomposers || 0);

        if (this.data.producers.length > this.maxDataPoints) {
            this.data.producers.shift();
            this.data.consumers.shift();
            this.data.decomposers.shift();
        }
    }

    reset() {
        this.data = {
            producers: [],
            consumers: [],
            decomposers: []
        };
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        this.drawGrid();
        this.drawArea();
        this.drawLines();
        this.drawLegend();
    }

    drawGrid() {
        const gridSize = 30;
        this.ctx.strokeStyle = this.gridColor;
        this.ctx.lineWidth = 1;

        for (let x = 0; x <= this.width; x += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }

        for (let y = 0; y <= this.height; y += gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.width, y);
            this.ctx.stroke();
        }
    }

    drawArea() {
        const padding = 40;
        const chartWidth = this.width - padding * 2;
        const chartHeight = this.height - padding * 2;

        const maxValue = Math.max(
            Math.max(...this.data.producers, 1),
            Math.max(...this.data.consumers, 1),
            Math.max(...this.data.decomposers, 1)
        );

        Object.keys(this.data).forEach((key) => {
            const data = this.data[key];
            if (data.length < 2) return;

            this.ctx.fillStyle = this.colors[key] + '30';
            this.ctx.beginPath();

            data.forEach((value, index) => {
                const x = padding + (index / (this.maxDataPoints - 1)) * chartWidth;
                const y = this.height - padding - (value / maxValue) * chartHeight;
                
                if (index === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            });

            const lastX = padding + ((data.length - 1) / (this.maxDataPoints - 1)) * chartWidth;
            this.ctx.lineTo(lastX, this.height - padding);
            this.ctx.lineTo(padding, this.height - padding);
            this.ctx.closePath();
            this.ctx.fill();
        });
    }

    drawLines() {
        const padding = 40;
        const chartWidth = this.width - padding * 2;
        const chartHeight = this.height - padding * 2;

        const maxValue = Math.max(
            Math.max(...this.data.producers, 1),
            Math.max(...this.data.consumers, 1),
            Math.max(...this.data.decomposers, 1)
        );

        Object.keys(this.data).forEach((key) => {
            const data = this.data[key];
            if (data.length < 2) return;

            this.ctx.strokeStyle = this.colors[key];
            this.ctx.lineWidth = 2;
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';
            this.ctx.beginPath();

            data.forEach((value, index) => {
                const x = padding + (index / (this.maxDataPoints - 1)) * chartWidth;
                const y = this.height - padding - (value / maxValue) * chartHeight;
                
                if (index === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    this.ctx.lineTo(x, y);
                }
            });

            this.ctx.stroke();

            data.forEach((value, index) => {
                if (index % 10 === 0 && index > 0) {
                    const x = padding + (index / (this.maxDataPoints - 1)) * chartWidth;
                    const y = this.height - padding - (value / maxValue) * chartHeight;
                    
                    this.ctx.fillStyle = this.colors[key];
                    this.ctx.beginPath();
                    this.ctx.arc(x, y, 3, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            });
        });

        this.ctx.fillStyle = this.axisColor;
        this.ctx.font = '10px Arial';
        for (let i = 0; i <= 4; i++) {
            const y = this.height - padding - (i / 4) * chartHeight;
            const value = Math.round((i / 4) * maxValue);
            this.ctx.fillText(value.toString(), 5, y + 3);
        }
    }

    drawLegend() {
        const legendItems = [
            { label: '生产者', color: this.colors.producers },
            { label: '消费者', color: this.colors.consumers },
            { label: '分解者', color: this.colors.decomposers }
        ];

        let x = this.width - 150;
        let y = 15;

        legendItems.forEach((item) => {
            this.ctx.fillStyle = item.color;
            this.ctx.fillRect(x, y, 12, 12);
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.font = '12px Arial';
            this.ctx.fillText(item.label, x + 18, y + 10);
            
            y += 20;
        });
    }
}

export default PopulationChart;
