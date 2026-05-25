class GameApp {
    constructor() {
        this.ecosystemCanvas = document.getElementById('ecosystemCanvas');
        this.chartCanvas = document.getElementById('chartCanvas');
        
        this.ecosystem = new Ecosystem(this.ecosystemCanvas);
        this.chart = new PopulationChart(this.chartCanvas);
        
        this.initEventListeners();
        this.animationId = null;
        this.lastUpdateTime = 0;
        this.updateInterval = 1000 / 60;
    }

    initEventListeners() {
        document.getElementById('addProducer').addEventListener('click', () => {
            this.ecosystem.addOrganism('producer');
            this.updateStats();
        });

        document.getElementById('addConsumer').addEventListener('click', () => {
            this.ecosystem.addOrganism('consumer');
            this.updateStats();
        });

        document.getElementById('addDecomposer').addEventListener('click', () => {
            this.ecosystem.addOrganism('decomposer');
            this.updateStats();
        });

        document.getElementById('startBtn').addEventListener('click', () => {
            this.startSimulation();
        });

        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.pauseSimulation();
        });

        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetSimulation();
        });

        const speedSlider = document.getElementById('speedSlider');
        speedSlider.addEventListener('input', (e) => {
            const speed = parseFloat(e.target.value);
            this.ecosystem.setSpeed(speed);
            document.getElementById('speedValue').textContent = speed + 'x';
        });

        document.getElementById('saveBtn').addEventListener('click', () => {
            this.saveToLocalStorage();
        });

        document.getElementById('loadBtn').addEventListener('click', () => {
            this.loadFromLocalStorage();
        });

        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });

        document.getElementById('runTestsBtn').addEventListener('click', () => {
            this.runTests();
        });

        this.ecosystemCanvas.addEventListener('click', (e) => {
            const rect = this.ecosystemCanvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const types = ['producer', 'consumer', 'decomposer'];
            const randomType = types[Math.floor(Math.random() * types.length)];
            this.ecosystem.addOrganism(randomType, x, y);
            this.updateStats();
        });
    }

    startSimulation() {
        if (!this.ecosystem.isRunning) {
            this.ecosystem.start();
            this.gameLoop();
        }
    }

    pauseSimulation() {
        this.ecosystem.pause();
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    resetSimulation() {
        this.pauseSimulation();
        this.ecosystem.reset();
        this.updateStats();
        this.draw();
    }

    gameLoop(timestamp = 0) {
        if (!this.ecosystem.isRunning) {
            this.animationId = null;
            return;
        }

        const deltaTime = timestamp - this.lastUpdateTime;
        
        if (deltaTime >= this.updateInterval / this.ecosystem.speed) {
            this.ecosystem.update();
            this.lastUpdateTime = timestamp;
            this.updateStats();
        }

        this.draw();
        this.animationId = requestAnimationFrame((t) => this.gameLoop(t));
    }

    draw() {
        this.ecosystem.draw();
        this.chart.draw(this.ecosystem.history);
    }

    updateStats() {
        const counts = this.ecosystem.getCounts();
        document.getElementById('producerCount').textContent = counts.producers;
        document.getElementById('consumerCount').textContent = counts.consumers;
        document.getElementById('decomposerCount').textContent = counts.decomposers;
        document.getElementById('totalEnergy').textContent = this.ecosystem.getTotalEnergy();
    }

    saveToLocalStorage() {
        const state = this.ecosystem.saveState();
        localStorage.setItem('ecosystemState', state);
        this.showNotification('生态系统状态已保存！');
    }

    loadFromLocalStorage() {
        const state = localStorage.getItem('ecosystemState');
        if (state) {
            const wasRunning = this.ecosystem.isRunning;
            this.ecosystem.pause();
            const success = this.ecosystem.loadState(state);
            if (success) {
                this.updateStats();
                this.draw();
                this.showNotification('生态系统状态已加载！');
                if (wasRunning) {
                    this.startSimulation();
                }
            } else {
                this.showNotification('加载失败，数据格式错误！', 'error');
            }
        } else {
            this.showNotification('没有找到保存的状态！', 'warning');
        }
    }

    exportData() {
        const data = {
            state: JSON.parse(this.ecosystem.saveState()),
            exportTime: new Date().toISOString(),
            version: '1.0'
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ecosystem_${Date.now()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showNotification('数据已导出为JSON文件！');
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

    runTests() {
        const wasRunning = this.ecosystem.isRunning;
        this.pauseSimulation();
        
        const testResults = [];
        
        const testContainer = document.createElement('div');
        testContainer.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(26, 26, 46, 0.95);
            padding: 30px;
            border-radius: 15px;
            border: 2px solid #4ecdc4;
            z-index: 2000;
            min-width: 400px;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
        `;
        
        let testOutput = '<h2 style="color: #4ecdc4; margin-bottom: 20px; text-align: center;">🧪 测试运行中...</h2>';
        testOutput += '<div id="testProgress" style="font-family: monospace; white-space: pre-wrap;">';
        
        testContainer.innerHTML = testOutput + '</div>';
        
        const closeBtn = document.createElement('button');
        closeBtn.textContent = '关闭';
        closeBtn.style.cssText = `
            margin-top: 20px;
            width: 100%;
            padding: 12px;
            background: linear-gradient(135deg, #9c27b0, #6a1b9a);
            color: white;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-weight: 600;
        `;
        closeBtn.onclick = () => document.body.removeChild(testContainer);
        testContainer.appendChild(closeBtn);
        
        document.body.appendChild(testContainer);
        
        const originalLog = console.log;
        let logOutput = '';
        
        console.log = (...args) => {
            originalLog.apply(console, args);
            logOutput += args.join(' ') + '\n';
            const progress = testContainer.querySelector('#testProgress');
            if (progress) {
                progress.textContent = logOutput;
                progress.scrollTop = progress.scrollHeight;
            }
        };
        
        try {
            const results = runAllTests();
            
            console.log = originalLog;
            
            const summary = `
                <div style="margin-top: 20px; padding: 15px; background: ${results.totalPassed === results.totalTests ? 'rgba(76, 175, 80, 0.2)' : 'rgba(244, 67, 54, 0.2)'}; border-radius: 8px; text-align: center;">
                    <h3 style="color: ${results.totalPassed === results.totalTests ? '#4caf50' : '#f44336'};">
                        ${results.totalPassed === results.totalTests ? '🎉 所有测试通过！' : '⚠️ 部分测试失败'}
                    </h3>
                    <p>通过率: ${results.totalPassed}/${results.totalTests} (${((results.totalPassed/results.totalTests)*100).toFixed(1)}%)</p>
                    <p>总耗时: ${results.totalDuration}ms</p>
                </div>
            `;
            
            testContainer.innerHTML = testOutput.replace('测试运行中...', '测试完成！') + logOutput + '</div>' + summary;
            testContainer.appendChild(closeBtn.cloneNode(true)).onclick = () => document.body.removeChild(testContainer);
            
            this.showNotification(
                `测试完成！通过: ${results.totalPassed}/${results.totalTests}`, 
                results.totalPassed === results.totalTests ? 'success' : 'warning'
            );
            
        } catch (error) {
            console.log = originalLog;
            this.showNotification('测试运行出错: ' + error.message, 'error');
        }
        
        if (wasRunning) {
            this.startSimulation();
        }
    }

    init() {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
        
        for (let i = 0; i < 10; i++) {
            this.ecosystem.addOrganism('producer');
        }
        for (let i = 0; i < 3; i++) {
            this.ecosystem.addOrganism('consumer');
        }
        for (let i = 0; i < 5; i++) {
            this.ecosystem.addOrganism('decomposer');
        }
        
        this.updateStats();
        this.draw();
        
        console.log('🌿 生态瓶种群博弈已初始化！');
        console.log('提示：点击画布可以随机添加生物');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const app = new GameApp();
    app.init();
});
