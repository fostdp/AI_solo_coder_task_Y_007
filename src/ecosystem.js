import { defaultRuleEngine } from './species-config.js';

export class Organism {
    constructor(x, y, type, ruleEngine = defaultRuleEngine) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.ruleEngine = ruleEngine;
        this.config = ruleEngine.getSpeciesConfig(type);
        
        this.energy = this.config.initialEnergy;
        this.maxEnergy = this.config.maxEnergy;
        this.age = 0;
        this.maxAge = this.config.maxAge;
        this.speed = this.config.speed;
        this.size = this.config.size;
        this.angle = Math.random() * Math.PI * 2;
        this.reproductionThreshold = this.config.reproductionThreshold;
        this.color = this.config.color;
        this.secondaryColor = this.config.secondaryColor;
        this.lastEaten = null;
    }

    update(ecosystem) {
        this.age++;
        
        if (this.age > this.maxAge) {
            this.energy -= 5;
            return;
        }

        this.move(ecosystem);
        const ateFood = this.interact(ecosystem);
        this.metabolize(ateFood);
    }

    move(ecosystem) {
        const movement = this.ruleEngine.calculateMovement(this, ecosystem);
        this.angle = movement.angle;
        
        this.x += Math.cos(this.angle) * movement.speed;
        this.y += Math.sin(this.angle) * movement.speed;

        const margin = this.size;
        this.x = Math.max(margin, Math.min(ecosystem.width - margin, this.x));
        this.y = Math.max(margin, Math.min(ecosystem.height - margin, this.y));
    }

    interact(ecosystem) {
        let totalAteFood = false;
        
        for (let organism of ecosystem.organisms) {
            if (organism === this) continue;
            
            const result = this.ruleEngine.checkInteraction(this, organism, ecosystem);
            
            if (result.interactionType) {
                this.energy += result.energyChangeA;
                organism.energy += result.energyChangeB;
                
                if (result.effect) {
                    ecosystem.addEnergyFlow(this.x, this.y, result.effect.text, result.effect.color);
                }
                
                if (result.ateFood) {
                    totalAteFood = true;
                }
            }
        }
        
        return totalAteFood;
    }

    metabolize(ateFood = false) {
        const energyChange = this.ruleEngine.calculateEnergyChange(this, ateFood);
        this.energy += energyChange;
        this.energy = Math.min(this.maxEnergy, this.energy);
    }

    canReproduce() {
        return this.ruleEngine.canReproduce(this);
    }

    reproduce(ecosystem) {
        if (!this.canReproduce()) return null;

        this.energy *= this.config.reproductionCost;
        
        const offsetX = (Math.random() - 0.5) * 40;
        const offsetY = (Math.random() - 0.5) * 40;
        
        return new Organism(
            Math.max(10, Math.min(ecosystem.width - 10, this.x + offsetX)),
            Math.max(10, Math.min(ecosystem.height - 10, this.y + offsetY)),
            this.type,
            this.ruleEngine
        );
    }

    isAlive() {
        return this.energy > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);

        const energyRatio = this.energy / this.maxEnergy;
        const alpha = 0.5 + energyRatio * 0.5;
        ctx.globalAlpha = alpha;

        const drawingConfig = this.config.drawing;
        
        switch (drawingConfig.type) {
            case 'radial':
                this.drawRadial(ctx, drawingConfig);
                break;
            case 'fish':
                this.drawFish(ctx, drawingConfig);
                break;
            case 'cluster':
                this.drawCluster(ctx, drawingConfig);
                break;
            default:
                this.drawSimple(ctx);
        }

        ctx.restore();
    }

    drawRadial(ctx, config) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        for (let i = 0; i < config.points; i++) {
            const angle = (i / config.points) * Math.PI * 2 + (config.pulseEffect ? this.age * 0.02 : 0);
            const radius = this.size * (0.8 + (config.pulseEffect ? Math.sin(i * 2 + this.age * 0.05) * 0.2 : 0));
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = this.secondaryColor;
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 0.4, 0, Math.PI * 2);
        ctx.fill();
    }

    drawFish(ctx, config) {
        ctx.rotate(this.angle);
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, this.size, this.size * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-this.size * 0.8, 0);
        ctx.lineTo(-this.size * (1 + config.tailSize * 0.6), -this.size * 0.4);
        ctx.lineTo(-this.size * (1 + config.tailSize * 0.6), this.size * 0.4);
        ctx.closePath();
        ctx.fill();

        if (config.hasEye) {
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(this.size * 0.4, -this.size * 0.15, this.size * 0.15, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#000';
            ctx.beginPath();
            ctx.arc(this.size * 0.45, -this.size * 0.15, this.size * 0.08, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    drawCluster(ctx, config) {
        ctx.fillStyle = this.color;
        const wobble = config.wobbleEffect ? Math.sin(this.age * 0.1) * 2 : 0;
        
        for (let i = 0; i < config.clusterCount; i++) {
            const offsetX = Math.cos(i * 1.5 + this.age * 0.05) * this.size * 0.5;
            const offsetY = Math.sin(i * 1.5 + this.age * 0.05) * this.size * 0.5 + wobble;
            ctx.beginPath();
            ctx.arc(offsetX, offsetY, this.size * 0.4, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.fillStyle = this.secondaryColor;
        ctx.beginPath();
        ctx.arc(0, wobble, this.size * 0.35, 0, Math.PI * 2);
        ctx.fill();
    }

    drawSimple(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

export class EnergyFlowEffect {
    constructor(x, y, text, color) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.life = 1;
        this.decayRate = 0.02;
    }

    update() {
        this.y -= 1;
        this.life -= this.decayRate;
    }

    isAlive() {
        return this.life > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
    }
}

export class Ecosystem {
    constructor(canvas, ruleEngine = defaultRuleEngine) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.organisms = [];
        this.energyFlowEffects = [];
        this.isRunning = false;
        this.speed = 1;
        this.ruleEngine = ruleEngine;
        this.history = {
            producers: [],
            consumers: [],
            decomposers: [],
            totalEnergy: [],
            time: []
        };
        this.time = 0;
    }

    addOrganism(type, x, y) {
        const posX = x || Math.random() * (this.width - 40) + 20;
        const posY = y || Math.random() * (this.height - 40) + 20;
        const organism = new Organism(posX, posY, type, this.ruleEngine);
        this.organisms.push(organism);
        return organism;
    }

    addEnergyFlow(x, y, text, color) {
        this.energyFlowEffects.push(new EnergyFlowEffect(x, y, text, color));
    }

    update() {
        if (!this.isRunning) return;

        this.time++;

        for (let organism of this.organisms) {
            organism.update(this);
        }

        const newOrganisms = [];
        const allSpecies = this.ruleEngine.getAllSpecies();
        
        for (let organism of this.organisms) {
            const config = this.ruleEngine.getSpeciesConfig(organism.type);
            if (organism.canReproduce() && Math.random() < config.reproductionChance * this.speed) {
                const offspring = organism.reproduce(this);
                if (offspring) newOrganisms.push(offspring);
            }
        }
        this.organisms.push(...newOrganisms);

        this.organisms = this.organisms.filter(org => org.isAlive());

        this.energyFlowEffects.forEach(effect => effect.update());
        this.energyFlowEffects = this.energyFlowEffects.filter(effect => effect.isAlive());

        if (this.time % 10 === 0) {
            this.recordHistory();
        }
    }

    recordHistory() {
        const counts = this.getCounts();
        this.history.producers.push(counts.producers);
        this.history.consumers.push(counts.consumers);
        this.history.decomposers.push(counts.decomposers);
        this.history.totalEnergy.push(this.getTotalEnergy());
        this.history.time.push(this.time);

        const maxHistory = 200;
        if (this.history.producers.length > maxHistory) {
            this.history.producers.shift();
            this.history.consumers.shift();
            this.history.decomposers.shift();
            this.history.totalEnergy.shift();
            this.history.time.shift();
        }
    }

    getCounts() {
        const counts = {};
        const allSpecies = this.ruleEngine.getAllSpecies();
        
        for (const species of allSpecies) {
            counts[species + 's'] = 0;
        }
        
        for (const organism of this.organisms) {
            const key = organism.type + 's';
            if (counts[key] !== undefined) {
                counts[key]++;
            }
        }
        
        return {
            producers: counts.producers || 0,
            consumers: counts.consumers || 0,
            decomposers: counts.decomposers || 0
        };
    }

    getTotalEnergy() {
        return Math.round(this.organisms.reduce((sum, o) => sum + o.energy, 0));
    }

    start() {
        this.isRunning = true;
    }

    pause() {
        this.isRunning = false;
    }

    reset() {
        this.organisms = [];
        this.energyFlowEffects = [];
        this.history = {
            producers: [],
            consumers: [],
            decomposers: [],
            totalEnergy: [],
            time: []
        };
        this.time = 0;
        this.isRunning = false;
    }

    setSpeed(speed) {
        this.speed = speed;
    }

    draw() {
        this.ctx.clearRect(0, 0, this.width, this.height);

        this.drawWaterEffect();
        this.drawBottleBorder();

        this.organisms.forEach(organism => organism.draw(this.ctx));
        this.energyFlowEffects.forEach(effect => effect.draw(this.ctx));
    }

    drawWaterEffect() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, 'rgba(13, 71, 161, 0.3)');
        gradient.addColorStop(0.5, 'rgba(1, 87, 155, 0.3)');
        gradient.addColorStop(1, 'rgba(0, 96, 100, 0.3)');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);

        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            const y = (this.height / 6) * (i + 1) + Math.sin(this.time * 0.02 + i) * 3;
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            for (let x = 0; x < this.width; x += 10) {
                this.ctx.lineTo(x, y + Math.sin(x * 0.05 + this.time * 0.02) * 2);
            }
            this.ctx.stroke();
        }
    }

    drawBottleBorder() {
        this.ctx.strokeStyle = 'rgba(78, 205, 196, 0.6)';
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(2, 2, this.width - 4, this.height - 4);

        this.ctx.strokeStyle = 'rgba(78, 205, 196, 0.3)';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(5, 5, this.width - 10, this.height - 10);
    }

    saveState() {
        const state = {
            organisms: this.organisms.map(o => ({
                x: o.x,
                y: o.y,
                type: o.type,
                energy: o.energy,
                age: o.age
            })),
            history: this.history,
            time: this.time
        };
        return JSON.stringify(state);
    }

    loadState(jsonString) {
        try {
            const state = JSON.parse(jsonString);
            this.reset();
            
            state.organisms.forEach(oData => {
                const organism = this.addOrganism(oData.type, oData.x, oData.y);
                organism.energy = oData.energy;
                organism.age = oData.age;
            });
            
            this.history = state.history;
            this.time = state.time;
            return true;
        } catch (e) {
            console.error('Failed to load state:', e);
            return false;
        }
    }

    addNewSpecies(speciesId, config) {
        return this.ruleEngine.addNewSpecies(speciesId, config);
    }

    addPredationRule(rule) {
        return this.ruleEngine.addPredationRule(rule);
    }
}
