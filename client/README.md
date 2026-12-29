# PS 光盘交易系统 · 客户端

基于 **React 18 + Vite 5 + Ant Design 5** 的 PlayStation 光盘交易系统前端，包含面向买家的用户端（浏览、购物车、点卡结算、充值）与面向运营者的管理端（光盘维护、点卡管理、订单与用户管理）。

## 技术栈

| 类别 | 选型 |
|---|---|
| 框架 | React 18 |
| 构建工具 | Vite 5 |
| 路由 | react-router-dom 6 |
| UI 组件库 | Ant Design 5 + @ant-design/icons |
| HTTP 客户端 | axios |
| 日期处理 | dayjs（+ zh-cn 本地化） |
| 语言 | JavaScript（JSX，`type: module`） |

## 目录结构

```
client/
├── index.html              # 入口 HTML
├── vite.config.js          # Vite 配置（端口 5173、/api 与 /uploads 代理）
├── package.json
└── src/
    ├── main.jsx            # 入口：ConfigProvider(zhCN) + AntdApp + Router + AuthProvider
    ├── App.jsx             # 路由表（用户端 / 管理端）
    ├── styles.css          # 全局样式
    ├── api/
    │   ├── http.js         # axios 实例：注入 token、解包响应、401 跳登录
    │   └── index.js        # 全部后端接口方法封装
    ├── store/
    │   └── AuthContext.jsx # 登录态 Context（user/token，localStorage 持久化）
    ├── components/
    │   ├── PrivateRoute.jsx# 路由守卫（登录校验 / 管理员校验）
    │   ├── UserLayout.jsx  # 用户端布局（导航栏、购物车角标、点卡余额）
    │   ├── AdminLayout.jsx # 管理端布局（侧边栏菜单）
    │   ├── DiscCard.jsx    # 光盘卡片
    │   ├── DiscCover.jsx   # 封面图（缺图时渐变占位）
    │   └── UploadField.jsx # 图片上传（单图 CoverUpload / 多图 ImagesUpload）
    └── pages/
        ├── Login.jsx       # 登录
        ├── Register.jsx    # 注册
        ├── Home.jsx        # 光盘列表（搜索 / 类型 / 分类 / 排序 / 分页）
        ├── DiscDetail.jsx  # 光盘详情（购买方式切换、加购、立即购买）
        ├── Cart.jsx        # 购物车（点卡结算下单）
        ├── Orders.jsx      # 我的订单（查看 / 取消）
        ├── Recharge.jsx    # 点卡充值
        └── admin/
            ├── Dashboard.jsx        # 数据概览
            ├── DiscManage.jsx       # 光盘维护（CRUD + 图片上传 + 价格设置）
            ├── PointCardManage.jsx  # 点卡管理（批量生成 / 列表）
            ├── OrderManage.jsx      # 订单管理
            └── UserManage.jsx       # 用户管理
```

## 快速开始

> 客户端依赖服务端接口，**请先启动服务端**（默认 `http://localhost:3001`，见 [../server/README.md](../server/README.md)）。

```bash
cd client
npm install
npm run dev
```

启动成功后：

```
  VITE v5.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
```

浏览器打开 http://localhost:5173/ 即可访问。

> 受限网络下 npm 官方源不可用时，可切换镜像源安装：
> ```bash
> npm install --registry=https://registry.npmmirror.com
> ```

## 开发代理

开发环境下前端通过 Vite 代理访问后端，无需处理跨域（[vite.config.js](vite.config.js)）：

| 前端路径 | 代理目标 | 说明 |
|---|---|---|
| `/api` | `http://localhost:3001` | 后端接口 |
| `/uploads` | `http://localhost:3001` | 上传的图片静态资源 |

接口基址为 `/api`（在 [src/api/http.js](src/api/http.js) 中配置），因此无需在前端写死后端地址；生产部署时由反向代理或网关转发 `/api` 与 `/uploads` 即可。

## 局域网访问

开发服务器已开启 `host`（[vite.config.js](vite.config.js) 中 `server.host: true`），会监听 `0.0.0.0`，同一局域网内的设备可直接访问：

```bash
# 查看本机局域网 IP（macOS）
ipconfig getifaddr en0
```

启动后终端会同时打印本机与局域网地址：

```
  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

同一局域网内的手机 / 电脑访问 `Network` 地址即可打开系统；页面内的 `/api`、`/uploads` 请求由 Vite 代理转发到后端（需后端同时运行）。

> 若局域网设备无法访问，检查 macOS 防火墙是否放行 `node` 接受传入连接；本机 IP 由路由器分配，可能变化，重连后用上述命令重新确认。

## 路由说明

| 路径 | 页面 | 权限 |
|---|---|---|
| `/login` | 登录 | 公开 |
| `/register` | 注册 | 公开 |
| `/` | 光盘列表首页 | 公开 |
| `/disc/:id` | 光盘详情 | 公开 |
| `/cart` | 购物车 | 登录 |
| `/orders` | 我的订单 | 登录 |
| `/recharge` | 点卡充值 | 登录 |
| `/admin` | 数据概览 | 管理员 |
| `/admin/discs` | 光盘维护 | 管理员 |
| `/admin/pointcards` | 点卡管理 | 管理员 |
| `/admin/orders` | 订单管理 | 管理员 |
| `/admin/users` | 用户管理 | 管理员 |

未匹配的路径会重定向到首页 `/`。路由定义见 [src/App.jsx](src/App.jsx)。

## 鉴权机制

- 登录/注册成功后，`token` 与 `user` 写入 `localStorage`，由 [src/store/AuthContext.jsx](src/store/AuthContext.jsx) 通过 React Context 全局提供。
- 请求时由 axios 请求拦截器自动携带 `Authorization: Bearer <token>`（[src/api/http.js](src/api/http.js)）。
- 响应拦截器统一解包后端 `{ code, message, data }` 中的 `data`；遇到 `401` 自动清除本地登录态并跳转登录页。
- [PrivateRoute](src/components/PrivateRoute.jsx) 负责路由守卫：未登录访问受保护页面跳转 `/login`；传入 `admin` 时校验管理员角色，非管理员不可进入 `/admin`。

## 接口封装

所有后端调用集中在 [src/api/index.js](src/api/index.js)，按业务分组：

| 分组 | 方法 |
|---|---|
| 鉴权 | `login` / `register` / `me` |
| 光盘 | `listDiscs` / `getDisc` / `getCategories` / `createDisc` / `updateDisc` / `deleteDisc` |
| 购物车 | `getCart` / `addToCart` / `updateCartItem` / `removeCartItem` / `clearCart` |
| 订单 | `createOrder` / `myOrders` / `adminOrders` / `cancelOrder` |
| 点卡 | `redeemCard` / `listCards` / `generateCards` |
| 管理端 | `uploadImage` / `listUsers` / `stats` |

## 页面功能

### 用户端

- **首页**：光盘列表，支持关键词搜索、PS4/PS5 类型筛选、分类筛选、排序（最新/销量/价格）与分页；卡片展示封面、类型标签、价格（含打折标记）。
- **详情页**：展示中英文名称、厂商、编号、类型说明、区域、语言、发售日期、图集、库存、销量；支持「全新 / 二手」购买方式切换并实时显示当前单价，可加入购物车或立即购买。
- **购物车**：修改数量与购买方式、移除商品、查看每项单价与小计及合计；使用内部点卡余额一键结算下单。
- **我的订单**：查看历史订单及明细，可取消已支付订单（退回点数并恢复库存）。
- **点卡充值**：输入卡号与密码兑换点卡，成功后余额实时刷新。

### 管理端

- **数据概览**：光盘、订单、用户、销售额等关键统计。
- **光盘维护**：光盘的新增 / 编辑 / 删除；封面上传（单图）与图集上传（多图）；价格设置（原价、二手价、打折价及打折起止日期）；上下架与库存管理。
- **点卡管理**：批量生成点卡（指定数量与面值）并查看点卡列表及使用状态。
- **订单管理**：查看全部订单及明细。
- **用户管理**：查看用户列表与点卡余额。

> 价格说明：商品价格单位为元，内部点卡按 **1 点 = 1 元** 结算；打折价在设定的起止日期内自动生效，最终结算价以服务端计算为准。

## 构建与预览

```bash
npm run build      # 产出到 dist/
npm run preview    # 本地预览构建产物
```

## npm scripts

| 命令 | 说明 |
|---|---|
| `npm run dev` | 启动开发服务器（Vite，端口 5173，热更新） |
| `npm run build` | 生产构建，输出到 `dist/` |
| `npm run preview` | 预览生产构建产物 |
