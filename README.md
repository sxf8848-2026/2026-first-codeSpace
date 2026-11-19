# 每日待办 - Web 版

一个本地运行的现代 Todo 工作台，基于 React + Vite + TypeScript 重构。

## 功能

- 每日待办：按日期管理任务，支持前一天、后一天和回到今天。
- 日常总控台：打开应用先看到今日概览、习惯打卡和今日重点任务。
- 本周待办：按当前日期所在自然周维护本周事项。
- 每月待办：在左侧栏进入独立视图，支持按年月查看和维护月任务。
- 每周快递：在左侧栏进入独立视图，记录本周快递并维护未取/已取状态。
- 灵感记录：在左侧栏进入独立视图，记录每日灵感，支持搜索、置顶、编辑和归档。
- 视频灵感：在左侧栏进入独立视图，整理高价值视频，支持渠道筛选、搜索、置顶、编辑和归档。
- 元学习力：在左侧栏进入独立视图，沉淀学习能力卡片，支持搜索、掌握程度筛选、编辑和归档。
- 习惯打卡：维护每日固定习惯，按真实今天打卡并显示连续天数。
- 真棒记录：按日期记录当天值得纪念或有价值的事情。
- 默认任务：首次打开当天会自动补充默认任务。
- 任务状态：未完成、进行中、已完成。
- 标签分类：全部、未分类、生活、学习、工作。
- 优先级：高、中、低。
- 搜索筛选：支持按任务标题和描述搜索。
- 进度统计：展示当天完成数量和完成百分比。
- 任务操作：添加、编辑、删除、拖拽排序、清除已完成。
- 继承昨日：把昨天未完成任务复制到今天，并保留标签、描述和优先级。
- 每日邮件提醒：每天晚上 21:00（北京时间）向指定邮箱发送未完成和进行中每日待办；当天全部完成则不发送。
- 历史回顾：查看已有日期的完成情况，并可跳转到对应日期。
- 主题切换：浅色和深色主题。

## 技术栈

- React
- TypeScript
- Vite
- lucide-react
- Node 本地 API
- 项目目录 JSON 文件持久化

## 运行

首次运行先安装依赖：

```bash
npm install
```

启动开发服务器：

```bash
npm run dev
```

这个命令会同时启动：

- 前端页面：http://127.0.0.1:5173/
- 本地数据 API：http://127.0.0.1:5174/

构建生产版本：

```bash
npm run build
```

运行测试：

```bash
npm run test
```

## 每日邮件提醒（QQ 邮箱）

邮件提醒只在本地后端运行时生效。复制 `.env.example` 为 `.env`，填写 QQ 邮箱和 SMTP 授权码：

```bash
Copy-Item .env.example .env
```

- `TODO_SMTP_USER`：QQ 发件邮箱。
- `TODO_SMTP_PASS`：QQ 邮箱 SMTP 授权码，**不是** QQ 登录密码。
- `TODO_MAIL_TO`：用于手机查看提醒的收件邮箱。

启动 `npm run dev` 后，后端会在每天晚上 21:00（北京时间）检查真实当天的每日待办。仅当存在“未完成”或“进行中”任务时发送；服务在该时刻未运行则不会补发。`.env` 不会被提交到 Git。

## 目录

```text
src/
├── components/        # 页面区域、任务卡片、弹窗和基础控件
├── hooks/             # 撤销/重做等状态逻辑
├── services/          # 项目文件 API、localStorage 兜底和数据归一化
├── App.tsx            # 主应用状态与业务编排
├── constants.ts       # 状态、标签、默认任务等常量
├── date.ts            # 日期格式化和日期计算
├── main.tsx           # React 入口
├── styles.css         # 全局 UI 样式
└── types.ts           # Todo 类型定义
```

```text
server/
├── index.mjs          # 本地 JSON 数据 API
├── schema.mjs         # 后端写入校验
└── dev.mjs            # 同时启动前端和后端
```

```text
todo-data/
├── todos.json    # 待办数据
└── prefs.json    # 主题等偏好
```

## 数据存储

应用会优先通过本地 API 把数据保存到项目目录下的 `todo-data/`。

如果本地 API 没启动，前端会临时退回到浏览器 `localStorage`，避免页面不可用。正式使用时建议始终通过 `npm run dev` 启动。

原 Python/tkinter 版本文件已统一移动到 `legacy/`，作为历史实现参考。

## 手机访问与云端部署

当前代码已支持部署到一台云服务器，通过手机浏览器访问，并可在浏览器菜单中选择“添加到主屏幕”作为轻量 App 使用。第一版不需要微信小程序或原生 App。

### 部署边界

- 这是单账户私人工作台：开启登录后，数据 API 只接受已登录会话。
- 前端和 API 必须同域 HTTPS 部署；Node API 默认只监听 `127.0.0.1:5174`，由 Caddy 反向代理公开 HTTPS 页面。
- `todos.json`、`prefs.json` 放在服务器持久化磁盘，不上传到 Git；每天 03:30 自动备份，默认保留 14 份。
- 两台设备同时修改同一份数据时，后保存的一方会收到“请刷新后再保存”的提示，不会静默覆盖远端数据。
- PWA 仅用于安装入口和应用壳；离线时不允许编辑或排队同步，避免把过期数据写回服务器。

### 服务器准备

1. 购买并完成备案的国内云服务器和域名，将域名 A 记录指向服务器公网 IP。
2. 在服务器创建运行目录 `/opt/daily-focus`、持久化数据目录 `/var/lib/daily-focus/data` 和备份目录 `/var/lib/daily-focus/backups`，运行账户为 `daily-focus`。
3. 将本项目上传到 `/opt/daily-focus`，执行：

```bash
npm ci
npm run build
```

4. 首次迁移时，在服务停止状态下将本机 `todo-data/todos.json` 与 `todo-data/prefs.json` 复制到 `/var/lib/daily-focus/data/`。
5. 在服务器创建权限为 `600` 的 `/etc/daily-focus.env`。可参考 `.env.example`，但绝不可提交真实密码、SMTP 授权码或会话密钥。

```dotenv
TODO_REQUIRE_AUTH=true
TODO_AUTH_PASSWORD_HASH=使用下方命令生成的结果
TODO_SESSION_SECRET=至少32个随机字符
TODO_COOKIE_SECURE=true
TODO_DATA_DIR=/var/lib/daily-focus/data
TODO_BACKUP_DIR=/var/lib/daily-focus/backups
TODO_BACKUP_KEEP=14
TODO_SMTP_USER=你的QQ邮箱
TODO_SMTP_PASS=QQ邮箱SMTP授权码
TODO_MAIL_TO=手机收件邮箱
```

在安全终端内临时设置密码并生成哈希（不要把明文放入 `.env`）：

```bash
TODO_AUTH_PASSWORD='请替换成至少12位密码' npm run auth:hash
```

6. 将 `deploy/Caddyfile` 中的 `todo.example.com` 改成实际域名，安装 Caddy 并加载该配置；Caddy 会负责 HTTPS 证书和将 `/api/*` 代理到本机 API。
7. 把 `deploy/daily-focus.service`、`deploy/daily-focus-backup.service`、`deploy/daily-focus-backup.timer` 安装到 systemd，执行：

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now daily-focus.service
sudo systemctl enable --now daily-focus-backup.timer
```

8. 用手机访问 `https://你的域名`，登录后通过浏览器菜单选择“添加到主屏幕”。验证任务新增、刷新后仍存在、两台设备冲突提示以及备份是否生成。

实际购买云服务器、域名、备案和把私有数据上传到你的云账户需要由你本人完成或明确授权后再执行。
