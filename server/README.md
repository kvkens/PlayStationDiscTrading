# PS 光盘交易系统 · 服务端

基于 **Koa2 + MongoDB(Mongoose)** 的 PlayStation 光盘交易系统服务端，提供光盘管理、购物车、订单结算（内部点卡支付）、点卡生成与充值、图片上传等能力。

## 技术栈

| 类别 | 选型 |
|---|---|
| 运行时 | Node.js >= 18（开发使用 20.x） |
| Web 框架 | Koa 2 + @koa/router |
| 数据库 | MongoDB + Mongoose 8 |
| 鉴权 | JWT（jsonwebtoken）+ bcryptjs |
| 上传 | koa-body（multipart，formidable） |
| 静态资源 | koa-static |
| 开发数据库 | mongodb-memory-server（免安装 MongoDB） |

## 目录结构

```
server/
├── .env                  # 本地环境变量（已被 .gitignore 忽略）
├── .env.example          # 环境变量示例
├── package.json
├── public/
│   └── uploads/          # 光盘图片上传目录（对外访问前缀 /uploads）
└── src/
    ├── index.js          # 启动入口：连接数据库 → 灌入种子数据 → 监听端口
    ├── app.js            # Koa 应用装配（异常处理、CORS、body、静态资源、路由）
    ├── config/index.js   # 读取环境变量、创建上传目录
    ├── db/index.js       # MongoDB 连接（支持内存版）
    ├── middlewares/
    │   ├── error.js      # 统一异常处理
    │   └── auth.js       # JWT 鉴权 / 管理员校验
    ├── models/           # User / Disc / Cart / Order / PointCard
    ├── controllers/      # 各业务控制器
    ├── routes/           # 路由定义
    └── utils/
        ├── jwt.js        # token 签发与校验
        ├── price.js      # 价格计算（原价 / 二手价 / 日期打折价）
        ├── response.js   # 统一成功响应
        └── seed.js       # 种子数据初始化
```

## 快速开始

```bash
cd server
npm install
npm run dev        # 开发模式（nodemon 热重启）
# 或
npm start          # 生产模式
```

启动成功后输出：

```
[db] 使用内存版 MongoDB: mongodb://127.0.0.1:xxxxx/ps_disc
[db] MongoDB 连接成功
[seed] 已初始化种子数据: ...
[server] PS 光盘交易系统服务端已启动: http://localhost:3001
```

> 首次使用内存版数据库时，`mongodb-memory-server` 会自动从 `fastdl.mongodb.org` 下载对应平台的 mongod 二进制（约 100MB），需要外网。下载后缓存在本地，后续启动无需再次下载。

### 局域网访问

服务端默认监听所有网卡（`0.0.0.0` / `::`），无需额外配置，同一局域网内的设备即可直接访问：

```bash
# 查看本机局域网 IP（macOS）
ipconfig getifaddr en0
```

- 后端接口：`http://<本机IP>:3001/api/...`（例如 `http://192.168.2.93:3001/api/health`）
- 前端开发时由 Vite 代理访问后端，局域网用户访问前端页面即可，无需直连后端（见 [../client/README.md](../client/README.md)）

> 若局域网设备无法访问，检查 macOS 防火墙是否放行 `node` 接受传入连接。

## 环境变量（`.env`）

| 变量 | 默认值 | 说明 |
|---|---|---|
| `PORT` | `3001` | 服务监听端口 |
| `USE_MEMORY_DB` | `true` | 是否使用内存版 MongoDB |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/ps_disc` | `USE_MEMORY_DB=false` 时使用的真实数据库地址 |
| `JWT_SECRET` | `ps-disc-trading-secret` | JWT 密钥，生产环境务必修改 |
| `JWT_EXPIRES_IN` | `7d` | token 有效期 |

**切换到真实 MongoDB：**

```env
USE_MEMORY_DB=false
MONGODB_URI=mongodb://127.0.0.1:27017/ps_disc
# 或云数据库
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/ps_disc
```

> 内存版数据库数据保存在进程内，**服务重启后数据清空并按种子规则重新初始化**；需要持久化请使用真实 MongoDB。

### 本地 MongoDB 的启停

本项目默认使用本机安装的 MongoDB，相关路径：

| 项 | 路径 |
|---|---|
| 可执行文件 | `~/mongodb/bin/mongod` |
| 数据目录 | `~/mongodb-data` |
| 日志文件 | `~/mongodb-data/mongod.log` |

**启动数据库**（以守护进程方式运行在 `127.0.0.1:27017`）：

```bash
~/mongodb/bin/mongod --dbpath ~/mongodb-data --logpath ~/mongodb-data/mongod.log --port 27017 --bind_ip 127.0.0.1 --fork
```

**关闭数据库**：

```bash
kill -TERM $(lsof -t -iTCP:27017 -sTCP:LISTEN)
```

**验证是否运行**：

```bash
lsof -nP -iTCP:27017 -sTCP:LISTEN || echo "数据库未运行"
```

> 说明：`--fork` 需搭配 `--logpath` 使用（守护进程方式）；自 MongoDB 7.0 起 `mongod --shutdown` 已移除，关闭请使用终止信号（SIGTERM/SIGINT，mongod 会优雅关闭）。

### 受限网络下的安装与下载

若 npm 官方源不可用，可切换镜像源：

```bash
npm install --registry=https://registry.npmmirror.com
```

若 mongod 二进制下载受限，可通过镜像环境变量指定（写入 `.env` 或启动前 export）：

```env
MONGOMS_DOWNLOAD_MIRROR=https://your-mirror.example.com/mongodb
MONGOMS_VERSION=7.0.14
```

## 数据模型

### User 用户

| 字段 | 类型 | 说明 |
|---|---|---|
| `username` | String | 用户名，唯一 |
| `password` | String | bcrypt 加密，查询默认不返回 |
| `nickname` | String | 昵称 |
| `email` | String | 邮箱 |
| `role` | String | `user` \| `admin` |
| `points` | Number | 内部点卡余额（点） |

### Disc 光盘

| 字段 | 类型 | 说明 |
|---|---|---|
| `nameCn` / `nameEn` | String | 中文名称 / 英文名称 |
| `type` | String | 光盘类型：`PS4` \| `PS5` |
| `manufacturer` | String | 厂商 / 发行商 |
| `code` | String | 光盘编号 |
| `category` | String | 类型说明（游戏分类） |
| `region` | String | 版本区域（港版 / 日版等） |
| `language` | String | 语言 |
| `releaseDate` | Date | 发售日期 |
| `description` | String | 详细说明 |
| `cover` | String | 封面图 URL |
| `images` | String[] | 图集 URL |
| `stock` | Number | 库存 |
| `sales` | Number | 累计销量 |
| `prices` | Object | 价格信息，见下 |
| `status` | String | `on` 上架 \| `off` 下架 |

`prices` 结构：

| 字段 | 说明 |
|---|---|
| `original` | 原价 |
| `secondHand` | 二手价 |
| `discount` | 打折价 |
| `discountStart` / `discountEnd` | 打折价的生效起止日期 |

返回给前端的对象会附带 `priceInfo`：`{ original, secondHand, discount, discountStart, discountEnd, discountActive, currentNewPrice }`。

**价格计算规则**（[src/utils/price.js](src/utils/price.js)）：
- 二手购买：单价 = `secondHand`
- 全新购买：若当前时间落在 `[discountStart, discountEnd]` 内且 `discount > 0`，单价 = `discount`；否则 = `original`
- 下单时由服务端重新计算，前端展示与结算价格以服务端为准

### Cart 购物车

| 字段 | 说明 |
|---|---|
| `user` | 用户 ID（唯一，一人一车） |
| `items[].disc` | 光盘 ID |
| `items[].quantity` | 数量 |
| `items[].purchaseType` | `new` 全新 \| `secondHand` 二手 |

### Order 订单

| 字段 | 说明 |
|---|---|
| `orderNo` | 订单号（`PS` + 时间戳 + 随机码） |
| `user` | 下单用户 |
| `items[]` | 商品快照：`disc`、`nameCn`、`nameEn`、`type`、`cover`、`purchaseType`、`unitPrice`、`quantity`、`subtotal` |
| `totalAmount` | 支付点数总计 |
| `status` | `paid` 已支付 \| `cancelled` 已取消 |
| `paidAt` | 支付时间 |

### PointCard 点卡

| 字段 | 说明 |
|---|---|
| `code` / `password` | 卡号 / 密码 |
| `faceValue` | 面值（点） |
| `status` | `unused` \| `used` |
| `usedBy` / `usedAt` | 使用者 / 使用时间 |

## 接口约定

- 统一前缀 `/api`
- 统一响应体：`{ "code": 0, "message": "ok", "data": ... }`，`code === 0` 表示成功
- 鉴权方式：请求头 `Authorization: Bearer <token>`
- 错误响应使用 HTTP 状态码 + `{ code, message }`（401 未登录 / 403 无权限 / 400 参数或业务错误 / 404 不存在）

### 健康检查

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/health` | 服务健康状态 |

### 鉴权 `/api/auth`

| 方法 | 路径 | 权限 | 说明 |
|---|---|---|---|
| POST | `/api/auth/register` | 公开 | 注册，参数 `username` / `password` / `nickname?` / `email?` |
| POST | `/api/auth/login` | 公开 | 登录，返回 `{ token, user }` |
| GET | `/api/auth/me` | 登录 | 获取当前用户信息（含点卡余额） |

### 光盘 `/api/discs`

| 方法 | 路径 | 权限 | 说明 |
|---|---|---|---|
| GET | `/api/discs` | 公开 | 列表。查询参数：`type`、`keyword`、`category`、`status`(管理端可传 `all`)、`sort`(`new`/`sales`/`priceAsc`/`priceDesc`)、`page`、`pageSize` |
| GET | `/api/discs/meta/categories` | 公开 | 在售光盘分类列表 |
| GET | `/api/discs/:id` | 公开 | 详情 |
| POST | `/api/discs` | 管理员 | 新增光盘 |
| PUT | `/api/discs/:id` | 管理员 | 更新光盘 |
| DELETE | `/api/discs/:id` | 管理员 | 删除光盘 |

> 普通用户列表默认只返回 `status=on` 的上架光盘。

**新增/更新光盘请求体示例：**

```json
{
  "nameCn": "战神：诸神黄昏",
  "nameEn": "God of War Ragnarok",
  "type": "PS5",
  "manufacturer": "Santa Monica Studio",
  "code": "ECAS-00001",
  "category": "动作冒险",
  "region": "港版",
  "language": "简体中文 / 英语",
  "releaseDate": "2022-11-09T00:00:00.000Z",
  "description": "奎托斯与阿特柔斯的北欧冒险。",
  "cover": "/uploads/xxxx.jpg",
  "images": ["/uploads/a.jpg", "/uploads/b.jpg"],
  "stock": 25,
  "status": "on",
  "prices": {
    "original": 568,
    "secondHand": 320,
    "discount": 398,
    "discountStart": "2026-12-01T00:00:00.000Z",
    "discountEnd": "2026-12-31T00:00:00.000Z"
  }
}
```

### 购物车 `/api/cart`（均需登录）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/cart` | 获取购物车（含每项单价、小计、合计） |
| POST | `/api/cart` | 加入购物车，参数 `discId`、`quantity?`、`purchaseType?` |
| PUT | `/api/cart/:itemId` | 修改购物项，参数 `quantity?`、`purchaseType?` |
| DELETE | `/api/cart/:itemId` | 移除购物项 |
| DELETE | `/api/cart` | 清空购物车 |

### 订单 `/api/orders`

| 方法 | 路径 | 权限 | 说明 |
|---|---|---|---|
| POST | `/api/orders` | 登录 | 用购物车结算下单，扣除点卡余额、扣库存、清空购物车 |
| GET | `/api/orders/mine` | 登录 | 我的订单 |
| GET | `/api/orders` | 管理员 | 订单列表，参数 `status`、`page`、`pageSize` |
| GET | `/api/orders/:id` | 本人/管理员 | 订单详情 |
| PUT | `/api/orders/:id/cancel` | 本人/管理员 | 取消订单，退回点卡并恢复库存 |

下单失败场景：购物车为空、含已下架商品、库存不足、点卡余额不足。

### 点卡 `/api/pointcards`

| 方法 | 路径 | 权限 | 说明 |
|---|---|---|---|
| POST | `/api/pointcards/redeem` | 登录 | 兑换点卡，参数 `code`、`password`，成功后累加余额 |
| GET | `/api/pointcards` | 管理员 | 点卡列表，参数 `status`、`page`、`pageSize` |
| POST | `/api/pointcards/generate` | 管理员 | 批量生成，参数 `count`(1~100)、`faceValue` |

### 管理端 `/api/admin`

| 方法 | 路径 | 权限 | 说明 |
|---|---|---|---|
| POST | `/api/admin/upload` | 管理员 | 图片上传（`multipart/form-data`，字段名 `file`），返回 `{ url, name, size }` |
| GET | `/api/admin/users` | 管理员 | 用户列表，参数 `keyword`、`page`、`pageSize` |
| GET | `/api/admin/stats` | 管理员 | 数据概览统计 |

## 种子数据

首次启动且集合为空时自动初始化：

| 类型 | 内容 |
|---|---|
| 管理员 | `admin` / `admin123`（初始 100000 点） |
| 普通用户 | `demo` / `demo123`（初始 2000 点） |
| 光盘 | 8 款示例游戏（含 PS4 / PS5，部分含生效中的打折价） |
| 点卡 | 4 张随机卡号密码，面值 500 / 500 / 1000 / 2000 点（卡号密码在启动日志中打印） |

## 计费说明

内部点卡按 **1 点 = 1 元** 结算。商品价格单位为元，下单时按 `totalAmount` 等额扣减用户 `points`。

## 上传说明

- 上传目录：`server/public/uploads`（不存在时启动自动创建）
- 访问地址：`/uploads/<文件名>`（由 koa-static 托管 `server/public`）
- 单文件大小上限：10MB
- 仅管理员可上传（`POST /api/admin/upload`）

## npm scripts

| 命令 | 说明 |
|---|---|
| `npm run dev` | nodemon 热重启开发 |
| `npm start` | 直接启动 |
