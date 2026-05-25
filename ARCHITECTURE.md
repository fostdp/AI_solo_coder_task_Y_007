# 生态瓶种群博弈 - 架构说明

## 概述

本项目已重构为**配置驱动**和**规则引擎**架构，使得添加新物种和捕食关系变得简单而无需修改核心代码。

## 核心架构

```
┌─────────────────────────────────────────────────────────┐
│                   应用层 (app.js)                        │
└─────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────┐
│              生态系统层 (ecosystem.js)                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Organism    │  │  Ecosystem   │  │  Effect     │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└─────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────┐
│           规则引擎层 (species-config.js)                 │
│  ┌───────────────────────────────────────────────────┐  │
│  │              SpeciesConfig (物种配置)               │  │
│  │  生产者、消费者、分解者、自定义物种...               │  │
│  └───────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────┐  │
│  │           InteractionRules (交互规则)               │  │
│  │  捕食规则、分解规则、规避规则...                     │  │
│  └───────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────┐  │
│  │              RuleEngine (规则引擎)                   │  │
│  │  calculateMovement()  checkInteraction()            │  │
│  │  calculateEnergyChange()  canReproduce()            │  │
│  └───────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## 物种配置说明

每个物种的配置包含以下字段：

### 基础属性
```javascript
{
  name: "物种名称",           // 显示名称
  emoji: "🌱",                // 图标
  color: "#4caf50",           // 主颜色
  secondaryColor: "#81c784", // 次颜色
  initialEnergy: 50,          // 初始能量
  maxEnergy: 150,             // 最大能量
  maxAge: 500,                // 最大年龄
  speed: 0.3,                 // 移动速度
  size: 8,                    // 体型大小
  reproductionThreshold: 100, // 繁殖所需能量
  reproductionCost: 0.5,      // 繁殖能量消耗比例
  reproductionChance: 0.02    // 繁殖概率
}
```

### 能量流动配置
```javascript
energyFlow: {
  baseProduction: 0.8,    // 基础能量产生（生产者用）
  metabolismRate: 0.1,    // 代谢消耗速率
  starvationPenalty: 0    // 饥饿额外惩罚（捕食者用）
}
```

### 行为配置
```javascript
behavior: {
  movementType: "hunt",   // 移动类型: hunt/wander/scavenge
  huntRange: 150,         // 捕猎感知范围
  huntIntensity: 0.3,     // 捕猎转向强度
  wanderIntensity: 0.2    // 漫游转向强度
}
```

### 绘制配置
```javascript
drawing: {
  type: "fish",           // 绘制类型: radial/fish/cluster/simple
  points: 6,              // radial模式用：边数
  tailSize: 0.8,          // fish模式用：尾巴大小
  hasEye: true,           // fish模式用：是否画眼睛
  clusterCount: 4,        // cluster模式用：团块数量
  pulseEffect: true,      // radial模式用：脉冲效果
  wobbleEffect: true      // cluster模式用：摇摆效果
}
```

## 交互规则说明

### 捕食规则 (Predation)
```javascript
{
  predator: "consumer",    // 捕食者类型
  prey: "producer",        // 猎物类型
  minPreyEnergy: 20,       // 猎物最小能量才会被攻击
  energyTransfer: 0.7,     // 能量转化效率
  maxEnergyGain: 30,       // 最大能量获得
  effect: {
    text: "+",             // 特效文字
    color: "#4caf50"       // 特效颜色
  }
}
```

### 分解规则 (Decomposition)
```javascript
{
  decomposer: "decomposer", // 分解者类型
  targetState: "dead",      // 目标状态
  energyGain: 25,           // 能量获得
  targetEnergy: -100,       // 目标能量设值
  effect: {
    text: "♻",
    color: "#9c27b0"
  }
}
```

## 规则引擎 API

### RuleEngine 类方法

#### `getSpeciesConfig(speciesType)`
获取指定物种的完整配置

#### `getAllSpecies()`
获取所有已注册的物种ID列表

#### `checkInteraction(organismA, organismB, ecosystem)`
检查两个生物之间的交互，返回交互结果

#### `calculateMovement(organism, ecosystem)`
计算生物的下一次移动方向和速度

#### `calculateEnergyChange(organism, ateFood)`
计算生物的能量变化

#### `canReproduce(organism)`
判断生物是否可以繁殖

#### `addNewSpecies(speciesId, config)`
动态添加新物种到规则引擎

#### `addPredationRule(rule)`
动态添加新的捕食关系规则

#### `addDecompositionRule(rule)`
动态添加新的分解关系规则

## 如何添加新物种

### 方法1：使用扩展工具 (推荐)
```javascript
// 1. 引入扩展工具
// 在HTML中添加: <script src="species-extension-demo.js"></script>

// 2. 安装预设的新物种
installNewSpecies();

// 3. 安装新捕食关系
installNewPredationRules();

// 4. 在生态系统中添加新物种
addTopPredator(ecosystem);    // 添加顶级捕食者
addOmnivore(ecosystem);       // 添加杂食动物
```

### 方法2：完全自定义
```javascript
// 1. 创建你的物种配置
const mySpecies = {
  name: "我的新物种",
  emoji: "✨",
  color: "#9c27b0",
  secondaryColor: "#ba68c8",
  initialEnergy: 80,
  maxEnergy: 200,
  maxAge: 400,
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
    movementType: "hunt",
    huntRange: 150,
    huntIntensity: 0.3
  },
  drawing: {
    type: "radial",
    points: 8,
    pulseEffect: true
  }
};

// 2. 注册到规则引擎
defaultRuleEngine.addNewSpecies("mySpecies", mySpecies);

// 3. 添加捕食关系（如果需要）
defaultRuleEngine.addPredationRule({
  predator: "mySpecies",
  prey: "consumer",
  minPreyEnergy: 20,
  energyTransfer: 0.6,
  maxEnergyGain: 40,
  effect: {
    text: "++",
    color: "#9c27b0"
  }
});

// 4. 添加到生态系统
ecosystem.addOrganism("mySpecies");
```

### 方法3：使用快捷函数
```javascript
createCustomSpecies("myCustomSpecies", {
  name: "自定义生物",
  color: "#ff5722",
  behavior: { movementType: "wander" }
});
```

## 完整示例：创建完整食物链

```javascript
// 1. 创建顶级捕食者
defaultRuleEngine.addNewSpecies("apexPredator", {
  name: "鲨鱼",
  emoji: "🦈",
  color: "#e53935",
  speed: 2.5,
  size: 18,
  behavior: { movementType: "hunt", huntRange: 250, huntIntensity: 0.5 }
});

// 2. 创建次级捕食者
defaultRuleEngine.addNewSpecies("secondaryPredator", {
  name: "小鱼",
  emoji: "🐟",
  color: "#2196f3",
  speed: 1.8,
  size: 12,
  behavior: { movementType: "hunt", huntRange: 150, huntIntensity: 0.35 }
});

// 3. 建立捕食关系
defaultRuleEngine.addPredationRule({
  predator: "apexPredator",
  prey: "secondaryPredator",
  minPreyEnergy: 30,
  energyTransfer: 0.6,
  maxEnergyGain: 50,
  effect: { text: "++", color: "#e53935" }
});

defaultRuleEngine.addPredationRule({
  predator: "secondaryPredator",
  prey: "producer",
  minPreyEnergy: 15,
  energyTransfer: 0.5,
  maxEnergyGain: 25,
  effect: { text: "+", color: "#2196f3" }
});
```

## 架构优势

1. **松耦合**：行为逻辑与核心代码分离
2. **可扩展**：无需修改核心代码即可添加新物种
3. **可配置**：所有参数都可在运行时调整
4. **可测试**：规则引擎可独立测试
5. **向后兼容**：原有的三种物种仍然正常工作

## 最佳实践

1. **合理设置能量参数**：确保能量流入大于流出，维持生态平衡
2. **捕食层级不要过多**：一般2-3个营养级就足够
3. **繁殖概率不要太高**：防止种群爆炸
4. **代谢消耗与获取成比例**：跑得快的生物应该消耗更多
5. **使用合适的移动类型**：
   - `hunt`：适合捕食者，会追踪猎物
   - `wander`：适合生产者，随机移动
   - `scavenge`：适合分解者，随机但更活跃

## 故障排除

### 新物种不显示？
- 检查物种ID是否正确注册
- 确保调用了 `ecosystem.addOrganism("speciesId")`
- 检查控制台是否有错误信息

### 新物种不捕食？
- 确保添加了对应的捕食规则
- 检查 `predator` 和 `prey` 的类型匹配
- 确保猎物能量大于 `minPreyEnergy`

### 生物很快死亡？
- 检查 `metabolismRate` 是否太高
- 检查 `starvationPenalty` 是否设置了
- 确保捕食者有足够的猎物

### 种群爆炸？
- 降低 `reproductionChance`
- 提高 `reproductionThreshold`
- 增加顶级捕食者的数量
