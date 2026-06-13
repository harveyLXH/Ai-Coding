# Mini Mall 微型电商系统

## 项目概述

Mini Mall 是一个全栈电商系统，包含用户购物和后台管理功能，核心特色是会员等级体系（心悦系统）。

**技术栈：**
- Next.js 16 (App Router)
- TypeScript
- Prisma 5 + SQLite
- NextAuth.js v5 (beta)
- TailwindCSS 4
- Zustand (状态管理)

## 核心功能

### 前台功能
- 商品浏览、搜索、分类筛选
- 用户注册登录（NextAuth + Credentials）
- 购物车管理
- 订单创建（模拟支付）
- 个人中心（会员等级、订单历史）

### 后台管理
- 商品 CRUD
- 分类管理
- 订单管理
- 用户管理（查看会员等级）

### 会员等级系统（心悦体系）

**等级规则：**
- 普通会员（vipLevel: 0）：无折扣
- 心悦 1（vipLevel: 1）：累计消费 ≥ ¥8,000，享 9.8 折
- 心悦 2（vipLevel: 2）：累计消费 ≥ ¥80,000，享 9.5 折
- 心悦 3（vipLevel: 3）：累计消费 ≥ ¥800,000，享 9 折

**关键逻辑：**
- 订单创建时，根据当前会员等级应用折扣
- 订单完成后，更新用户 `totalSpent` 字段
- 自动计算并升级会员等级
- 订单记录中保存下单时的会员等级快照（`vipLevelAtOrder`）

## 数据库设计

### 核心表

**User（用户表）**
- `vipLevel`: 会员等级 (0-3)
- `totalSpent`: 累计消费金额（用于计算等级）
- `role`: 角色（user/admin）

**Product（商品表）**
- `slug`: URL 友好的唯一标识
- `categoryId`: 关联分类
- `images`: JSON 字符串存储图片路径数组

**Order（订单表）**
- `totalAmount`: 原价总额
- `discountAmount`: 折扣金额
- `finalAmount`: 实付金额
- `vipLevelAtOrder`: 下单时会员等级（快照）

**Cart（购物车）+ CartItem（购物车项）**
- 每个用户一个购物车
- CartItem 通过 `@@unique([cartId, productId])` 保证同一商品不重复

## 项目结构

```
mini_mall/
├── app/
│   ├── (shop)/              # 前台路由组
│   │   ├── page.tsx         # 首页
│   │   ├── products/        # 商品页面
│   │   ├── cart/            # 购物车
│   │   ├── checkout/        # 结算
│   │   ├── profile/         # 个人中心
│   │   └── orders/          # 订单列表
│   ├── auth/                # 登录注册
│   ├── admin/               # 后台管理
│   └── api/                 # API 路由
│       ├── auth/[...nextauth]/
│       ├── products/
│       ├── cart/
│       ├── orders/
│       └── admin/
├── components/
│   ├── forms/               # 表单组件
│   └── admin/               # 后台组件
├── lib/
│   ├── prisma.ts           # Prisma 客户端
│   ├── vip.ts              # 会员系统工具
│   └── utils.ts            # 通用工具
├── store/                   # Zustand 状态
└── prisma/
    └── schema.prisma       # 数据库模型
```

## API 路由设计

### 前台 API
- `GET /api/products` - 商品列表（支持 search, categoryId, page 参数）
- `GET /api/products/[id]` - 商品详情
- `GET /api/cart` - 获取购物车
- `POST /api/cart` - 添加商品到购物车
- `PUT /api/cart/[itemId]` - 更新购物车项数量
- `DELETE /api/cart/[itemId]` - 删除购物车项
- `POST /api/orders` - 创建订单（含会员折扣逻辑）
- `GET /api/orders` - 用户订单列表
- `GET /api/user/profile` - 用户信息（含会员等级）

### 后台 API（需要 admin 权限）
- `GET /api/admin/products` - 商品列表
- `POST /api/admin/products` - 创建商品
- `PUT /api/admin/products/[id]` - 更新商品
- `DELETE /api/admin/products/[id]` - 删除商品
- `GET /api/admin/orders` - 所有订单
- `PUT /api/admin/orders/[id]` - 更新订单状态

## 开发注意事项

### 会员系统实现要点

1. **订单创建流程**（关键）：
   ```typescript
   // 1. 计算折扣
   const discount = getDiscount(user.vipLevel)
   const finalAmount = totalAmount * discount
   
   // 2. 创建订单
   const order = await prisma.order.create({
     data: {
       totalAmount,
       discountAmount: totalAmount - finalAmount,
       finalAmount,
       vipLevelAtOrder: user.vipLevel,
       // ...
     }
   })
   
   // 3. 更新用户累计消费
   const newTotalSpent = user.totalSpent + finalAmount
   const newVipLevel = calculateVipLevel(newTotalSpent)
   
   await prisma.user.update({
     where: { id: userId },
     data: {
       totalSpent: newTotalSpent,
       vipLevel: newVipLevel
     }
   })
   ```

2. **权限验证**：
   - 使用 NextAuth `getServerSession()` 获取当前用户
   - 后台 API 需检查 `user.role === 'admin'`

3. **图片存储**：
   - `Product.images` 字段存储 JSON 字符串
   - 示例：`'["https://xxx.jpg","https://yyy.jpg"]'`

4. **Slug 生成**：
   - 商品和分类使用 slug 作为 URL 标识
   - 需保证唯一性

### 测试数据

运行 `npx prisma db seed` 创建：
- Admin 账号：`admin@example.com` / `admin123`
- 测试用户：`user@example.com` / `user123`
- 3-5 个分类
- 10-20 个商品（价格范围 100-5000 元）

### 环境变量

```env
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="生产环境必须修改"
NEXTAUTH_URL="http://localhost:3000"
```

## Git 提交规范

- feat: 新功能
- fix: 修复 bug
- refactor: 重构
- style: 样式调整
- docs: 文档更新

## 常用命令

```bash
npm run dev          # 启动开发服务器
npx prisma studio    # 打开数据库管理界面
npx prisma migrate dev --name xxx  # 创建迁移
npx prisma db seed   # 运行种子数据
```

<!-- superpowers-zh:begin (do not edit between these markers) -->
# Superpowers-ZH 中文增强版

本项目已安装 superpowers-zh 技能框架（20 个 skills）。

## 核心规则

1. **收到任务时，先检查是否有匹配的 skill** — 哪怕只有 1% 的可能性也要检查
2. **设计先于编码** — 收到功能需求时，先用 brainstorming skill 做需求分析
3. **测试先于实现** — 写代码前先写测试（TDD）
4. **验证先于完成** — 声称完成前必须运行验证命令

## 可用 Skills

Skills 位于 `.claude/skills/` 目录，每个 skill 有独立的 `SKILL.md` 文件。

- **brainstorming**: 在任何创造性工作之前必须使用此技能——创建功能、构建组件、添加功能或修改行为。在实现之前先探索用户意图、需求和设计。
- **chinese-code-review**: 中文 review 沟通参考——话术模板、分级标注（必须修复/建议修改/仅供参考）、国内团队常见反模式应对。仅在用户显式 /chinese-code-review 时调用，不要根据上下文自动触发。
- **chinese-commit-conventions**: 中文 commit 与 changelog 配置参考——Conventional Commits 中文适配、commitlint/husky/commitizen 中文模板、conventional-changelog 中文配置。仅在用户显式 /chinese-commit-conventions 时调用，不要根据上下文自动触发。
- **chinese-documentation**: 中文文档排版参考——中英文空格、全半角标点、术语保留、链接格式、中文文案排版指北约定。仅在用户显式 /chinese-documentation 时调用，不要根据上下文自动触发。
- **chinese-git-workflow**: 国内 Git 平台配置参考——Gitee、Coding.net、极狐 GitLab、CNB 的 SSH/HTTPS/凭据/CI 接入差异与镜像同步配置。仅在用户显式 /chinese-git-workflow 时调用，不要根据上下文自动触发。
- **dispatching-parallel-agents**: 当面对 2 个以上可以独立进行、无共享状态或顺序依赖的任务时使用
- **executing-plans**: 当你有一份书面实现计划需要在单独的会话中执行，并设有审查检查点时使用
- **finishing-a-development-branch**: 当实现完成、所有测试通过、需要决定如何集成工作时使用——通过提供合并、PR 或清理等结构化选项来引导开发工作的收尾
- **mcp-builder**: MCP 服务器构建方法论 — 系统化构建生产级 MCP 工具，让 AI 助手连接外部能力
- **receiving-code-review**: 收到代码审查反馈后、实施建议之前使用，尤其当反馈不明确或技术上有疑问时——需要技术严谨性和验证，而非敷衍附和或盲目执行
- **requesting-code-review**: 完成任务、实现重要功能或合并前使用，用于验证工作成果是否符合要求
- **subagent-driven-development**: 当在当前会话中执行包含独立任务的实现计划时使用
- **systematic-debugging**: 遇到任何 bug、测试失败或异常行为时使用，在提出修复方案之前执行
- **test-driven-development**: 在实现任何功能或修复 bug 时使用，在编写实现代码之前
- **using-git-worktrees**: 当需要开始与当前工作区隔离的功能开发，或在执行实现计划之前使用——通过原生工具或 git worktree 回退机制确保隔离工作区存在
- **using-superpowers**: 在开始任何对话时使用——确立如何查找和使用技能，要求在任何响应（包括澄清性问题）之前调用 Skill 工具
- **verification-before-completion**: 在宣称工作完成、已修复或测试通过之前使用，在提交或创建 PR 之前——必须运行验证命令并确认输出后才能声称成功；始终用证据支撑断言
- **workflow-runner**: 在 Claude Code / OpenClaw / Cursor 中直接运行 agency-orchestrator YAML 工作流——无需 API key，使用当前会话的 LLM 作为执行引擎。当用户提供 .yaml 工作流文件或要求多角色协作完成任务时触发。
- **writing-plans**: 当你有规格说明或需求用于多步骤任务时使用，在动手写代码之前
- **writing-skills**: 当创建新技能、编辑现有技能或在部署前验证技能是否有效时使用

## 如何使用

当任务匹配某个 skill 时，使用 `Skill` 工具加载对应 skill 并严格遵循其流程。绝不要用 Read 工具读取 SKILL.md 文件。

如果你认为哪怕只有 1% 的可能性某个 skill 适用于你正在做的事情，你必须调用该 skill 检查。
<!-- superpowers-zh:end -->
