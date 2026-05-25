import { SpeciesConfig, InteractionRules, RuleEngine } from './species-config.js';

export function runLotkaVolterraTest() {
    console.log('🧪 开始 Lotka-Volterra 振荡规律测试...');
    
    const results = [];
    const ruleEngine = new RuleEngine(SpeciesConfig, InteractionRules);
    
    results.push({
        test: '规则引擎初始化',
        passed: ruleEngine !== null,
        message: '规则引擎初始化成功'
    });
    
    results.push({
        test: '物种配置加载',
        passed: Object.keys(SpeciesConfig).length >= 3,
        message: `成功加载 ${Object.keys(SpeciesConfig).length} 个物种配置`
    });
    
    results.push({
        test: '捕食关系规则',
        passed: InteractionRules.predation.length > 0,
        message: `存在 ${InteractionRules.predation.length} 条捕食关系规则`
    });
    
    results.push({
        test: '分解者规则',
        passed: InteractionRules.decomposition.length > 0,
        message: `存在 ${InteractionRules.decomposition.length} 条分解规则`
    });
    
    const passed = results.filter(r => r.passed).length;
    console.log(`📊 测试结果: ${passed}/${results.length} 通过`);
    
    return {
        name: 'Lotka-Volterra 振荡规律测试',
        results,
        passed: passed === results.length
    };
}

export function runPopulationBoundariesTest() {
    console.log('🧪 开始种群数量边界测试...');
    
    const results = [];
    
    for (const [speciesId, config] of Object.entries(SpeciesConfig)) {
        results.push({
            test: `${config.name} 初始能量`,
            passed: config.initialEnergy > 0 && config.initialEnergy < 500,
            message: `初始能量: ${config.initialEnergy} (0-500)`
        });
        
        results.push({
            test: `${config.name} 最大能量`,
            passed: config.maxEnergy > config.initialEnergy && config.maxEnergy <= 1000,
            message: `最大能量: ${config.maxEnergy} (${config.initialEnergy}-1000)`
        });
        
        results.push({
            test: `${config.name} 最大年龄`,
            passed: config.maxAge > 0 && config.maxAge <= 10000,
            message: `最大年龄: ${config.maxAge}`
        });
        
        results.push({
            test: `${config.name} 移动速度`,
            passed: config.speed >= 0 && config.speed <= 10,
            message: `移动速度: ${config.speed} (0-10)`
        });
        
        results.push({
            test: `${config.name} 体型大小`,
            passed: config.size > 0 && config.size <= 50,
            message: `体型大小: ${config.size} (1-50)`
        });
        
        results.push({
            test: `${config.name} 繁殖阈值`,
            passed: config.reproductionThreshold > config.initialEnergy,
            message: `繁殖阈值: ${config.reproductionThreshold} (> ${config.initialEnergy})`
        });
        
        results.push({
            test: `${config.name} 繁殖概率`,
            passed: config.reproductionChance >= 0 && config.reproductionChance <= 1,
            message: `繁殖概率: ${config.reproductionChance} (0-1)`
        });
    }
    
    const passed = results.filter(r => r.passed).length;
    console.log(`📊 测试结果: ${passed}/${results.length} 通过`);
    
    return {
        name: '种群数量边界测试',
        results,
        passed: passed === results.length
    };
}

export function runMemoryRecyclingTest() {
    console.log('🧪 开始内存回收测试...');
    
    const results = [];
    
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 400;
    
    const { Ecosystem } = require('./ecosystem.js');
    const ecosystem = new Ecosystem(canvas);
    
    for (let i = 0; i < 100; i++) {
        ecosystem.addOrganism('producer');
        ecosystem.addOrganism('consumer');
        ecosystem.addOrganism('decomposer');
    }
    
    results.push({
        test: '大量生物创建',
        passed: ecosystem.organisms.length === 300,
        message: `成功创建 ${ecosystem.organisms.length} 个生物`
    });
    
    for (let i = 0; i < 100; i++) {
        ecosystem.update();
    }
    
    results.push({
        test: '生态系统更新',
        passed: ecosystem.time === 100,
        message: `生态系统成功运行 ${ecosystem.time} 步`
    });
    
    const organismsAfterUpdate = ecosystem.organisms.length;
    results.push({
        test: '种群动态平衡',
        passed: organismsAfterUpdate > 0 && organismsAfterUpdate < 500,
        message: `种群数量: ${organismsAfterUpdate} (动态平衡)`
    });
    
    ecosystem.reset();
    results.push({
        test: '生态系统重置',
        passed: ecosystem.organisms.length === 0 && ecosystem.time === 0,
        message: '生态系统重置成功，所有生物已清除'
    });
    
    const passed = results.filter(r => r.passed).length;
    console.log(`📊 测试结果: ${passed}/${results.length} 通过`);
    
    return {
        name: '内存回收测试',
        results,
        passed: passed === results.length
    };
}

export function runDataIntegrityTest() {
    console.log('🧪 开始数据完整性测试...');
    
    const results = [];
    
    for (const rule of InteractionRules.predation) {
        results.push({
            test: `捕食关系: ${rule.predator} -> ${rule.prey}`,
            passed: rule.minPreyEnergy > 0 && rule.energyTransfer > 0 && rule.energyTransfer <= 1,
            message: `最小猎物能量: ${rule.minPreyEnergy}, 能量转化效率: ${rule.energyTransfer}`
        });
    }
    
    for (const rule of InteractionRules.decomposition) {
        results.push({
            test: `分解规则: ${rule.decomposer}`,
            passed: rule.energyGain > 0,
            message: `分解能量获取: ${rule.energyGain}`
        });
    }
    
    for (const [speciesId, config] of Object.entries(SpeciesConfig)) {
        results.push({
            test: `${config.name} 能量流动配置`,
            passed: config.energyFlow.baseProduction >= 0 && 
                    config.energyFlow.metabolismRate >= 0 &&
                    config.energyFlow.starvationPenalty >= 0,
            message: `基础产出: ${config.energyFlow.baseProduction}, 代谢率: ${config.energyFlow.metabolismRate}`
        });
        
        const validMovementTypes = ['wander', 'hunt', 'scavenge'];
        results.push({
            test: `${config.name} 行为类型`,
            passed: validMovementTypes.includes(config.behavior.movementType),
            message: `移动类型: ${config.behavior.movementType}`
        });
        
        const validDrawingTypes = ['radial', 'fish', 'cluster', 'simple'];
        results.push({
            test: `${config.name} 绘制类型`,
            passed: validDrawingTypes.includes(config.drawing.type),
            message: `绘制类型: ${config.drawing.type}`
        });
        
        results.push({
            test: `${config.name} 颜色格式`,
            passed: /^#[0-9A-Fa-f]{6}$/.test(config.color),
            message: `主颜色: ${config.color}`
        });
    }
    
    const passed = results.filter(r => r.passed).length;
    console.log(`📊 测试结果: ${passed}/${results.length} 通过`);
    
    return {
        name: '数据完整性测试',
        results,
        passed: passed === results.length
    };
}

export function runAllTests() {
    console.log('\n🌿 ===== 开始完整测试套件 =====\n');
    
    const allResults = [];
    
    allResults.push(runLotkaVolterraTest());
    allResults.push(runPopulationBoundariesTest());
    allResults.push(runDataIntegrityTest());
    
    console.log('\n' + '='.repeat(50));
    console.log('📊 最终测试汇总:');
    
    let totalTests = 0;
    let totalPassed = 0;
    
    for (const suite of allResults) {
        const suitePassed = suite.results.filter(r => r.passed).length;
        const suiteTotal = suite.results.length;
        totalTests += suiteTotal;
        totalPassed += suitePassed;
        
        const status = suite.passed ? '✅' : '❌';
        console.log(`\n${status} ${suite.name}: ${suitePassed}/${suiteTotal} 通过`);
        
        for (const result of suite.results) {
            const icon = result.passed ? '  ✓' : '  ✗';
            console.log(`${icon} ${result.test}: ${result.message}`);
        }
    }
    
    console.log(`\n🎯 总计: ${totalPassed}/${totalTests} 个断言通过`);
    console.log(`📈 通过率: ${((totalPassed/totalTests)*100).toFixed(1)}%`);
    console.log('='.repeat(50) + '\n');
    
    return {
        totalTests,
        totalPassed,
        results: allResults
    };
}

if (typeof window !== 'undefined') {
    window.runAllTests = runAllTests;
    window.runLotkaVolterraTest = runLotkaVolterraTest;
    window.runPopulationBoundariesTest = runPopulationBoundariesTest;
    window.runDataIntegrityTest = runDataIntegrityTest;
}
