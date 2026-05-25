class PopulationChart {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.padding = { top: 30, right: 20, bottom: 40, left: 50 };
        this.colors = {
            producer: '#4caf50',
            consumer: '#ff9800',
            decomposer: '#9c27b0'
        };
    }

    draw(history) {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        this.drawBackground();
        this.drawGrid();
        this.drawAxes();
        
        if (history.producers.length > 1) {
            this.drawLine(history.producers, this.colors.producer);
            this.drawLine(history.consumers, this.colors.consumer);
            this.drawLine(history.decomposers, this.colors.decomposer);
        }
        
        this.drawLegend();
        this.drawLabels();
    }

    drawBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0.1)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    drawGrid() {
        const chartWidth = this.width - this.padding.left - this.padding.right;
        const chartHeight = this.height - this.padding.top - this.padding.bottom;
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        
        const horizontalLines = 5;
        for (let i = 0; i <= horizontalLines; i++) {
            const y = this.padding.top + (chartHeight / horizontalLines) * i;
            this.ctx.beginPath();
            this.ctx.moveTo(this.padding.left, y);
            this.ctx.lineTo(this.width - this.padding.right, y);
            this.ctx.stroke();
        }
        
        const verticalLines = 8;
        for (let i = 0; i <= verticalLines; i++) {
            const x = this.padding.left + (chartWidth / verticalLines) * i;
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.padding.top);
            this.ctx.lineTo(x, this.height - this.padding.bottom);
            this.ctx.stroke();
        }
    }

    drawAxes() {
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.padding.left, this.padding.top);
        this.ctx.lineTo(this.padding.left, this.height - this.padding.bottom);
        this.ctx.lineTo(this.width - this.padding.right, this.height - this.padding.bottom);
        this.ctx.stroke();
    }

    drawLine(data, color) {
        if (data.length < 2) return;
        
        const chartWidth = this.width - this.padding.left - this.padding.right;
        const chartHeight = this.height - this.padding.top - this.padding.bottom;
        
        const maxValue = Math.max(
            Math.max(...data),
            1
        );
        
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2.5;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';
        this.ctx.beginPath();
        
        data.forEach((value, index) => {
            const x = this.padding.left + (chartWidth / (data.length - 1)) * index;
            const y = this.height - this.padding.bottom - (chartHeight * (value / maxValue));
            
            if (index === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        });
        
        this.ctx.stroke();
        
        this.ctx.fillStyle = color + '40';
        this.ctx.beginPath();
        data.forEach((value, index) => {
            const x = this.padding.left + (chartWidth / (data.length - 1)) * index;
            const y = this.height - this.padding.bottom - (chartHeight * (value / maxValue));
            
            if (index === 0) {
                this.ctx.moveTo(x, y);
            } else {
                this.ctx.lineTo(x, y);
            }
        });
        
        this.ctx.lineTo(this.width - this.padding.right, this.height - this.padding.bottom);
        this.ctx.lineTo(this.padding.left, this.height - this.padding.bottom);
        this.ctx.closePath();
        this.ctx.fill();
    }

    drawLegend() {
        const legendItems = [
            { label: '生产者 (藻类)', color: this.colors.producer },
            { label: '消费者 (小鱼)', color: this.colors.consumer },
            { label: '分解者 (细菌)', color: this.colors.decomposer }
        ];
        
        const startX = this.width - this.padding.right - 150;
        const startY = 15;
        const itemHeight = 20;
        
        legendItems.forEach((item, index) => {
            const y = startY + index * itemHeight;
            
            this.ctx.fillStyle = item.color;
            this.ctx.fillRect(startX, y, 12, 12);
            
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.font = '12px Arial';
            this.ctx.textAlign = 'left';
            this.ctx.fillText(item.label, startX + 20, y + 10);
        });
    }

    drawLabels() {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        this.ctx.font = '12px Arial';
        this.ctx.textAlign = 'center';
        
        this.ctx.save();
        this.ctx.translate(15, this.height / 2);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.fillText('种群数量', 0, 0);
        this.ctx.restore();
        
        this.ctx.fillText('时间', this.width / 2, this.height - 10);
    }

    updateSize(width, height) {
        this.width = width;
        this.height = height;
        this.canvas.width = width;
        this.canvas.height = height;
    }
}
