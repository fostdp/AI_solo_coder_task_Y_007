const fs = require('fs');

const ecosystemCode = fs.readFileSync('./ecosystem.js', 'utf8');
eval(ecosystemCode);

const testsCode = fs.readFileSync('./tests.js', 'utf8');
eval(testsCode);

console.log('🌿 生态瓶种群博弈 - Node.js测试运行器');
console.log('='.repeat(60));

const results = runAllTests();

const reportPath = './test-report.json';
fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
console.log(`\n📄 测试报告已保存到: ${reportPath}`);

const htmlReport = generateHtmlReport(results);
const htmlPath = './test-report.html';
fs.writeFileSync(htmlPath, htmlReport);
console.log(`📊 可视化HTML报告已保存到: ${htmlPath}`);

process.exit(results.totalPassed === results.totalTests ? 0 : 1);

function generateHtmlReport(results) {
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>生态瓶种群博弈 - 测试报告</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            color: #eee;
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 1000px;
            margin: 0 auto;
        }
        header {
            text-align: center;
            margin-bottom: 30px;
        }
        h1 {
            color: #4ecdc4;
            text-shadow: 0 0 20px rgba(78, 205, 196, 0.5);
            margin-bottom: 10px;
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .summary-card {
            background: rgba(255, 255, 255, 0.1);
            border-radius: 15px;
            padding: 20px;
            text-align: center;
            backdrop-filter: blur(10px);
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .summary-card .value {
            font-size: 2.5rem;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .summary-card .label {
            color: #a0a0a0;
            font-size: 0.9rem;
        }
        .passed .value { color: #4caf50; }
        .failed .value { color: #f44336; }
        .tests {
            display: flex;
            flex-direction: column;
            gap: 15px;
        }
        .test-card {
            background: rgba(255, 255, 255, 0.08);
            border-radius: 12px;
            padding: 20px;
            border-left: 5px solid;
            transition: transform 0.2s;
        }
        .test-card:hover {
            transform: translateX(5px);
        }
        .test-card.passed { border-left-color: #4caf50; }
        .test-card.failed { border-left-color: #f44336; }
        .test-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
        }
        .test-name {
            font-size: 1.2rem;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .test-meta {
            color: #888;
            font-size: 0.9rem;
        }
        .assertions {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .assertion {
            padding: 10px;
            border-radius: 6px;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .assertion.passed {
            background: rgba(76, 175, 80, 0.2);
        }
        .assertion.failed {
            background: rgba(244, 67, 54, 0.2);
        }
        .status-icon {
            font-size: 1.2rem;
        }
        .logs {
            margin-top: 15px;
            padding-top: 15px;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
        }
        .log-item {
            color: #888;
            font-size: 0.85rem;
            padding: 5px 0;
            font-family: monospace;
        }
        .overall-result {
            text-align: center;
            padding: 30px;
            margin-top: 30px;
            border-radius: 15px;
            font-size: 1.5rem;
            font-weight: bold;
        }
        .overall-result.all-passed {
            background: linear-gradient(135deg, rgba(76, 175, 80, 0.3), rgba(76, 175, 80, 0.1));
            border: 2px solid #4caf50;
        }
        .overall-result.has-failures {
            background: linear-gradient(135deg, rgba(244, 67, 54, 0.3), rgba(244, 67, 54, 0.1));
            border: 2px solid #f44336;
        }
        .percentage {
            font-size: 3rem;
            margin-bottom: 10px;
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>🌿 生态瓶种群博弈 - 测试报告</h1>
            <p>生成时间: ${new Date().toLocaleString()}</p>
        </header>

        <div class="summary">
            <div class="summary-card">
                <div class="value">${results.totalTests}</div>
                <div class="label">总测试场景</div>
            </div>
            <div class="summary-card passed">
                <div class="value">${results.totalPassed}</div>
                <div class="label">通过测试</div>
            </div>
            <div class="summary-card failed">
                <div class="value">${results.totalTests - results.totalPassed}</div>
                <div class="label">失败测试</div>
            </div>
            <div class="summary-card">
                <div class="value">${results.totalPassedAssertions}/${results.totalAssertions}</div>
                <div class="label">断言通过率</div>
            </div>
            <div class="summary-card">
                <div class="value">${results.totalDuration}ms</div>
                <div class="label">总测试耗时</div>
            </div>
        </div>

        <div class="tests">
            ${results.reports.map(report => {
                const test = report.results[0];
                const passed = test.passed;
                return `
                <div class="test-card ${passed ? 'passed' : 'failed'}">
                    <div class="test-header">
                        <div class="test-name">
                            <span class="status-icon">${passed ? '✅' : '❌'}</span>
                            ${test.name}
                        </div>
                        <div class="test-meta">
                            耗时: ${test.duration}ms | 
                            断言: ${test.assertions.filter(a => a.passed).length}/${test.assertions.length}
                        </div>
                    </div>
                    <p style="color: #a0a0a0; margin-bottom: 15px;">${test.description}</p>
                    <div class="assertions">
                        ${test.assertions.map(assertion => `
                            <div class="assertion ${assertion.passed ? 'passed' : 'failed'}">
                                <span class="status-icon">${assertion.passed ? '✓' : '✗'}</span>
                                <span>${assertion.message}</span>
                            </div>
                        `).join('')}
                    </div>
                    ${test.logs.length > 0 ? `
                    <div class="logs">
                        <strong style="color: #81d4fa;">📝 测试日志:</strong>
                        ${test.logs.map(log => `<div class="log-item">${log.message}</div>`).join('')}
                    </div>
                    ` : ''}
                </div>
                `;
            }).join('')}
        </div>

        <div class="overall-result ${results.totalPassed === results.totalTests ? 'all-passed' : 'has-failures'}">
            <div class="percentage">${((results.totalPassed/results.totalTests)*100).toFixed(1)}%</div>
            <div>${results.totalPassed === results.totalTests ? '🎉 恭喜！所有测试全部通过！' : '⚠️ 部分测试未通过，请检查详情'}</div>
        </div>
    </div>
</body>
</html>`;
}
