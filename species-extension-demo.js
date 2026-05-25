console.log('🌿 物种扩展演示已加载 - 这是如何添加新物种和新捕食关系的示例');

const NewSpeciesExamples = {
    topPredator: {
        name: '顶级捕食者',
        emoji: '🦈',
        color: '#e53935',
        secondaryColor: '#ff6659',
        
        initialEnergy: 150,
        maxEnergy: 300,
        maxAge: 600,
        speed: 2.0,
        size: 16,
        reproductionThreshold: 250,
        reproductionCost: 0.4,
        reproductionChance: 0.01,
        
        energyFlow: {
            baseProduction: 0,
            metabolismRate: 0.5,
            starvationPenalty: 1.0
        },
        
        behavior: {
            movementType: 'hunt',
            huntRange: 200,
            huntIntensity: 0.4
        },
        
        drawing: {
            type: 'fish',
            tailSize: 1.0,
            hasEye: true
        }
    },
    
    omnivore: {
        name: '杂食动物',
        emoji: '🐢',
        color: '#795548',
        secondaryColor: '#a1887f',
        
        initialEnergy: 100,
        maxEnergy: 250,
        maxAge: 500,
        speed: 0.8,
        size: 14,
        reproductionThreshold: 180,
        reproductionCost: 0.45,
        reproductionChance: 0.015,
        
        energyFlow: {
            baseProduction: 0,
            metabolismRate: 0.25,
            starvationPenalty: 0.3
        },
        
        behavior: {
            movementType: 'hunt',
            huntRange: 120,
            huntIntensity: 0.25
        },
        
        drawing: {
            type: 'radial',
            points: 8,
            pulseEffect: true
        }
    }
};

const NewPredationRules = [
    {
        predator: 'topPredator',
        prey: 'consumer',
        minPreyEnergy: 30,
        energyTransfer: 0.6,
        maxEnergyGain: 50,
        effect: {
            text: '++',
            color: '#e53935'
        }
    },
    {
        predator: 'omnivore',
        prey: 'producer',
        minPreyEnergy: 15,
        energyTransfer: 0.5,
        maxEnergyGain: 20,
        effect: {
            text: '+',
            color: '#795548'
        }
    },
    {
        predator: 'omnivore',
        prey: 'decomposer',
        minPreyEnergy: 10,
        energyTransfer: 0.4,
        maxEnergyGain: 15,
        effect: {
            text: '+',
            color: '#795548'
        }
    }
];

function installNewSpecies() {
    console.log('🦈 安装新物种...');
    
    defaultRuleEngine.addNewSpecies('topPredator', NewSpeciesExamples.topPredator);
    defaultRuleEngine.addNewSpecies('omnivore', NewSpeciesExamples.omnivore);
    
    console.log('✅ 新物种已安装: topPredator (顶级捕食者), omnivore (杂食动物)');
}

function installNewPredationRules() {
    console.log('⚡ 安装新捕食关系...');
    
    NewPredationRules.forEach(rule => {
        defaultRuleEngine.addPredationRule(rule);
    });
    
    console.log('✅ 新捕食关系已安装');
}

function addTopPredator(ecosystem) {
    return ecosystem.addOrganism('topPredator');
}

function addOmnivore(ecosystem) {
    return ecosystem.addOrganism('omnivore');
}

function createCustomSpecies(id, customConfig) {
    const baseConfig = {
        name: '自定义物种',
        emoji: '❓',
        color: '#607d8b',
        secondaryColor: '#90a4ae',
        
        initialEnergy: 80,
        maxEnergy: 200,
        maxAge: 450,
        speed: 1.0,
        size: 10,
        reproductionThreshold: 150,
        reproductionCost: 0.5,
        reproductionChance: 0.015,
        
        energyFlow: {
            baseProduction: 0,
            metabolismRate: 0.2,
            starvationPenalty: 0.3
        },
        
        behavior: {
            movementType: 'wander',
            wanderIntensity: 0.2
        },
        
        drawing: {
            type: 'simple'
        }
    };
    
    const mergedConfig = { ...baseConfig, ...customConfig };
    defaultRuleEngine.addNewSpecies(id, mergedConfig);
    console.log(`✅ 自定义物种 '${id}' 已创建`);
    return mergedConfig;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        NewSpeciesExamples,
        NewPredationRules,
        installNewSpecies,
        installNewPredationRules,
        addTopPredator,
        addOmnivore,
        createCustomSpecies
    };
}

console.log('💡 使用方法:');
console.log('  1. installNewSpecies() - 安装示例新物种');
console.log('  2. installNewPredationRules() - 安装新捕食关系');
console.log('  3. addTopPredator(ecosystem) - 添加顶级捕食者');
console.log('  4. addOmnivore(ecosystem) - 添加杂食动物');
console.log('  5. createCustomSpecies(id, config) - 创建完全自定义的物种');
