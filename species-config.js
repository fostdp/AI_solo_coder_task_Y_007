const SpeciesConfig = {
    producer: {
        name: '生产者',
        emoji: '🌱',
        color: '#4caf50',
        secondaryColor: '#81c784',
        
        initialEnergy: 50,
        maxEnergy: 150,
        maxAge: 500,
        speed: 0.3,
        size: 8,
        reproductionThreshold: 100,
        reproductionCost: 0.5,
        reproductionChance: 0.02,
        
        energyFlow: {
            baseProduction: 0.8,
            metabolismRate: 0.1,
            starvationPenalty: 0
        },
        
        behavior: {
            movementType: 'wander',
            wanderIntensity: 0.2
        },
        
        drawing: {
            type: 'radial',
            points: 6,
            pulseEffect: true
        }
    },
    
    consumer: {
        name: '消费者',
        emoji: '🐟',
        color: '#ff9800',
        secondaryColor: '#ffb74d',
        
        initialEnergy: 80,
        maxEnergy: 200,
        maxAge: 400,
        speed: 1.5,
        size: 12,
        reproductionThreshold: 150,
        reproductionCost: 0.5,
        reproductionChance: 0.02,
        
        energyFlow: {
            baseProduction: 0,
            metabolismRate: 0.3,
            starvationPenalty: 0.5
        },
        
        behavior: {
            movementType: 'hunt',
            huntRange: 150,
            huntIntensity: 0.3
        },
        
        drawing: {
            type: 'fish',
            tailSize: 0.8,
            hasEye: true
        }
    },
    
    decomposer: {
        name: '分解者',
        emoji: '🍄',
        color: '#9c27b0',
        secondaryColor: '#ba68c8',
        
        initialEnergy: 40,
        maxEnergy: 120,
        maxAge: 600,
        speed: 0.5,
        size: 6,
        reproductionThreshold: 90,
        reproductionCost: 0.5,
        reproductionChance: 0.02,
        
        energyFlow: {
            baseProduction: 0,
            metabolismRate: 0.15,
            starvationPenalty: 0
        },
        
        behavior: {
            movementType: 'scavenge',
            scavengeIntensity: 0.4
        },
        
        drawing: {
            type: 'cluster',
            clusterCount: 4,
            wobbleEffect: true
        }
    }
};

const InteractionRules = {
    predation: [
        {
            predator: 'consumer',
            prey: 'producer',
            minPreyEnergy: 20,
            energyTransfer: 0.7,
            maxEnergyGain: 30,
            effect: {
                text: '+',
                color: '#4caf50'
            }
        }
    ],
    
    decomposition: [
        {
            decomposer: 'decomposer',
            targetState: 'dead',
            energyGain: 25,
            targetEnergy: -100,
            effect: {
                text: '♻',
                color: '#9c27b0'
            }
        }
    ],
    
    avoidance: [],
    
    neutral: []
};

class RuleEngine {
    constructor(speciesConfig, interactionRules) {
        this.speciesConfig = speciesConfig;
        this.interactionRules = interactionRules;
    }
    
    getSpeciesConfig(speciesType) {
        return this.speciesConfig[speciesType];
    }
    
    getAllSpecies() {
        return Object.keys(this.speciesConfig);
    }
    
    checkInteraction(organismA, organismB, ecosystem) {
        const results = {
            interactionType: null,
            energyChangeA: 0,
            energyChangeB: 0,
            effect: null,
            ateFood: false
        };
        
        const dist = Math.hypot(organismB.x - organismA.x, organismB.y - organismA.y);
        const minDist = (organismA.size + organismB.size) / 2;
        
        if (dist >= minDist) return results;
        
        for (const rule of this.interactionRules.predation) {
            if (organismA.type === rule.predator && organismB.type === rule.prey) {
                if (organismB.energy > rule.minPreyEnergy) {
                    const energyTransfer = Math.min(rule.maxEnergyGain, organismB.energy);
                    results.energyChangeA = energyTransfer * rule.energyTransfer;
                    results.energyChangeB = -energyTransfer;
                    results.interactionType = 'predation';
                    results.effect = rule.effect;
                    results.ateFood = true;
                    return results;
                }
            }
        }
        
        for (const rule of this.interactionRules.decomposition) {
            if (organismA.type === rule.decomposer && organismB.energy <= 0) {
                if (organismA.lastEaten !== organismB) {
                    results.energyChangeA = rule.energyGain;
                    results.energyChangeB = rule.targetEnergy - organismB.energy;
                    results.interactionType = 'decomposition';
                    results.effect = rule.effect;
                    organismA.lastEaten = organismB;
                    return results;
                }
            }
        }
        
        return results;
    }
    
    calculateEnergyChange(organism, ateFood) {
        const config = this.speciesConfig[organism.type];
        let energyChange = 0;
        
        energyChange -= config.energyFlow.metabolismRate;
        
        energyChange += config.energyFlow.baseProduction;
        
        if (!ateFood && organism.type === 'consumer') {
            energyChange -= config.energyFlow.starvationPenalty;
        }
        
        if (organism.age > config.maxAge) {
            energyChange -= 5;
        }
        
        return energyChange;
    }
    
    calculateMovement(organism, ecosystem) {
        const config = this.speciesConfig[organism.type];
        const behavior = config.behavior;
        
        let targetAngle = organism.angle;
        let speedMultiplier = 1;
        
        switch (behavior.movementType) {
            case 'hunt':
                let nearestPrey = null;
                let nearestDist = Infinity;
                
                for (const prey of ecosystem.organisms) {
                    if (this.isPrey(organism.type, prey.type) && prey.energy > 20) {
                        const dist = Math.hypot(prey.x - organism.x, prey.y - organism.y);
                        if (dist < nearestDist && dist < behavior.huntRange) {
                            nearestDist = dist;
                            nearestPrey = prey;
                        }
                    }
                }
                
                if (nearestPrey) {
                    targetAngle = Math.atan2(nearestPrey.y - organism.y, nearestPrey.x - organism.x);
                    speedMultiplier = 1;
                } else {
                    targetAngle += (Math.random() - 0.5) * behavior.huntIntensity;
                }
                break;
                
            case 'wander':
                targetAngle += (Math.random() - 0.5) * behavior.wanderIntensity;
                speedMultiplier = 0.5;
                break;
                
            case 'scavenge':
                targetAngle += (Math.random() - 0.5) * behavior.scavengeIntensity;
                break;
                
            default:
                targetAngle += (Math.random() - 0.5) * 0.2;
        }
        
        return {
            angle: targetAngle,
            speed: config.speed * speedMultiplier
        };
    }
    
    isPrey(predatorType, preyType) {
        return this.interactionRules.predation.some(rule => 
            rule.predator === predatorType && rule.prey === preyType
        );
    }
    
    canReproduce(organism) {
        const config = this.speciesConfig[organism.type];
        return organism.energy >= config.reproductionThreshold && 
               organism.age < config.maxAge * 0.8;
    }
    
    addNewSpecies(speciesId, config) {
        this.speciesConfig[speciesId] = config;
        return true;
    }
    
    addPredationRule(rule) {
        this.interactionRules.predation.push(rule);
        return true;
    }
    
    addDecompositionRule(rule) {
        this.interactionRules.decomposition.push(rule);
        return true;
    }
}

const defaultRuleEngine = new RuleEngine(SpeciesConfig, InteractionRules);

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        SpeciesConfig,
        InteractionRules,
        RuleEngine,
        defaultRuleEngine
    };
}
