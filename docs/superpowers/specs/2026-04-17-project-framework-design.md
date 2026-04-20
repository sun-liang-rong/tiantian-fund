# 基金实时监控桌面应用 - 项目框架设计

**日期**: 2026-04-17
**状态**: 已确认

---

## 1. 技术栈

| 层级 | 技术 | 用途 |
|-----|-----|-----|
| 前端框架 | Vue 3 + TypeScript | UI 渲染、业务逻辑 |
| 状态管理 | Pinia | 持仓数据、实时数据状态 |
| UI 组件 | Naive UI | 表格、表单、弹窗等标准组件 |
| 桌面框架 | Tauri v2 | 跨平台桌面壳、系统托盘、悬浮窗 |
| 数据存储 | tauri-plugin-sql + SQLCipher | 加密 SQLite |
| 网络请求 | Tauri HTTP (Rust 侧) | 带代理支持、超时控制 |

### 技术决策依据

- **Tauri v2**: 需求要求跨平台支持 Windows/macOS，Tauri 相比 Electron 内存占用更低（目标 <150MB）
- **Naive UI**: 轻量现代，打包体积小，主题定制灵活，适合悬浮球等高度定制场景
- **SQLCipher**: 需求明确要求本地加密存储，防止持仓数据泄露
- **Rust 负责数据层**: 开发效率高，Vue 负责业务逻辑便于调试，Rust 专注加密和网络请求

---

## 2. 目录结构

```
tiantian-fund/
├── src/                           # Vue 前端源码
│   ├── modules/                   # 六大功能模块（对应需求文档）
│   │   ├── holdings/              # 模块1: 持仓管理
│   │   │   ├── components/        # 持仓列表、成本计算器、分红记录弹窗
│   │   │   ├── stores/            # 持仓数据状态管理
│   │   │   └── views/             # 持仓管理页面
│   │   ├── realtime/              # 模块2: 实时数据
│   │   │   ├── components/        # 大盘指数显示、估值组件
│   │   │   ├── stores/            # 交易时间状态机、实时数据 Store
│   │   │   └── services/          # 刷新调度器、并发控制、容错逻辑
│   │   ├── tray/                  # 模块3: 系统托盘
│   │   │   └── index.ts           # 托盘 Tooltip 更新逻辑
│   │   ├── floating-ball/         # 模块4: 悬浮球
│   │   │   ├── components/        # 悬浮球主体、Lv1/Lv2/Lv3 面板
│   │   │   ├── stores/            # 悬浮球状态（位置、穿透模式）
│   │   │   └── styles/            # 悬浮球专用样式（边缘吸附动画）
│   │   ├── dashboard/             # 模块5: 主界面
│   │   │   ├── components/        # 概览卡片、持仓表格、预警单元格
│   │   │   └── views/             # 主窗口页面布局
│   │   └── settings/              # 模块6: 设置
│   │   │   ├── components/        # 设置表单各项
│   │   │   ├── stores/            # 用户偏好状态（刷新频率、颜色偏好）
│   │   │   └── views/             # 设置页面
│   ├── shared/                    # 共享资源
│   │   ├── components/            # 通用组件：数字显示、涨跌颜色、时间戳
│   │   ├── stores/                # 全局状态：网络状态、系统休眠检测
│   │   ├── utils/                 # 工具函数：交易时间判断、数字格式化
│   │   ├── types/                 # TypeScript 类型定义
│   │   └── api/                   # Tauri Command 调用封装
│   ├── App.vue                    # 根组件
│   ├── main.ts                    # 应用入口
│   └── router/                    # Vue Router（页面路由）
├── src-tauri/                     # Rust 后端
│   ├── src/
│   │   ├── main.rs                # Tauri 应用入口
│   │   ├── commands/              # Tauri Commands（前端可调用）
│   │   │   ├── fund.rs            # 基金数据查询（接口1/2/3调用）
│   │   │   ├── holdings.rs        # 持仓 CRUD 操作
│   │   │   └── network.rs         # HTTP 请求封装
│   │   ├── database/              # SQLite 操作
│   │   │   ├── schema.rs          # 表结构定义与初始化
│   │   │   ├── holdings.rs        # 持仓数据操作
│   │   │   └── history.rs         # 分红/加仓调整记录
│   │   └── tray.rs                # 托盘逻辑
│   ├── Cargo.toml                 # Rust 依赖配置
│   ├── tauri.conf.json            # Tauri 配置（窗口、托盘、权限）
│   └── capabilities/              # Tauri v2 权限配置
├── package.json                   # Node.js 依赖
├── vite.config.ts                 # Vite 构建配置
├── tsconfig.json                  # TypeScript 配置
└── README.md                      # 项目说明
```

---

## 3. Rust 侧职责（数据层）

| 模块文件 | 职责 | 关键功能 |
|---------|-----|---------|
| `commands/fund.rs` | 基金数据查询 | 调用外部接口获取全量基金列表、实时估值、历史净值 |
| `commands/holdings.rs` | 持仓 CRUD | 新增/修改/删除持仓记录，返回给前端展示 |
| `commands/network.rs` | HTTP 请求封装 | 系统代理支持、8秒超时、失败退避重试、Referer 伪装 |
| `database/schema.rs` | 表结构定义 | holdings 表、adjustments 表、settings 表初始化 |
| `database/holdings.rs` | 持仓数据操作 | 加密存储份额、成本价，查询返回明文给前端 |
| `database/history.rs` | 调整记录存储 | 分红/加仓记录，支持撤销回溯 |
| `tray.rs` | 托盘逻辑 | 根据时段生成 Tooltip 文案 |

---

## 4. Vue 侧职责（业务逻辑层）

| 模块 | 职责 | 关键逻辑 |
|-----|-----|---------|
| `realtime/stores` | 交易时间状态机 | 判断当前时段：等待开盘/竞价/连续交易/午休/收盘，控制刷新行为 |
| `realtime/services` | 刷新调度器 | 定时触发刷新、并发控制（最多3个同时请求）、假数据过滤 |
| `holdings/stores` | 持仓计算 | 成本价计算公式、分红再投自动重算、持仓占比计算 |
| `floating-ball/stores` | 悬浮球状态 | 位置记忆、穿透模式开关、边缘吸附触发 |
| `floating-ball/components` | 悬浮球渲染 | Lv1静止/Lv2悬停/Lv3展开三级交互、边缘隐藏动画 |
| `settings/stores` | 用户偏好 | 刷新频率、颜色偏好（红涨绿跌）、悬浮球透明度 |

---

## 5. 数据库表结构

### holdings 表（持仓数据）
```sql
CREATE TABLE holdings (
    id INTEGER PRIMARY KEY,
    fund_code TEXT NOT NULL,           -- 基金代码
    fund_name TEXT,                    -- 基金名称
    shares REAL NOT NULL,              -- 持有份额
    cost_price REAL NOT NULL,          -- 成本价
    total_cost REAL,                   -- 总投入本金
    buy_date TEXT,                     -- 买入日期
    created_at INTEGER,
    updated_at INTEGER
);
```

### adjustments 表（调整记录）
```sql
CREATE TABLE adjustments (
    id INTEGER PRIMARY KEY,
    holding_id INTEGER NOT NULL,       -- 关联持仓
    type TEXT NOT NULL,                -- 'dividend' | 'add' | 'reduce'
    amount REAL,                       -- 金额/份额
    date TEXT,
    note TEXT,
    created_at INTEGER
);
```

### settings 表（用户偏好）
```sql
CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT
);
```

---

## 6. Tauri 配置要点

### tauri.conf.json 关键配置
```json
{
  "productName": "天天基金监控",
  "identifier": "com.tiantian.fund-monitor",
  "version": "0.1.0",
  "build": {
    "frontendDist": "../dist",
    "devUrl": "http://localhost:5173"
  },
  "app": {
    "windows": [
      {
        "label": "main",
        "title": "基金监控",
        "width": 800,
        "height": 600,
        "visible": false,
        "decorations": true
      },
      {
        "label": "floating-ball",
        "title": "悬浮球",
        "width": 60,
        "height": 60,
        "decorations": false,
        "transparent": true,
        "alwaysOnTop": true,
        "visible": true
      }
    ],
    "trayIcon": {
      "iconPath": "icons/icon.png",
      "iconAsTemplate": true
    }
  },
  "plugins": {
    "sql": {
      "preload": ["sqlite:holdings.db"]
    }
  }
}
```

---

## 7. 前端路由规划

| 路径 | 页面 | 说明 |
|-----|-----|-----|
| `/` | Dashboard | 主界面（概览卡片 + 持仓列表） |
| `/holdings` | HoldingsManage | 持仓管理（新增/编辑/调整） |
| `/settings` | Settings | 设置页面 |
| `/detail/:code` | FundDetail | 基金详情（历史净值图表） |

---

## 8. 依赖清单

### 前端依赖 (package.json)
- vue@3.x
- vue-router@4.x
- pinia@2.x
- naive-ui@2.x
- @tauri-apps/api@2.x

### Rust 依赖 (Cargo.toml)
- tauri@2.x
- tauri-plugin-sql (with sqlcipher feature)
- tauri-plugin-http
- serde / serde_json
- chrono (时间处理)
- tokio (异步)

---

## 9. 性能目标对照

| 需求指标 | 实现策略 |
|---------|---------|
| 安装包 < 80MB | Tauri 不打包 Chromium，Naive UI 轻量 |
| 运行内存 < 150MB | Tauri 使用系统 WebView，Rust 内存效率高 |
| CPU 静止 < 0.5% | 悬浮球静止时停止动画，仅监听鼠标事件 |
| 日流量 < 50MB | 懒加载接口3/4/5，并发控制3个请求 |

---

**设计完成，待用户确认后生成实施计划。**