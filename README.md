# PS 光盘交易系统

一个基于 **React + Koa + MongoDB** 的 PlayStation 光盘交易系统，包含面向买家的**用户端**、面向运营者的**管理端**，以及抓取 PlayStation Store 港服数据的**游戏栏目**（最新打折 / 最新游戏 / 预购 / 全部游戏）。

项目采用前后端分离结构，根目录下包含两个独立工程：

| 目录 | 说明 | 技术栈 | 端口 |
|---|---|---|---|
| [`client/`](./client) | 前端（用户端 + 管理端） | React 18 + Vite 5 + Ant Design 5 | 5173 |
| [`server/`](./server) | 后端服务 | Koa 2 + Mongoose 8 + MongoDB | 3001 |

---

## 功能特性

### 用户端

- **光盘商城**：光盘列表，支持关键词搜索、PS4 / PS5 类型筛选、分类筛选、排序（最新 / 销量 / 价格）与分页。
- **光盘详情**：中英文名称、厂商、编号、区域、语言、发售日期、图集、库存、销量；支持「全新 / 二手」购买方式切换并实时显示单价。
- **购物车结算**：修改数量与购买方式，使用内部点卡余额一键下单。
- **我的订单**：查看历史订单明细，可取消已支付订单（退回点数并恢复库存）。
- **点卡充值**：输入卡号与密码兑换点卡，余额实时刷新。

### PS Store 游戏栏目

- 顶部导航新增 **最新打折 / 最新游戏 / 预购 / 全部游戏** 四个栏目，数据来自 PlayStation Store 港服的官方接口（AJAX / GraphQL JSON）。
- 支持分页浏览、价格与折扣展示，点击卡片跳转 PS Store 商品详情页。
- **手动刷新**：管理员可在栏目页点击「刷新数据」触发抓取；普通用户首次访问栏目时后端会自动补齐一次数据。

### 管理端

- **数据概览**：光盘、订单、用户、销售额等关键统计。
- **光盘维护**：新增 / 编辑 / 删除，封面上传与图集上传，价格设置（原价 / 二手价 / 打折价及起止日期），上下架与库存管理。
- **点卡管理**：批量生成点卡并查看列表与使用状态。
- **订单管理**：查看全部订单及明细。
- **用户管理**：查看用户列表与点卡余额。

---

## 技术栈

| 层 | 选型 |
|---|---|
| 前端 | React 18、Vite 5、react-router-dom 6、Ant Design 5、@ant-design/icons、axios、dayjs |
| 后端 | Node.js（>= 18）、Koa 2、@koa/router、Mongoose 8、JWT、bcryptjs、koa-body、koa-static |
| 数据库 | MongoDB（本地安装 / 云数据库 / 开发用 mongodb-memory-server） |

---

## 目录结构

```
PlayStationDiscTrading/
├── README.md                # 本文件：项目总览
├── .gitignore
├── client/                  # 前端工程（详见 client/README.md）
│   ├── index.html
│   ├── vite.config.js       # 端口 5173，/api 与 /uploads 代理到后端
│   └── src/
│       ├── api/             # axios 实例与接口封装
│       ├── components/      # 布局与通用组件
│       ├── hooks/           # 自定义 hooks（如 useIsMobile）
│       ├── pages/           # 页面（含 pages/admin 管理端页面）
│       ├── store/           # 登录态 Context
│       ├── App.jsx          # 路由表
│       └── main.jsx         # 入口
└── server/                  # 后端工程（详见 server/README.md）
    ├── .env.example         # 环境变量示例
    ├── public/uploads/      # 上传文件目录（对外 /uploads）
    └── src/
        ├── app.js           # Koa 应用装配
        ├── index.js         # 启动入口（连库 → 种子 → 监听）
        ├── config/          # 配置（含 PS Store 抓取配置）
        ├── db/              # MongoDB 连接
        ├── middlewares/     # 鉴权 / 异常处理
        ├── models/          # 数据模型
        ├── controllers/     # 业务控制器
        ├── routes/          # 路由定义
        ├── services/        # PS Store 抓取服务
        └── utils/           # 工具（jwt / price / response / seed）
```

---

## 快速开始

> 需要 Node.js >= 18，并准备一个 MongoDB（本地安装、云数据库，或用内存版免安装）。

### 1. 启动后端

```bash
cd server
npm install
cp .env.example .env      # 按需修改配置
npm run dev               # nodemon 热重启；或 npm start
```

启动成功后：

```
[db] MongoDB 连接成功
[seed] 已初始化种子数据: ...
[server] PS 光盘交易系统服务端已启动: http://localhost:3001
```

### 2. 启动前端

```bash
cd client
npm install
npm run dev
```

浏览器打开 http://localhost:5173/ 即可访问。

> 受限网络下 npm 官方源不可用时，可切换镜像源：`npm install --registry=https://registry.npmmirror.com`

---

## 环境变量

后端环境变量见 `server/.env`（参考 [`server/.env.example`](./server/.env.example)）：

| 变量 | 默认值 | 说明 |
|---|---|---|
| `PORT` | `3001` | 服务监听端口 |
| `USE_MEMORY_DB` | `false` | 是否使用内存版 MongoDB（免安装，重启数据清空） |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/ps_disc` | `USE_MEMORY_DB=false` 时的数据库地址 |
| `JWT_SECRET` | `ps-disc-trading-secret` | JWT 密钥，生产环境务必修改 |
| `JWT_EXPIRES_IN` | `7d` | token 有效期 |

前端接口基址固定为 `/api`，开发时由 Vite 代理转发到后端，无需额外配置；生产部署由反向代理转发 `/api` 与 `/uploads` 即可。

---

## 页面与路由

| 路径 | 页面 | 权限 |
|---|---|---|
| `/login` · `/register` | 登录 / 注册 | 公开 |
| `/` | 光盘商城首页 | 公开 |
| `/psstore/deals` | 最新打折 | 公开 |
| `/psstore/new` | 最新游戏 | 公开 |
| `/psstore/preorder` | 预购 | 公开 |
| `/psstore/all` | 全部游戏 | 公开 |
| `/disc/:id` | 光盘详情 | 公开 |
| `/cart` · `/orders` · `/recharge` | 购物车 / 我的订单 / 点卡充值 | 登录 |
| `/admin` · `/admin/discs` · `/admin/pointcards` · `/admin/orders` · `/admin/users` | 数据概览 / 光盘维护 / 点卡管理 / 订单管理 / 用户管理 | 管理员 |

---

## 后端接口概览

统一前缀 `/api`，响应体为 `{ code, message, data }`，`code === 0` 表示成功；鉴权使用 `Authorization: Bearer <token>`。

| 分组 | 前缀 | 说明 |
|---|---|---|
| 鉴权 | `/api/auth` | 注册、登录、获取当前用户 |
| 光盘 | `/api/discs` | 列表 / 详情 / 分类（公开），增删改（管理员） |
| 购物车 | `/api/cart` | 购物车增删改查（登录） |
| 订单 | `/api/orders` | 下单、我的订单、订单管理、取消 |
| 点卡 | `/api/pointcards` | 兑换（登录），列表 / 批量生成（管理员） |
| 管理端 | `/api/admin` | 图片上传、用户列表、统计 |
| PS Store | `/api/psstore` | `GET /tabs`、`GET /list`（公开），`POST /sync` 手动刷新（管理员） |

> 完整的字段说明与请求示例见 [`server/README.md`](./server/README.md)。

---

## PS Store 栏目数据抓取

四个栏目的数据从 PlayStation Store 港服（`https://store.playstation.com/zh-hans-hk/pages/latest`）背后的 GraphQL 接口抓取：

- 抓取逻辑位于 [`server/src/services/psstore.service.js`](./server/src/services/psstore.service.js)，栏目分类 ID 与抓取页数在文件中定义。
- 抓取配置（接口地址、持久化查询签名、单页条数、抓取页数）位于 [`server/src/config/index.js`](./server/src/config/index.js) 的 `psStore` 字段。
- 采用**覆盖式更新**：每次同步先清空该栏目旧数据再写入新数据。
- **手动刷新**：登录管理员账号后，进入任一栏目页点击「刷新数据」即可触发；也可调用 `POST /api/psstore/sync`（body 传 `tab` 只刷单个栏目，不传则刷新全部）。

> 说明：单栏目落库数量由 `psStore.pageSize × pages` 决定，如需更多数据可调整该配置。

---

## 初始账号

首次启动且数据库为空时自动写入种子数据：

| 角色 | 账号 | 密码 |
|---|---|---|
| 超级管理员 | `admin` | `YueMing802` |
| 演示用户 | `demo` | `demo123` |

同时会初始化 8 款示例光盘与若干示例点卡（点卡卡号密码在启动日志中打印）。

---

## 局域网访问

前后端均已监听 `0.0.0.0`，同一局域网内的设备可直接访问：

```bash
# 查看本机局域网 IP（macOS）
ipconfig getifaddr en0
```

- 前端：`http://<本机IP>:5173/`（页面内的 `/api`、`/uploads` 请求由 Vite 代理转发到后端）
- 后端接口：`http://<本机IP>:3001/api/...`

> 若局域网设备无法访问，请检查 macOS 防火墙是否放行 `node` 接受传入连接。

---

## 构建部署

```bash
# 前端构建，产物输出到 client/dist/
cd client && npm run build

# 后端生产启动
cd server && npm start
```

生产环境建议使用 Nginx 等反向代理：将 `/api` 与 `/uploads` 转发到后端（3001），其余静态资源指向 `client/dist`。
