import { Ecosystem } from './ecosystem.js';
import { PopulationChart } from './chart.js';
import { runAllTests } from './tests.js';

class GameApp {
    constructor() {
        this.ecosystem = null;
        this.chart = null;
        this.isRunning = false;
        this.speed = 1;
        this.animationId = null;
        this.lastUpdateTime = 0;
        this.updateInterval = 100;
        
        this.init();
    }

    init() {
        const ecosystemCanvas = document.getElementById('ecosystemCanvas');
        const chartCanvas = document.getElementById('chartCanvas');
        
        this.ecosystem = new Ecosystem(ecosystemCanvas);
        this.chart = new PopulationChart(chartCanvas);
        
        this.setupEventListeners();
        this.draw();
        
        console.log('🌿 生态瓶种群博弈应用已初始化');
    }

    setupEventListeners() {
        document.getElementById('startBtn').addEventListener('click', () => {
            this.startSimulation();
        });

        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.pauseSimulation();
        });

        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetSimulation();
        });

        document.getElementById('speedSlider').addEventListener('input', (e) => {
            this.speed = parseFloat(e.target.value);
            document.getElementById('speedValue').textContent = `${this.speed}x`;
            this.ecosystem.setSpeed(this.speed);
        });

        document.getElementById('addProducerBtn').addEventListener('click', () => {
            this.ecosystem.addOrganism('producer');
            this.updateStats();
        });

        document.getElementById('addConsumerBtn').addEventListener('click', () => {
            this.ecosystem.addOrganism('consumer');
            this.updateStats();
        });

        document.getElementById('addDecomposerBtn').addEventListener('click', () => {
            this.ecosystem.addOrganism('decomposer');
            this.updateStats();
        });

        document.getElementById('saveBtn').addEventListener('click', () => {
            this.saveState();
        });

        document.getElementById('loadBtn').addEventListener('click', () => {
            this.loadState();
        });

        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });

        document.getElementById('runTestsBtn').addEventListener('click', () => {
            this.runTests();
        });

        document.getElementById('ecosystemCanvas').addEventListener('click', (e) => {
            const rect = e.target.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const types = ['producer', 'consumer', 'decomposer'];
            const randomType = types[Math.floor(Math.random() * types.length)];
            
            this.ecosystem.addOrganism(randomType, x, y);
            this.updateStats();
        });
    }

    startSimulation() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.ecosystem.start();
        this.lastUpdateTime = performance.now();
        this.gameLoop();
        
        document.getElementById('startBtn').disabled = true;
        document.getElementById('pauseBtn').disabled = false;
        this.showNotification('模拟已开始', 'success');
    }

    pauseSimulation() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        this.ecosystem.pause();
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        document.getElementById('startBtn').disabled = false;
        document.getElementById('pauseBtn').disabled = true;
        this.showNotification('模拟已暂停', 'warning');
    }

    resetSimulation() {
        this.pauseSimulation();
        this.ecosystem.reset();
        this.chart.reset();
        this.updateStats();
        this.draw();
        this.showNotification('模拟已重置', 'info');
    }

    gameLoop(timestamp = 0) {
        if (!this.isRunning) return;

        const deltaTime = timestamp - this.lastUpdateTime;
        
        if (deltaTime >= this.updateInterval / this.speed) {
            this.ecosystem.update();
            this.lastUpdateTime = timestamp;
            this.updateStats();
            
            const counts = this.ecosystem.getCounts();
            this.chart.update(counts);
        }

        this.draw();
        this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
    }

    draw() {
        this.ecosystem.draw();
        this.chart.draw();
    }

    updateStats() {
        const counts = this.ecosystem.getCounts();
        const totalEnergy = this.ecosystem.getTotalEnergy();
        
        document.getElementById('producerCount').textContent = counts.producers;
        document.getElementById('consumerCount').textContent = counts.consumers;
        document.getElementById('decomposerCount').textContent = counts.decomposers;
        document.getElementById('totalEnergy').textContent = totalEnergy;
        document.getElementById('simulationTime').textContent = this.ecosystem.time;
    }

    saveState() {
        try {
            const state = this.ecosystem.saveState();
            localStorage.setItem('ecosystemState', state);
            this.showNotification('生态状态已保存', 'success');
        } catch (error) {
            this.showNotification('保存失败: ' + error.message, 'error');
        }
    }

    loadState() {
        try {
            const state = localStorage.getItem('ecosystemState');
            if (!state) {
                this.showNotification('没有找到已保存的状态', 'warning');
                return;
            }
            
            const wasRunning = this.isRunning;
            if (wasRunning) {
                this.pauseSimulation();
            }
            
            const success = this.ecosystem.loadState(state);
            if (success) {
                this.updateStats();
                this.chart.reset();
                this.draw();
                this.showNotification('生态状态已加载', 'success');
            } else {
                this.showNotification('加载失败', 'error');
            }
        } catch (error) {
            this.showNotification('加载失败: ' + error.message, 'error');
        }
    }

    exportData() {
        try {
            const state = this.ecosystem.saveState();
            const blob = new Blob([state], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `ecosystem_${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showNotification('数据已导出', 'success');
        } catch (error) {
            this.showNotification('导出失败: ' + error.message, 'error');
        }
    }

    runTests() {
        this.showNotification('开始运行测试...', 'info');
        const wasRunning = this.isRunning;
        this.pauseSimulation();
        
        const results = runAllTests();
        const totalTests = results.totalTests;
        const passedTests = results.totalPassed;
        
        const message = `测试完成: ${passedTests}/${totalTests} 通过 (${((passedTests/totalTests)*100).toFixed(1)}%)`;
        const type = passedTests === totalTests ? 'success' : 'warning';
        
        this.showNotification(message, type);
        
        if (wasRunning) {
            this.startSimulation();
        }
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        `;
        
        if (type === 'success') {
            notification.style.background = 'linear-gradient(135deg, #4caf50, #2e7d32)';
        } else if (type === 'error') {
            notification.style.background = 'linear-gradient(135deg, #f44336, #c62828)';
        } else if (type === 'warning') {
            notification.style.background = 'linear-gradient(135deg, #ff9800, #e65100)';
        } else {
            notification.style.background = 'linear-gradient(135deg, #2196f3, #1565c0)';
        }
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 2500);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new GameApp();
});
