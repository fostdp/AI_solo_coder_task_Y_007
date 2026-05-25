import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import {
    validateRequest,
    validatePagination,
    validateUuid,
    SimulationConfigSchema,
    SpeciesConfigSchema,
    PredationRuleSchema
} from './validation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;
const DATA_DIR = path.join(__dirname, '../data');

if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

const SIMULATIONS_FILE = path.join(DATA_DIR, 'simulations.json');
const SPECIES_FILE = path.join(DATA_DIR, 'species.json');
const RULES_FILE = path.join(DATA_DIR, 'rules.json');

const loadData = (filePath, defaultData = []) => {
    try {
        if (fs.existsSync(filePath)) {
            const data = fs.readFileSync(filePath, 'utf8');
            return JSON.parse(data);
        }
        return defaultData;
    } catch (error) {
        console.error(`加载数据失败 ${filePath}:`, error);
        return defaultData;
    }
};

const saveData = (filePath, data) => {
    try {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error(`保存数据失败 ${filePath}:`, error);
        return false;
    }
};

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:"]
        }
    }
}));

app.use(cors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true
}));

app.use(compression({
    level: 6,
    threshold: 1024
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

app.param('id', validateUuid);

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: '生态瓶种群博弈API服务运行正常',
        timestamp: new Date().toISOString(),
        version: '2.0.0'
    });
});

app.get('/api/simulations', validatePagination, (req, res) => {
    try {
        const simulations = loadData(SIMULATIONS_FILE);
        const { page, limit, offset } = req.pagination;
        
        const paginatedData = simulations.slice(offset, offset + limit);
        
        res.json({
            success: true,
            data: paginatedData,
            pagination: {
                page,
                limit,
                total: simulations.length,
                pages: Math.ceil(simulations.length / limit)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取模拟配置列表失败',
            error: error.message
        });
    }
});

app.get('/api/simulations/:id', (req, res) => {
    try {
        const simulations = loadData(SIMULATIONS_FILE);
        const simulation = simulations.find(s => s.id === req.params.id);
        
        if (!simulation) {
            return res.status(404).json({
                success: false,
                message: '模拟配置不存在'
            });
        }
        
        res.json({
            success: true,
            data: simulation
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取模拟配置失败',
            error: error.message
        });
    }
});

app.post('/api/simulations', validateRequest(SimulationConfigSchema), (req, res) => {
    try {
        const simulations = loadData(SIMULATIONS_FILE);
        
        const newSimulation = {
            id: uuidv4(),
            ...req.validatedBody,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        simulations.unshift(newSimulation);
        saveData(SIMULATIONS_FILE, simulations);
        
        res.status(201).json({
            success: true,
            message: '模拟配置创建成功',
            data: {
                id: newSimulation.id,
                name: newSimulation.name,
                createdAt: newSimulation.createdAt
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '创建模拟配置失败',
            error: error.message
        });
    }
});

app.put('/api/simulations/:id', validateRequest(SimulationConfigSchema), (req, res) => {
    try {
        const simulations = loadData(SIMULATIONS_FILE);
        const index = simulations.findIndex(s => s.id === req.params.id);
        
        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: '模拟配置不存在'
            });
        }
        
        simulations[index] = {
            ...simulations[index],
            ...req.validatedBody,
            updatedAt: new Date().toISOString()
        };
        
        saveData(SIMULATIONS_FILE, simulations);
        
        res.json({
            success: true,
            message: '模拟配置更新成功',
            data: {
                id: simulations[index].id,
                name: simulations[index].name,
                updatedAt: simulations[index].updatedAt
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '更新模拟配置失败',
            error: error.message
        });
    }
});

app.delete('/api/simulations/:id', (req, res) => {
    try {
        let simulations = loadData(SIMULATIONS_FILE);
        const initialLength = simulations.length;
        
        simulations = simulations.filter(s => s.id !== req.params.id);
        
        if (simulations.length === initialLength) {
            return res.status(404).json({
                success: false,
                message: '模拟配置不存在'
            });
        }
        
        saveData(SIMULATIONS_FILE, simulations);
        
        res.json({
            success: true,
            message: '模拟配置删除成功'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '删除模拟配置失败',
            error: error.message
        });
    }
});

app.get('/api/species', validatePagination, (req, res) => {
    try {
        const species = loadData(SPECIES_FILE);
        const { page, limit, offset } = req.pagination;
        
        const paginatedData = species.slice(offset, offset + limit);
        
        res.json({
            success: true,
            data: paginatedData,
            pagination: {
                page,
                limit,
                total: species.length,
                pages: Math.ceil(species.length / limit)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取物种配置列表失败',
            error: error.message
        });
    }
});

app.post('/api/species', validateRequest(SpeciesConfigSchema), (req, res) => {
    try {
        const species = loadData(SPECIES_FILE);
        
        const newSpecies = {
            id: uuidv4(),
            speciesId: req.body.name.toLowerCase().replace(/\s+/g, '_'),
            config: req.validatedBody,
            createdAt: new Date().toISOString()
        };
        
        species.push(newSpecies);
        saveData(SPECIES_FILE, species);
        
        res.status(201).json({
            success: true,
            message: '物种配置创建成功',
            data: {
                id: newSpecies.id,
                speciesId: newSpecies.speciesId,
                name: newSpecies.config.name
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '创建物种配置失败',
            error: error.message
        });
    }
});

app.get('/api/rules', validatePagination, (req, res) => {
    try {
        const rules = loadData(RULES_FILE);
        const { page, limit, offset } = req.pagination;
        
        const paginatedData = rules.slice(offset, offset + limit);
        
        res.json({
            success: true,
            data: paginatedData,
            pagination: {
                page,
                limit,
                total: rules.length,
                pages: Math.ceil(rules.length / limit)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取捕食规则列表失败',
            error: error.message
        });
    }
});

app.post('/api/rules', validateRequest(PredationRuleSchema), (req, res) => {
    try {
        const rules = loadData(RULES_FILE);
        
        const newRule = {
            id: uuidv4(),
            rule: req.validatedBody,
            createdAt: new Date().toISOString()
        };
        
        rules.push(newRule);
        saveData(RULES_FILE, rules);
        
        res.status(201).json({
            success: true,
            message: '捕食规则创建成功',
            data: {
                id: newRule.id,
                predator: newRule.rule.predator,
                prey: newRule.rule.prey
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '创建捕食规则失败',
            error: error.message
        });
    }
});

app.get('/api/summary', (req, res) => {
    try {
        const simulations = loadData(SIMULATIONS_FILE);
        const species = loadData(SPECIES_FILE);
        const rules = loadData(RULES_FILE);
        
        res.json({
            success: true,
            data: {
                simulations: {
                    total: simulations.length,
                    public: simulations.filter(s => s.isPublic).length,
                    recent: simulations.slice(0, 5).map(s => ({
                        id: s.id,
                        name: s.name,
                        createdAt: s.createdAt
                    }))
                },
                species: {
                    total: species.length,
                    types: [...new Set(species.map(s => s.config.behavior.movementType))]
                },
                rules: {
                    total: rules.length,
                    predatorTypes: [...new Set(rules.map(r => r.rule.predator))]
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取概要信息失败',
            error: error.message
        });
    }
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'API端点不存在',
        path: req.path,
        method: req.method
    });
});

app.use((err, req, res, next) => {
    console.error('服务器错误:', err);
    res.status(500).json({
        success: false,
        message: '服务器内部错误',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

app.listen(PORT, () => {
    console.log(`\n🚀 生态瓶种群博弈API服务启动成功!`);
    console.log(`📡 服务地址: http://localhost:${PORT}`);
    console.log(`🏥 健康检查: http://localhost:${PORT}/api/health`);
    console.log(`📚 API文档: 参考 README.md 文件\n`);
});

export default app;
