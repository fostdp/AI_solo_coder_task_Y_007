# 🌿 生态瓶种群博弈

基于规则引擎的生态系统模拟 - 观察生产者、消费者和分解者的动态平衡

## ✨ 项目特性

### 🎮 核心功能
- **实时生态模拟**: 三种生物的捕食关系和能量流动
- **种群曲线可视化**: Canvas绘制的种群数量变化曲线
- **交互式控制**: 开始/暂停/重置，模拟速度调节
- **数据管理**: 保存/加载配置，导出模拟数据

### 🏗️ 架构设计
- **规则引擎**: 可配置的物种行为和捕食关系
- **模块化设计**: 独立的生态系统、图表、API服务模块
- **ES模块**: 现代化的JavaScript模块化开发
- **可扩展性**: 易于添加新物种和新规则

### 🚀 工程化特性
- **Vite构建**: 快速的开发体验，热模块替换
- **Gzip/Brotli压缩**: 生产环境资源压缩优化
- **Node.js后端**: Express服务器，RESTful API
- **参数校验**: Zod中间件统一拦截异常配置
- **自动化测试**: 完整的测试套件，覆盖核心功能

## 📁 项目结构

```
AI_solo_coder_task_Y_007/
├── src/                          # 前端源代码
│   ├── app.js                    # 主应用入口
│   ├── ecosystem.js              # 生态系统核心
│   ├── species-config.js         # 物种配置和规则引擎
│   ├── chart.js                  # 种群图表
│   ├── tests.js                  # 前端测试套件
│   └── api.js                    # API服务封装
├── server/                       # 后端服务
│   ├── index.js                  # Express服务器入口
│   └── validation.js             # 参数校验中间件
├── data/                         # 数据存储目录 (自动生成)
│   ├── simulations.json          # 模拟配置存储
│   ├── species.json              # 物种配置存储
│   └── rules.json                # 规则配置存储
├── vite.config.js                # Vite构建配置
├── package.json                  # 项目依赖和脚本
├── index.html                    # 入口HTML文件
└── README.md                     # 项目文档
```

## 🚀 快速开始

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0

### 安装依赖

```bash
npm install
```

### 开发模式

#### 方式1: 仅前端开发 (Vite dev server)
```bash
npm run dev
```
访问 http://localhost:3000

#### 方式2: 前后端同时启动
```bash
# 终端1 - 启动后端服务 (端口: 8080)
npm run server

# 终端2 - 启动前端开发服务 (端口: 3000)
npm run dev
```

### 生产构建

```bash
npm run build
```
构建产物将输出到 `dist/` 目录

### 预览生产构建

```bash
npm run preview
```

## 🌐 API接口文档

### 健康检查
```http
GET /api/health
```
返回API服务状态和版本信息

### 模拟配置

#### 获取模拟列表 (分页)
```http
GET /api/simulations?page=1&limit=20
```

#### 获取单个模拟
```http
GET /api/simulations/:id
```

#### 创建模拟
```http
POST /api/simulations
Content-Type: application/json

{
  "name": "我的生态系统",
  "description": "一个平衡的生态系统",
  "organisms": [...],
  "history": {...},
  "time": 1000
}
```

#### 更新模拟
```http
PUT /api/simulations/:id
```

#### 删除模拟
```http
DELETE /api/simulations/:id
```

### 物种管理

#### 获取物种列表
```http
GET /api/species?page=1&limit=50
```

#### 创建新物种
```http
POST /api/species
Content-Type: application/json

{
  "name": "顶级捕食者",
  "color": "#e53935",
  "secondaryColor": "#ff6659",
  "initialEnergy": 150,
  "maxEnergy": 300,
  "maxAge": 600,
  "speed": 2.0,
  "size": 16,
  "reproductionThreshold": 250,
  "reproductionCost": 0.4,
  "reproductionChance": 0.01,
  "energyFlow": {
    "baseProduction": 0,
    "metabolismRate": 0.5,
    "starvationPenalty": 1.0
  },
  "behavior": {
    "movementType": "hunt",
    "huntRange": 200,
    "huntIntensity": 0.4
  },
  "drawing": {
    "type": "fish",
    "tailSize": 1.0,
    "hasEye": true
  }
}
```

### 捕食规则

#### 获取规则列表
```http
GET /api/rules?page=1&limit=50
```

#### 创建新规则
```http
POST /api/rules
Content-Type: application/json

{
  "predator": "consumer",
  "prey": "producer",
  "minPreyEnergy": 20,
  "energyTransfer": 0.7,
  "maxEnergyGain": 30,
  "effect": {
    "text": "+",
    "color": "#4caf50"
  }
}
```

### 概要信息
```http
GET /api/summary
```
返回系统统计信息，包括模拟数量、物种数量、规则数量等

## 🧪 测试套件

项目包含完整的自动化测试覆盖

### 测试类型
- **Lotka-Volterra振荡测试**: 验证捕食关系模型
- **种群边界测试**: 验证数量溢出和负值保护
- **数据完整性测试**: 验证配置数据格式和约束
- **内存回收测试**: 验证对象生命周期管理

### 运行测试

#### 浏览器内运行
1. 打开应用
2. 点击右侧"🔬 运行所有测试"按钮
3. 查看控制台输出和通知

#### Node.js测试
```bash
# 测试脚本正在完善中
```

## 🎨 物种系统

### 内置物种

| 物种 | 类型 | 颜色 | 行为 |
|------|------|------|------|
| 🌿 生产者 | producer | #4caf50 | wander漫游 |
| 🐟 消费者 | consumer | #ff9800 | hunt捕食 |
| 🍄 分解者 | decomposer | #9c27b0 | scavenge食腐 |

### 自定义物种

通过API或前端配置可以创建自定义物种，支持以下参数：

#### 基础属性
- `name`: 物种名称
- `color/secondaryColor`: 颜色配置
- `initialEnergy/maxEnergy`: 能量范围
- `maxAge`: 最大生命周期
- `speed/size`: 移动速度和体型大小

#### 繁殖参数
- `reproductionThreshold`: 繁殖所需能量阈值
- `reproductionCost`: 繁殖能量消耗比例
- `reproductionChance`: 每帧繁殖概率

#### 能量流动
- `baseProduction`: 基础能量产生（如光合作用）
- `metabolismRate`: 每帧代谢消耗
- `starvationPenalty`: 饥饿额外消耗（捕食者专用）

#### 行为模式
- `movementType`: wander/hunt/scavenge
- `huntRange`: 捕猎感知范围
- `huntIntensity`: 捕猎转向强度
- `wanderIntensity`: 漫游随机转向强度

#### 绘制样式
- `type`: radial/fish/cluster/simple
- `points`: 放射形边数
- `pulseEffect`: 脉冲动画
- `tailSize`: 尾巴大小
- `hasEye`: 是否绘制眼睛
- `clusterCount`: 团块数量
- `wobbleEffect`: 摇摆动画

## 📊 规则引擎

### 捕食规则

每个捕食关系包含以下参数：
- `predator`: 捕食者物种ID
- `prey`: 猎物物种ID
- `minPreyEnergy`: 猎物最小能量阈值
- `energyTransfer`: 能量转化效率 (0-1)
- `maxEnergyGain`: 单次最大能量获取
- `effect`: 视觉特效配置

### 分解规则

分解者与死亡生物的互动规则：
- `decomposer`: 分解者物种ID
- `targetState`: 目标状态 (dead)
- `energyGain`: 分解获取能量
- `targetEnergy`: 设置目标最终能量
- `effect`: 视觉特效

## 🔧 构建配置

### Vite配置特性

1. **多压缩算法**
   - Gzip压缩
   - Brotli压缩 (更高压缩率)

2. **代码分割**
   - 手动Chunk配置
   - 核心模块分离
   - 优化加载性能

3. **生产优化**
   - 去除console和debugger
   - Sourcemap支持调试
   - Terzer代码压缩

4. **代理配置**
   - API请求自动代理到后端
   - 开发环境跨域支持

### 后端优化

1. **安全增强**
   - Helmet安全头配置
   - CORS跨域控制
   - 内容安全策略

2. **性能优化**
   - Express压缩中间件
   - JSON请求体限制
   - 文件系统数据持久化

3. **参数校验**
   - Zod schema定义
   - 统一错误响应格式
   - 详细的错误信息

## 🎯 使用指南

### 基础玩法

1. **添加生物**: 点击三个"添加物种"按钮，或直接点击画布随机添加
2. **开始模拟**: 点击"开始模拟"按钮启动生态系统
3. **观察变化**: 观察种群数量变化曲线和生物互动动画
4. **调节平衡**: 根据曲线调整三种生物的比例，维持生态平衡
5. **保存状态**: 有趣的生态系统可以保存以便后续继续观察

### 高级玩法

1. **创建极端场景**: 只添加大量生产者和少数消费者，观察捕食者-猎物振荡
2. **压力测试**: 添加大量生物，观察系统性能表现
3. **调试模式**: 使用浏览器控制台查看详细的模拟数据和日志
4. **扩展物种**: 通过API创建自定义物种和捕食关系

## 📈 性能特性

- **帧率优化**: requestAnimationFrame驱动
- **内存管理**: 自动清理死亡生物和过期特效
- **历史数据限长**: 防止内存无限增长
- **Canvas分层渲染**: 高效的绘制策略

## 🤝 贡献指南

欢迎提交Issue和Pull Request！

### 开发规范
- 使用ES6+语法
- 模块化开发
- 遵循现有代码风格
- 添加必要的注释

### 提交前检查
- 运行所有测试通过
- 验证构建成功
- 更新相关文档

## 📄 许可证

MIT License

## 🔗 相关链接

- [Vite官方文档](https://vitejs.dev/)
- [Express官方文档](https://expressjs.com/)
- [Zod官方文档](https://zod.dev/)

---

🌟 如果这个项目对你有帮助，请给个Star支持一下！
