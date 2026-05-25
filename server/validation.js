import { z } from 'zod';

export const EnergyFlowSchema = z.object({
    text: z.string().min(1).max(10),
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/)
});

export const OrganismSchema = z.object({
    x: z.number().min(0).max(2000),
    y: z.number().min(0).max(2000),
    type: z.enum(['producer', 'consumer', 'decomposer']),
    energy: z.number().min(-100).max(1000),
    age: z.number().int().min(0).max(10000)
});

export const HistorySchema = z.object({
    producers: z.array(z.number().int().min(0)).max(1000),
    consumers: z.array(z.number().int().min(0)).max(1000),
    decomposers: z.array(z.number().int().min(0)).max(1000),
    totalEnergy: z.array(z.number().int().min(0)).max(1000),
    time: z.array(z.number().int().min(0)).max(1000)
});

export const EcosystemStateSchema = z.object({
    organisms: z.array(OrganismSchema).max(5000),
    history: HistorySchema,
    time: z.number().int().min(0).max(1000000)
});

export const SpeciesConfigSchema = z.object({
    name: z.string().min(1).max(50),
    emoji: z.string().optional(),
    color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
    initialEnergy: z.number().int().min(1).max(500),
    maxEnergy: z.number().int().min(10).max(1000),
    maxAge: z.number().int().min(10).max(10000),
    speed: z.number().min(0).max(10),
    size: z.number().int().min(1).max(50),
    reproductionThreshold: z.number().int().min(10).max(500),
    reproductionCost: z.number().min(0.1).max(1),
    reproductionChance: z.number().min(0).max(1),
    energyFlow: z.object({
        baseProduction: z.number().min(-10).max(100),
        metabolismRate: z.number().min(0).max(10),
        starvationPenalty: z.number().min(0).max(10)
    }),
    behavior: z.object({
        movementType: z.enum(['wander', 'hunt', 'scavenge']),
        huntRange: z.number().min(0).max(500).optional(),
        huntIntensity: z.number().min(0).max(1).optional(),
        wanderIntensity: z.number().min(0).max(1).optional(),
        scavengeIntensity: z.number().min(0).max(1).optional()
    }),
    drawing: z.object({
        type: z.enum(['radial', 'fish', 'cluster', 'simple']),
        points: z.number().int().min(3).max(20).optional(),
        pulseEffect: z.boolean().optional(),
        tailSize: z.number().min(0).max(2).optional(),
        hasEye: z.boolean().optional(),
        clusterCount: z.number().int().min(1).max(10).optional(),
        wobbleEffect: z.boolean().optional()
    })
});

export const PredationRuleSchema = z.object({
    predator: z.string().min(1).max(50),
    prey: z.string().min(1).max(50),
    minPreyEnergy: z.number().min(0).max(1000),
    energyTransfer: z.number().min(0).max(1),
    maxEnergyGain: z.number().min(0).max(500),
    effect: EnergyFlowSchema
});

export const PaginationSchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20)
});

export const SimulationConfigSchema = z.object({
    name: z.string().min(1).max(100),
    description: z.string().max(1000).optional(),
    ecosystemState: EcosystemStateSchema,
    customSpecies: z.record(z.string(), SpeciesConfigSchema).optional(),
    customRules: z.array(PredationRuleSchema).optional(),
    isPublic: z.boolean().default(false)
});

export const validateRequest = (schema, target = 'body') => {
    return (req, res, next) => {
        try {
            const data = target === 'body' ? req.body : 
                        target === 'query' ? req.query : 
                        target === 'params' ? req.params : req.body;
            
            const validatedData = schema.parse(data);
            
            if (target === 'body') {
                req.validatedBody = validatedData;
            } else if (target === 'query') {
                req.validatedQuery = validatedData;
            } else if (target === 'params') {
                req.validatedParams = validatedData;
            }
            
            next();
        } catch (error) {
            if (error instanceof z.ZodError) {
                const errors = error.errors.map(err => ({
                    field: err.path.join('.'),
                    message: err.message,
                    code: err.code
                }));
                
                return res.status(400).json({
                    success: false,
                    message: '请求参数校验失败',
                    errors: errors
                });
            }
            
            return res.status(500).json({
                success: false,
                message: '服务器内部错误',
                error: error.message
            });
        }
    };
};

export const validatePagination = (req, res, next) => {
    try {
        const validated = PaginationSchema.parse(req.query);
        req.pagination = {
            page: validated.page,
            limit: validated.limit,
            offset: (validated.page - 1) * validated.limit
        };
        next();
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: '分页参数校验失败',
            error: error.errors
        });
    }
};

export const validateUuid = (req, res, next, value) => {
    const uuidSchema = z.string().uuid();
    const result = uuidSchema.safeParse(value);
    
    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: '无效的ID格式',
            expected: 'UUID v4格式'
        });
    }
    
    next();
};
