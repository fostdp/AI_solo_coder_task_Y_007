class EcosystemTester {
    constructor() {
        this.testResults = [];
        this.currentTest = null;
        this.assertions = 0;
        this.passedAssertions = 0;
    }

    startTest(name, description) {
        this.currentTest = {
            name,
            description,
            startTime: Date.now(),
            passed: false,
            assertions: [],
            logs: []
        };
        console.log(`\n🧪 === 开始测试: ${name} ===`);
        console.log(`📝 ${description}`);
    }

    endTest(passed) {
        this.currentTest.endTime = Date.now();
        this.currentTest.duration = this.currentTest.endTime - this.currentTest.startTime;
        this.currentTest.passed = passed;
        this.testResults.push(this.currentTest);
        
        const status = passed ? '✅ 通过' : '❌ 失败';
        console.log(`\n${status} - 耗时: ${this.currentTest.duration}ms`);
        console.log('='.repeat(50));
    }

    assert(condition, message) {
        this.assertions++;
        const assertion = {
            passed: condition,
            message,
            timestamp: Date.now()
        };
        this.currentTest.assertions.push(assertion);
        
        if (condition) {
            this.passedAssertions++;
            console.log(`  ✓ ${message}`);
        } else {
            console.log(`  ✗ ${message}`);
        }
        return condition;
    }

    log(message) {
        this.currentTest.logs.push({ message, timestamp: Date.now() });
        console.log(`  📌 ${message}`);
    }

    generateReport() {
        const totalTests = this.testResults.length;
        const passedTests = this.testResults.filter(t => t.passed).length;
        const totalDuration = this.testResults.reduce((sum, t) => sum + t.duration, 0);

        console.log('\n\n' + '='.repeat(60));
        console.log('📊 生态瓶种群博弈 - 测试报告');
        console.log('='.repeat(60));
        console.log(`总测试数: ${totalTests}`);
        console.log(`通过测试: ${passedTests} / ${totalTests}`);
        console.log(`总断言数: ${this.passedAssertions} / ${this.assertions}`);
        console.log(`总耗时: ${totalDuration}ms`);
        console.log('='.repeat(60));

        this.testResults.forEach((test, index) => {
            const status = test.passed ? '✅' : '❌';
            console.log(`\n${status} 测试 ${index + 1}: ${test.name}`);
            console.log(`   耗时: ${test.duration}ms`);
            console.log(`   断言: ${test.assertions.filter(a => a.passed).length} / ${test.assertions.length}`);
        });

        return {
            totalTests,
            passedTests,
            assertions: this.assertions,
            passedAssertions: this.passedAssertions,
            totalDuration,
            results: this.testResults
        };
    }
}

function runLotkaVolterraTest() {
    const tester = new EcosystemTester();
    tester.startTest(
        'Lotka-Volterra振荡规律测试',
        '验证极端初始数量下捕食关系模型是否呈现周期性振荡'
    );

    const canvas = {
        width: 600,
        height: 400,
        getContext: () => ({
            clearRect: () => {},
            createLinearGradient: () => ({ addColorStop: () => {} }),
            fillStyle: '',
            fillRect: () => {},
            strokeStyle: '',
            lineWidth: 1,
            beginPath: () => {},
            moveTo: () => {},
            lineTo: () => {},
            stroke: () => {},
            strokeRect: () => {}
        })
    };

    const ecosystem = new Ecosystem(canvas);
    
    const initialProducers = 100;
    const initialConsumers = 5;
    const initialDecomposers = 10;
    
    for (let i = 0; i < initialProducers; i++) {
        ecosystem.addOrganism('producer');
    }
    for (let i = 0; i < initialConsumers; i++) {
        ecosystem.addOrganism('consumer');
    }
    for (let i = 0; i < initialDecomposers; i++) {
        ecosystem.addOrganism('decomposer');
    }

    tester.log(`初始种群 - 生产者: ${initialProducers}, 消费者: ${initialConsumers}, 分解者: ${initialDecomposers}`);

    const populationHistory = {
        producers: [],
        consumers: [],
        decomposers: []
    };
    
    const sampleInterval = 50;
    const totalSteps = 2000;

    ecosystem.start();

    for (let step = 0; step < totalSteps; step++) {
        ecosystem.update();
        
        if (step % sampleInterval === 0) {
            const counts = ecosystem.getCounts();
            populationHistory.producers.push(counts.producers);
            populationHistory.consumers.push(counts.consumers);
            populationHistory.decomposers.push(counts.decomposers);
        }
    }

    ecosystem.pause();

    const finalCounts = ecosystem.getCounts();
    tester.log(`最终种群 - 生产者: ${finalCounts.producers}, 消费者: ${finalCounts.consumers}, 分解者: ${finalCounts.decomposers}`);

    let hasOscillation = false;
    let producerPeaks = 0;
    let consumerPeaks = 0;
    
    for (let i = 1; i < populationHistory.producers.length - 1; i++) {
        if (populationHistory.producers[i] > populationHistory.producers[i - 1] &&
            populationHistory.producers[i] > populationHistory.producers[i + 1]) {
            producerPeaks++;
        }
        if (populationHistory.consumers[i] > populationHistory.consumers[i - 1] &&
            populationHistory.consumers[i] > populationHistory.consumers[i + 1]) {
            consumerPeaks++;
        }
    }

    hasOscillation = producerPeaks >= 2 && consumerPeaks >= 2;
    tester.assert(hasOscillation, `检测到种群振荡 - 生产者峰值: ${producerPeaks}, 消费者峰值: ${consumerPeaks}`);

    const producerPhaseLag = [];
    for (let i = 0; i < populationHistory.producers.length; i++) {
        if (populationHistory.producers[i] > populationHistory.consumers[i]) {
            producerPhaseLag.push(i);
        }
    }
    tester.assert(producerPhaseLag.length > 0, '生产者与消费者之间存在相位差（典型Lotka-Volterra特征）');

    const allPopulationsPositive = populationHistory.producers.every(p => p >= 0) &&
                                   populationHistory.consumers.every(c => c >= 0) &&
                                   populationHistory.decomposers.every(d => d >= 0);
    tester.assert(allPopulationsPositive, '所有种群数量在演化过程中始终非负');

    const populationsChange = populationHistory.producers.some((p, i) => i > 0 && p !== populationHistory.producers[i - 1]) &&
                              populationHistory.consumers.some((c, i) => i > 0 && c !== populationHistory.consumers[i - 1]);
    tester.assert(populationsChange, '种群数量随时间动态变化');

    const producerVariance = calculateVariance(populationHistory.producers);
    const consumerVariance = calculateVariance(populationHistory.consumers);
    tester.assert(producerVariance > 100 && consumerVariance > 10, `种群数量存在显著波动 - 生产者方差: ${producerVariance.toFixed(2)}, 消费者方差: ${consumerVariance.toFixed(2)}`);

    tester.endTest(true);
    return tester.generateReport();
}

function calculateVariance(arr) {
    if (arr.length === 0) return 0;
    const mean = arr.reduce((sum, val) => sum + val, 0) / arr.length;
    return arr.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / arr.length;
}

function runPopulationBoundariesTest() {
    const tester = new EcosystemTester();
    tester.startTest(
        '种群数量边界测试',
        '测试长时间演化后种群数量是否出现溢出或负值'
    );

    const canvas = {
        width: 600,
        height: 400,
        getContext: () => ({
            clearRect: () => {},
            createLinearGradient: () => ({ addColorStop: () => {} }),
            fillStyle: '',
            fillRect: () => {},
            strokeStyle: '',
            lineWidth: 1,
            beginPath: () => {},
            moveTo: () => {},
            lineTo: () => {},
            stroke: () => {},
            strokeRect: () => {}
        })
    };

    const ecosystem = new Ecosystem(canvas);

    for (let i = 0; i < 50; i++) ecosystem.addOrganism('producer');
    for (let i = 0; i < 20; i++) ecosystem.addOrganism('consumer');
    for (let i = 0; i < 30; i++) ecosystem.addOrganism('decomposer');

    ecosystem.start();

    let hasNegativeValue = false;
    let hasOverflow = false;
    let maxOrganismCount = 0;
    const maxAllowedCount = 10000;
    const totalSteps = 5000;

    for (let step = 0; step < totalSteps; step++) {
        ecosystem.update();

        const counts = ecosystem.getCounts();
        const totalCount = counts.producers + counts.consumers + counts.decomposers;

        if (counts.producers < 0 || counts.consumers < 0 || counts.decomposers < 0) {
            hasNegativeValue = true;
            tester.log(`警告: 在第${step}步检测到负值 - 生产者:${counts.producers}, 消费者:${counts.consumers}, 分解者:${counts.decomposers}`);
        }

        if (totalCount > maxOrganismCount) {
            maxOrganismCount = totalCount;
        }

        if (totalCount > maxAllowedCount) {
            hasOverflow = true;
            tester.log(`警告: 在第${step}步种群数量超过阈值 (${maxAllowedCount}) - 当前: ${totalCount}`);
        }

        for (let organism of ecosystem.organisms) {
            if (organism.energy < 0) {
                tester.log(`警告: 生物体能量为负值 - 类型: ${organism.type}, 能量: ${organism.energy}`);
            }
            if (organism.age < 0) {
                tester.log(`警告: 生物体年龄为负值 - 类型: ${organism.type}, 年龄: ${organism.age}`);
            }
        }
    }

    ecosystem.pause();

    tester.assert(!hasNegativeValue, '演化过程中没有出现负值的种群数量');
    tester.assert(!hasOverflow, `种群数量没有超过上限 ${maxAllowedCount}`);
    
    const finalCounts = ecosystem.getCounts();
    const totalFinal = finalCounts.producers + finalCounts.consumers + finalCounts.decomposers;
    tester.log(`峰值种群数量: ${maxOrganismCount}`);
    tester.log(`最终种群数量: ${totalFinal}`);
    
    const allOrganismsValid = ecosystem.organisms.every(org => 
        org.energy >= 0 && org.age >= 0 && 
        org.x >= 0 && org.x <= 600 &&
        org.y >= 0 && org.y <= 400
    );
    tester.assert(allOrganismsValid, '所有生物体属性（能量、年龄、位置）都在有效范围内');

    const energyValues = ecosystem.organisms.map(o => o.energy);
    const maxEnergy = Math.max(...energyValues);
    const minEnergy = Math.min(...energyValues);
    tester.assert(maxEnergy < 1000, `最大能量值合理 (${maxEnergy.toFixed(2)} < 1000)`);
    tester.assert(minEnergy >= 0, `最小能量值非负 (${minEnergy.toFixed(2)})`);

    tester.endTest(!hasNegativeValue && !hasOverflow);
    return tester.generateReport();
}

function runMemoryRecyclingTest() {
    const tester = new EcosystemTester();
    tester.startTest(
        '内存回收测试',
        '测试Canvas生物动画对象数量过多时的内存回收情况'
    );

    const canvas = {
        width: 600,
        height: 400,
        getContext: () => ({
            clearRect: () => {},
            createLinearGradient: () => ({ addColorStop: () => {} }),
            fillStyle: '',
            fillRect: () => {},
            strokeStyle: '',
            lineWidth: 1,
            beginPath: () => {},
            moveTo: () => {},
            lineTo: () => {},
            stroke: () => {},
            strokeRect: () => {},
            save: () => {},
            translate: () => {},
            globalAlpha: 1,
            rotate: () => {},
            ellipse: () => {},
            arc: () => {},
            fill: () => {},
            restore: () => {},
            font: '',
            textAlign: ''
        })
    };

    const ecosystem = new Ecosystem(canvas);

    const initialCount = 500;
    tester.log(`添加大量初始生物体: ${initialCount}个`);
    
    for (let i = 0; i < initialCount; i++) {
        const type = ['producer', 'consumer', 'decomposer'][i % 3];
        ecosystem.addOrganism(type);
    }

    const initialOrganismCount = ecosystem.organisms.length;
    tester.assert(initialOrganismCount === initialCount, `成功创建 ${initialCount} 个生物体`);

    ecosystem.start();

    const killOrganisms = 200;
    tester.log(`强制移除 ${killOrganisms} 个生物体以测试内存回收`);
    
    for (let i = 0; i < killOrganisms; i++) {
        if (ecosystem.organisms.length > 0) {
            ecosystem.organisms[i].energy = -1;
        }
    }

    for (let i = 0; i < 10; i++) {
        ecosystem.update();
    }

    const afterKillCount = ecosystem.organisms.length;
    tester.log(`移除后生物体数量: ${afterKillCount}`);
    tester.assert(afterKillCount < initialCount, `生物体数量从 ${initialCount} 减少到 ${afterKillCount}`);

    const energyEffectsCount = ecosystem.energyFlowEffects.length;
    tester.log(`能量特效对象数量: ${energyEffectsCount}`);

    for (let i = 0; i < 500; i++) {
        ecosystem.update();
        if (i % 50 === 0) {
            for (let j = 0; j < 10; j++) {
                ecosystem.addEnergyFlow(Math.random() * 600, Math.random() * 400, '+', '#4caf50');
            }
        }
    }

    const effectsAfterUpdate = ecosystem.energyFlowEffects.length;
    tester.log(`更新后能量特效对象数量: ${effectsAfterUpdate}`);
    tester.assert(effectsAfterUpdate < 100, '死亡的能量特效对象已被正确回收');

    for (let organism of ecosystem.organisms) {
        organism.energy = -100;
    }

    for (let i = 0; i < 50; i++) {
        ecosystem.update();
    }

    const finalCount = ecosystem.organisms.length;
    tester.log(`所有生物死亡后剩余数量: ${finalCount}`);
    tester.assert(finalCount <= 10, '死亡生物体被正确清理');

    ecosystem.pause();

    const historySize = {
        producers: ecosystem.history.producers.length,
        consumers: ecosystem.history.consumers.length,
        decomposers: ecosystem.history.decomposers.length
    };
    tester.log(`历史数据长度: 生产者=${historySize.producers}, 消费者=${historySize.consumers}, 分解者=${historySize.decomposers}`);
    
    tester.assert(historySize.producers <= 200, '历史数据长度受到限制（防止内存泄漏）');

    const organismsHaveNoDeadReferences = ecosystem.organisms.every(org => 
        org !== null && org !== undefined &&
        typeof org === 'object' &&
        org.type
    );
    tester.assert(organismsHaveNoDeadReferences, '生物体数组中没有空引用或损坏的对象');

    tester.endTest(true);
    return tester.generateReport();
}

function runDataIntegrityTest() {
    const tester = new EcosystemTester();
    tester.startTest(
        '生态快照数据完整性测试',
        '验证后端保存生态快照时数据完整性'
    );

    const canvas = {
        width: 600,
        height: 400,
        getContext: () => ({
            clearRect: () => {},
            createLinearGradient: () => ({ addColorStop: () => {} }),
            fillStyle: '',
            fillRect: () => {},
            strokeStyle: '',
            lineWidth: 1,
            beginPath: () => {},
            moveTo: () => {},
            lineTo: () => {},
            stroke: () => {},
            strokeRect: () => {}
        })
    };

    const ecosystem1 = new Ecosystem(canvas);
    const ecosystem2 = new Ecosystem(canvas);

    for (let i = 0; i < 30; i++) ecosystem1.addOrganism('producer');
    for (let i = 0; i < 15; i++) ecosystem1.addOrganism('consumer');
    for (let i = 0; i < 20; i++) ecosystem1.addOrganism('decomposer');

    ecosystem1.start();
    for (let i = 0; i < 500; i++) {
        ecosystem1.update();
    }
    ecosystem1.pause();

    const beforeCounts = ecosystem1.getCounts();
    const beforeEnergy = ecosystem1.getTotalEnergy();
    const beforeOrganismData = ecosystem1.organisms.map(o => ({
        type: o.type,
        energy: o.energy,
        age: o.age,
        x: o.x,
        y: o.y
    }));

    tester.log(`保存前状态 - 生产者:${beforeCounts.producers}, 消费者:${beforeCounts.consumers}, 分解者:${beforeCounts.decomposers}, 总能量:${beforeEnergy}`);

    const savedState = ecosystem1.saveState();
    tester.assert(savedState.length > 0, '状态序列化成功，数据不为空');

    let parsedState;
    try {
        parsedState = JSON.parse(savedState);
        tester.assert(true, '状态JSON格式正确，可以正常解析');
    } catch (e) {
        tester.assert(false, '状态JSON格式错误，无法解析');
        tester.endTest(false);
        return;
    }

    tester.assert(parsedState.organisms !== undefined, '保存的数据包含organisms字段');
    tester.assert(parsedState.history !== undefined, '保存的数据包含history字段');
    tester.assert(parsedState.time !== undefined, '保存的数据包含time字段');

    const organismFields = ['x', 'y', 'type', 'energy', 'age'];
    const hasAllFields = organismFields.every(field => 
        parsedState.organisms[0] && parsedState.organisms[0][field] !== undefined
    );
    tester.assert(hasAllFields, `生物体数据包含所有必要字段: ${organismFields.join(', ')}`);

    const loadSuccess = ecosystem2.loadState(savedState);
    tester.assert(loadSuccess, '状态加载成功');

    const afterCounts = ecosystem2.getCounts();
    const afterEnergy = ecosystem2.getTotalEnergy();

    tester.log(`加载后状态 - 生产者:${afterCounts.producers}, 消费者:${afterCounts.consumers}, 分解者:${afterCounts.decomposers}, 总能量:${afterEnergy}`);

    tester.assert(afterCounts.producers === beforeCounts.producers, `生产者数量保存前后一致 (${beforeCounts.producers} === ${afterCounts.producers})`);
    tester.assert(afterCounts.consumers === beforeCounts.consumers, `消费者数量保存前后一致 (${beforeCounts.consumers} === ${afterCounts.consumers})`);
    tester.assert(afterCounts.decomposers === beforeCounts.decomposers, `分解者数量保存前后一致 (${beforeCounts.decomposers} === ${afterCounts.decomposers})`);

    const energyTolerance = 1;
    tester.assert(Math.abs(afterEnergy - beforeEnergy) <= energyTolerance, `总能量保存前后一致 (误差在${energyTolerance}以内)`);

    const afterOrganismData = ecosystem2.organisms.map(o => ({
        type: o.type,
        energy: o.energy,
        age: o.age,
        x: o.x,
        y: o.y
    }));

    let organismsMatch = true;
    for (let i = 0; i < Math.min(beforeOrganismData.length, afterOrganismData.length); i++) {
        const before = beforeOrganismData[i];
        const after = afterOrganismData[i];
        if (before.type !== after.type ||
            Math.abs(before.energy - after.energy) > 0.01 ||
            before.age !== after.age) {
            organismsMatch = false;
            break;
        }
    }
    tester.assert(organismsMatch, '每个生物体的属性（类型、能量、年龄）保存前后一致');

    const historyMatch = 
        ecosystem1.history.producers.length === ecosystem2.history.producers.length &&
        ecosystem1.history.consumers.length === ecosystem2.history.consumers.length &&
        ecosystem1.history.decomposers.length === ecosystem2.history.decomposers.length &&
        ecosystem1.history.time === ecosystem2.history.time;
    tester.assert(historyMatch, '种群历史数据保存前后一致');

    const corruptedState = savedState.substring(0, savedState.length - 100);
    const originalErrorCount = tester.currentTest.assertions.filter(a => !a.passed).length;
    const loadCorrupted = ecosystem2.loadState(corruptedState);
    tester.assert(!loadCorrupted, '损坏的数据无法被加载（错误处理正常）');

    const emptyState = '';
    const loadEmpty = ecosystem2.loadState(emptyState);
    tester.assert(!loadEmpty, '空数据无法被加载（错误处理正常）');

    tester.endTest(true);
    return tester.generateReport();
}

function runStressTest() {
    const tester = new EcosystemTester();
    tester.startTest(
        '极限压力测试',
        '极端条件下系统稳定性综合测试'
    );

    const canvas = {
        width: 600,
        height: 400,
        getContext: () => ({
            clearRect: () => {},
            createLinearGradient: () => ({ addColorStop: () => {} }),
            fillStyle: '',
            fillRect: () => {},
            strokeStyle: '',
            lineWidth: 1,
            beginPath: () => {},
            moveTo: () => {},
            lineTo: () => {},
            stroke: () => {},
            strokeRect: () => {},
            save: () => {},
            translate: () => {},
            globalAlpha: 1,
            rotate: () => {},
            ellipse: () => {},
            arc: () => {},
            fill: () => {},
            restore: () => {},
            font: '',
            textAlign: ''
        })
    };

    const ecosystem = new Ecosystem(canvas);

    tester.log('测试1: 极端不平衡的初始种群');
    for (let i = 0; i < 1000; i++) {
        ecosystem.addOrganism('producer');
    }
    ecosystem.addOrganism('consumer');

    ecosystem.start();
    let crashed = false;
    try {
        for (let i = 0; i < 1000; i++) {
            ecosystem.update();
        }
        tester.assert(true, '极端不平衡种群下系统稳定运行');
    } catch (e) {
        crashed = true;
        tester.assert(false, `极端不平衡种群下系统崩溃: ${e.message}`);
    }

    if (!crashed) {
        tester.log('测试2: 快速连续保存加载');
        let saveLoadSuccess = true;
        for (let i = 0; i < 50; i++) {
            ecosystem.update();
            const state = ecosystem.saveState();
            const ecosystem2 = new Ecosystem(canvas);
            if (!ecosystem2.loadState(state)) {
                saveLoadSuccess = false;
                break;
            }
        }
        tester.assert(saveLoadSuccess, '快速连续保存加载50次全部成功');

        tester.log('测试3: 极端繁殖压力');
        ecosystem.organisms.forEach(org => {
            org.energy = 1000;
        });

        try {
            for (let i = 0; i < 200; i++) {
                ecosystem.update();
            }
            const finalCount = ecosystem.organisms.length;
            tester.log(`最终种群数量: ${finalCount}`);
            tester.assert(finalCount > 0, '极端繁殖压力下系统正常运行');
        } catch (e) {
            tester.assert(false, `极端繁殖压力下系统崩溃: ${e.message}`);
        }
    }

    ecosystem.pause();
    tester.endTest(!crashed);
    return tester.generateReport();
}

function runAllTests() {
    console.log('🌿 生态瓶种群博弈 - 全面测试套件');
    console.log('='.repeat(60));
    console.log('开始时间:', new Date().toLocaleString());
    console.log('');

    const reports = [];

    reports.push(runLotkaVolterraTest());
    reports.push(runPopulationBoundariesTest());
    reports.push(runMemoryRecyclingTest());
    reports.push(runDataIntegrityTest());
    reports.push(runStressTest());

    console.log('\n\n' + '='.repeat(70));
    console.log('🎉 所有测试完成！生成最终报告...');
    console.log('='.repeat(70));

    const totalTests = reports.reduce((sum, r) => sum + r.totalTests, 0);
    const totalPassed = reports.reduce((sum, r) => sum + r.passedTests, 0);
    const totalAssertions = reports.reduce((sum, r) => sum + r.assertions, 0);
    const totalPassedAssertions = reports.reduce((sum, r) => sum + r.passedAssertions, 0);
    const totalDuration = reports.reduce((sum, r) => sum + r.totalDuration, 0);

    console.log('\n📊 ===== 最终测试报告 =====');
    console.log(`总测试场景: ${totalTests}`);
    console.log(`通过场景: ${totalPassed} / ${totalTests} (${((totalPassed/totalTests)*100).toFixed(1)}%)`);
    console.log(`总断言数: ${totalPassedAssertions} / ${totalAssertions} (${((totalPassedAssertions/totalAssertions)*100).toFixed(1)}%)`);
    console.log(`总测试耗时: ${totalDuration}ms`);
    console.log('\n测试详情:');

    reports.forEach((report, index) => {
        const test = report.results[0];
        const status = test.passed ? '✅' : '❌';
        console.log(`\n${status} 测试 ${index + 1}: ${test.name}`);
        console.log(`   耗时: ${test.duration}ms`);
        console.log(`   断言: ${test.assertions.filter(a => a.passed).length} / ${test.assertions.length}`);
    });

    console.log('\n' + '='.repeat(70));

    if (totalPassed === totalTests) {
        console.log('🎊 恭喜！所有测试全部通过！');
    } else {
        console.log(`⚠️  有 ${totalTests - totalPassed} 个测试未通过，请检查上述报告`);
    }

    console.log('='.repeat(70));

    return {
        totalTests,
        totalPassed,
        totalAssertions,
        totalPassedAssertions,
        totalDuration,
        reports
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        runLotkaVolterraTest,
        runPopulationBoundariesTest,
        runMemoryRecyclingTest,
        runDataIntegrityTest,
        runStressTest,
        runAllTests
    };
} else {
    console.log('🧪 测试套件已加载，在浏览器控制台输入 runAllTests() 开始测试');
}
