# 系统变更记录

本文件记录当前 Web 主线版本的重要变更。旧版 Python/tkinter 桌面应用的历史记录保留在 `legacy/CHANGELOG.md`。

## 维护规则

以后每次功能落地后，在本文件顶部追加一个新版本或新日期条目，并至少包含：

- 改了什么：说明本次功能、修复或重构的结果。
- 涉及文件：列出主要修改过的文件或目录。
- 验证结果：记录已运行的测试、构建、语法检查或手动验证。
- 注意事项：记录启动方式、数据兼容、需要重启服务、已知限制等。

---

## 2026-12-07

### 优化年度计划编辑框高度

- 年度计划编辑状态下的目标说明输入框会随内容自动增长。
- 输入框高度限制在 80px 至 360px，超过最大高度后在输入框内部滚动。
- 仅影响年度计划编辑框，不改变年度目标数据结构和其他页面。

### 涉及文件

- `src/services/annualPlans.ts`
- `src/components/AppSections.tsx`
- `src/styles.css`
- `tests-web/annualPlans.test.mjs`

### 验证结果

- `npm run test`：350 项通过。
- `npm run build`、`node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 当前采用 360px 最大高度，未进行浏览器手工视觉验收。

---

## 2026-12-07

### 新增“人生经验”页面

- 在“私人复盘”下新增“人生经验”入口，用于记录每天沉淀的所悟、所得。
- 支持手动选择经验日期、标题和正文，多条记录按月份分组并按日期倒序展示。
- 支持标题/正文搜索、编辑和删除；旧数据缺少该集合时自动按空列表兼容。

### 涉及文件

- `src/types.ts`
- `src/constants.ts`
- `src/services/lifeExperiences.ts`
- `src/services/storage.ts`
- `src/services/sidebarNavigation.ts`
- `src/components/AppSections.tsx`
- `src/App.tsx`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/lifeExperiences.test.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/sidebarNavigation.test.mjs`
- `tests-web/storage.test.mjs`

### 验证结果

- `npm run test`：349 项通过。
- `npm run build`、`node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 本页面当前独立记录人生经验，不自动从日记生成，也不包含标签、置顶或提醒功能。

---

## 2026-12-07

### 待整理内容与奖励转化

- 在“已整理文章&视频”页顶部新增可折叠的待整理区，可维护文章或视频标题、类型与来源链接。
- 待整理项可直接进入即时整理奖励弹窗；领取成功后原子生成奖励记录并移除待整理项。
- 已整理记录新增内容类型和来源链接，旧记录兼容为空值；有来源时可直接打开查看。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/pendingOrganizedContents.ts`
- `src/services/rewards.ts`
- `src/services/storage.ts`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/pendingOrganizedContents.test.mjs`

### 验证结果

- `npm run test`：343 项通过。
- `npm run build`、`node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过（构建保留既有产物体积提示）。

### 注意事项

- 待整理领取固定匹配名称为“整理一篇高质量的视频或者文章”的奖励规则；规则缺失或停用时不会自动改选其他规则。

---

## 2026-12-04

### 思维导图常用页面标记

- 思维导图子菜单新增始终可见的星标，可直接设为或取消“常用”，不触发页面跳转。
- 左侧栏总控台下方新增“常用”区，按最近标记优先展示；总控台不参与标记，数量不限。
- 常用页面保存在偏好配置中，旧配置自动兼容为空列表。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/sidebarNavigation.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `server/schema.mjs`
- `tests-web/sidebarNavigation.test.mjs`
- `tests-web/storage.test.mjs`
- `tests-web/schema.test.mjs`

### 验证结果

- `npm run test`：340 项通过。
- `npm run build`、`node --check server/schema.mjs`、`git diff --check`：通过（构建保留既有产物体积提示）。

### 注意事项

- 本次仅扩展偏好设置，不修改 Todo 业务数据。

---

## 2026-12-04

### 总控台功能导航双列布局

- 所有展开的功能导航分组在桌面宽度下统一以双列展示子菜单，奇数项自然保持最后一项左对齐。
- 窄屏回退单列；保留原有菜单顺序、点击跳转、折叠状态和动态连线计算。

### 涉及文件

- `src/styles.css`
- `tests-web/dashboardMindMap.test.mjs`

### 验证结果

- `npm run test`：336 项通过。
- `npm run build`、`git diff --check`：通过（构建保留既有产物体积提示）。

### 注意事项

- 本次不调整侧栏导航配置或功能数据。

---

## 2026-12-04

### 个人奖励规则分页

- 奖励规则按现有搜索、状态筛选和序号排序后，以每页 6 条展示。
- 新增上一页、页码和下一页导航；搜索、状态筛选和新增规则后回到第 1 页。
- 编辑规则时禁用分页；未编号规则仍支持当前页内拖拽排序。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/rewards.ts`
- `src/styles.css`
- `tests-web/rewards.test.mjs`

### 验证结果

- `npm run test`：335 项通过。
- `npm run build`、`git diff --check`：通过（构建保留既有产物体积提示）。

### 注意事项

- 本次不改变奖励规则数据、领取记录和统计口径。

---

## 2026-12-04

### 已整理文章&视频卡片优化

- 每条整理记录改用与“个人奖励”一致的暖色卡片层级：标题、即时/金额标签、已整理状态与关联信息分区展示。
- 保持原有搜索、编辑和奖励关联逻辑不变；编辑按钮调整至卡片右下区域。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/styles.css`
- `tests-web/organizedContents.test.mjs`

### 验证结果

- `npm run test`：333 项通过。
- `npm run build`、`git diff --check`：通过（构建保留既有产物体积提示）。

### 注意事项

- 本次仅调整展示结构与样式，不修改既有整理记录或奖励金额。

---

## 2026-12-04

### 已整理文章&视频

- 在“私人复盘”下新增“已整理文章&视频”页面，直接展示即时整理奖励的领取记录。
- 即时领取新增必填标题与内容；同一条领取记录同时保存奖励关联、标题和内容，避免重复数据。
- 新页面支持标题/内容搜索与编辑；即时整理奖励不再允许删除，确保奖励和内容始终一一对应。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/organizedContents.ts`
- `src/services/rewards.ts`
- `src/services/sidebarNavigation.ts`
- `server/schema.mjs`
- `tests-web/organizedContents.test.mjs`

### 验证结果

- `npm run test`：332 项通过。
- `npm run build`：通过（保留既有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 数据版本升级至 `66`；历史即时领取记录缺少标题时显示为“未命名整理”，可手动编辑补齐。

---

## 2026-12-03

### 即时整理奖励

- 固定奖励规则可开启“即时领取，需记录整理内容”；此类规则不受每日或每周次数限制，并隐藏补领入口。
- 点击领取会先要求填写整理内容；同一天可多次领取，每次都会新增独立奖励记录。
- 领取记录直接展示一行整理内容摘要；历史记录继续保留为空。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/rewards.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `server/schema.mjs`
- `tests-web/rewards.test.mjs`
- `tests-web/schema.test.mjs`

### 验证结果

- `npm run test`：330 项通过。
- `npm run build`：通过（保留既有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 数据版本升级至 `65`；已有奖励规则与领取记录会分别默认关闭内容记录、保留空内容。

---

## 2026-12-02

### 年度目标自定义序号排序

- 年度目标新增必填正整数序号，同一年内唯一，并按序号从小到大显示。
- 历史目标保留为“未编号”，统一排在已编号目标后；编辑保存时需要手动补齐序号。
- 已归档目标也会占用年度序号，避免恢复时发生冲突。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/annualPlans.ts`
- `src/services/storage.ts`
- `server/schema.mjs`
- `tests-web/annualPlans.test.mjs`
- `tests-web/schema.test.mjs`

### 验证结果

- `npm run test`：329 项通过。
- `npm run build`：通过（保留既有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 数据版本升级至 `64`；后端允许历史目标使用 `null` 序号，但拒绝缺失或非法值。

---

## 2026-12-02

### 年度目标难度评估

- 年度目标新增高、中、低难度评估；新增和编辑保存时必须选择。
- 历史目标不会自动推断难度，统一显示“待评估”，可在编辑时手动补齐。
- 年度目标卡片展示难度标签，并支持按全部、待评估、高、中、低筛选。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/annualPlans.ts`
- `src/services/storage.ts`
- `server/schema.mjs`
- `tests-web/annualPlans.test.mjs`
- `tests-web/schema.test.mjs`

### 验证结果

- `npm run test`：328 项通过。
- `npm run build`：通过（保留现有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 数据版本升级至 `63`；后端允许历史目标使用 `null` 难度，但拒绝缺失或非法值。

---

## 2026-11-30

### 每日待办跨天自动继承

- 自动继承不再固定读取昨天，而是读取最近一次成功进入工作台当天的未完成待办；间隔多日再次进入时也能继承。
- 复用既有自动继承日期记录，不新增数据字段或接口；同一天再次进入不会重复创建任务。
- 保留手动“继承昨日”按钮的原有行为。

### 涉及文件

- `src/services/storage.ts`
- `src/services/dailyTasks.ts`
- `tests-web/dailyTasks.test.mjs`

### 验证结果

- `npm run test`：328 项通过。
- `npm run build`：通过（保留现有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 首次使用新版但没有历史自动进入记录时，只会记录当天，不会猜测来源日期。

---

## 2026-11-26

### 婚姻经营准则库

- 在“成长经验”新增“婚姻经营”页面，用于沉淀长期准则；支持自定义必填分类、标题和具体说明。
- 准则支持搜索、分类筛选、置顶、编辑和归档，并接入统一撤销/重做与项目文件保存。
- 数据版本升级至 `62`；旧数据会自动补充空的 `marriagePrinciples` 列表，后端拒绝缺失或字段非法的准则记录。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/marriagePrinciples.ts`
- `src/services/storage.ts`
- `server/schema.mjs`
- `tests-web/marriagePrinciples.test.mjs`

### 验证结果

- `npm run test`：327 项通过。
- `npm run build`：通过（保留现有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。
- 本地开发服务重启后，前端与 API 健康检查均返回 `200`。

### 注意事项

- 本次不包含打卡、事件关联、来源字段或总控台统计；归档准则默认不在列表显示，但保留于项目数据中。

---

## 2026-11-26

### 全局背景选择

- 工作区右上角新增带调色板图标的背景主题下拉框，可在所有页面直接切换六套既有背景并立即保存。
- 移除设置弹窗中重复的页面背景选项；主题数据结构、项目文件保存、深色模式兼容和已有背景预设均保持不变。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/components/dialogs.tsx`
- `src/styles.css`
- `tests-web/backgroundThemes.test.mjs`

### 验证结果

- `npm run test`：321 项通过。
- `npm run build`：通过（保留现有产物体积提示）。
- `git diff --check`：通过。
- 本地开发服务下完成 1440px 桌面与 720px 窄屏视觉检查：下拉框位置、当前主题名称、页面操作区避让和响应式布局均正常。

### 注意事项

- 仅复用现有六套主题，不支持自定义颜色或背景图片。

---

## 2026-11-26

### 左侧导航极简专业化

- 左侧导航改为统一品牌色强调的极简布局：品牌区、总控台入口、分组标题、菜单项、数量徽标与底部设置区均采用更清晰、低干扰的层级。
- 当前项使用柔和品牌色和圆角边框，悬浮与键盘焦点状态保持克制；保留原有菜单分组、折叠逻辑、数量和页面跳转。
- 窄屏横向导航同步适配新样式；不同背景主题和深色模式继续沿用现有主题变量。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/styles.css`
- `tests-web/sidebarNavigation.test.mjs`

### 验证结果

- `npm run test`：320 项通过。
- `npm run build`：通过（保留现有产物体积提示）。
- `git diff --check`：通过。
- 本地开发服务下完成 1440px 桌面与 720px 窄屏视觉检查：菜单层级、当前项、数量徽标、底部操作区和响应式布局均正常。

### 注意事项

- 仅涉及前端呈现与无障碍焦点样式，不修改任务数据、偏好结构、后端接口或导航配置。

---

## 2026-11-20

### AI预学习备注

- AI预学习记录新增可选多行备注，新增、编辑、列表展示和关键词搜索均支持该字段。
- 完成并转入 AI学习时，备注会预填到“学习收获”，原预学习记录也会继续保留备注供回溯。
- 数据版本升级至 `61`；旧记录会自动补充空备注，后端仅接受字符串备注。

### 验证结果

- `npm run test`：319 项通过。
- `npm run build`：通过（保留现有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

---

## 2026-11-20

### 全局背景主题

- 设置弹窗新增“外观”区域，可在默认工作台、薄荷绿、天空蓝、暖杏、薰衣草、深夜六套背景主题之间切换。
- 背景主题会同步应用到页面、侧栏、工作区和卡片，并与原有浅色／深色模式独立组合、即时保存。
- 偏好数据新增 `backgroundTheme`；旧数据会自动使用默认工作台，后端拒绝缺失或未知主题值。

### 验证结果

- `npm run test`：319 项通过。
- `npm run build`：通过（保留现有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。
- 未执行桌面与窄屏人工视觉验证：当前环境没有已配置的浏览器视觉自动化。

---

## 2026-11-19

### 手机互联与云端部署准备

- 新增单账户会话登录、登录失败限流与安全 Cookie；在 HTTPS 云端部署时，未登录用户不能读取或写入待办与偏好数据。
- 项目数据目录支持通过 `TODO_DATA_DIR` 指向服务器持久化磁盘；保留 ETag 版本锁，并在另一台设备先保存时明确提示刷新，避免静默覆盖。
- 增加可安装的 PWA 清单、应用图标和服务工作线程；新增每日数据备份脚本、Caddy/systemd 部署模板以及云端部署说明。
- 扩展 `.env.example`，加入账号哈希、会话密钥、持久化目录及备份配置；真实凭据继续只保留在服务器环境文件中。

### 注意事项

- 本次只交付部署就绪代码与配置模板，未购买云服务器/域名、未上传本地数据、未配置真实 SMTP 或账号密码。
- PWA 不支持离线编辑或离线同步，避免旧缓存覆盖云端数据。

### 验证结果

- `npm run test`：316 项通过（含账户密码哈希、签名会话、Cookie 与失败限流测试）。
- `npm run build`：通过（保留现有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、邮件、认证及脚本模块语法检查、`git diff --check`：通过。
- 本地临时服务冒烟验证：未登录读取返回 `401`，登录后可读取待办数据；测试数据和进程已清理。

---

## 2026-11-19

### 总控台功能导航思维导图布局

- 功能导航改为一级菜单独占一行的横向思维导图：一级节点在左、连线居中，二级页面改为逐行展示的分支节点。
- 一级节点会在展开分支中垂直居中；每个二级节点由独立柔和曲线从一级节点直接连接，收起时曲线不会残留。
- 动效调整为节点依次出现与克制的连接线流光，并继续尊重系统“减少动态效果”设置。

### 验证结果

- `npm run test`：312 项通过。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

---

## 2026-11-19

### 总控台功能导航视觉优化

- 功能导航改为分栏主题色卡片流：总控台入口升级为状态卡，一级分栏使用不同低饱和主题色，二级页面保持纵向入口。
- 新增卡片依次入场、渐变光感、流光、悬停位移、图标反馈和展开内容入场效果；系统开启减少动态效果时会自动停用相关动画。
- 保留全部既有导航结构、折叠规则和直接跳转能力，并强化键盘聚焦样式。

### 验证结果

- `npm run test`：通过。
- `npm run build`：通过。

---

## 2026-11-19

### 总控台功能导航

- 总控台在“今日重点”下方新增功能导航，展示独立的总控台入口及全部一级分栏、二级页面。
- 一级分栏首次默认全部展开，并支持在当前总控台页面内折叠；二级页面可直接跳转，菜单数据复用侧栏导航配置。

### 验证结果

- `npm run test`：通过。
- `npm run build`：通过。

---

## 2026-11-19

### 侧栏导航顺序

- 将“个人管理”整体移动至“日常计划”之后、“阅读灵感”之前；分栏内全部页面顺序保持不变。

### 验证结果

- `npm run test`：通过。
- `npm run build`：通过。

---

## [60.0.0] - 2026-11-19

### AI预学习

- 在“个人管理”中新增“AI预学习”，位于“AI学习”之前；用于收集待学习的 AI 视频和课程，支持标题、类型、AI 方向、优先级、来源和链接。
- 页面默认展示待学习内容，并提供待学习、高优先级、视频、课程统计，以及关键词、类型、方向、优先级和状态组合筛选；列表按优先级和更新时间排序。
- 待学内容可编辑或删除；“完成并转入 AI学习”仅预填学习表单，保存学习收获后才建立转入关联。转入记录只读，AI学习卡片会标注“来自 AI预学习”；删除关联的学习记录时会同时删除其来源待学记录。
- 数据版本升级至 `60`，新增 `aiPrelearningRecords`，并为 `aiLearnedContents` 增加 `prelearning_id`。旧数据会补空数组和空关联，后端会校验类型、优先级、时间戳及双向关联一致性。

### 验证结果

- `npm run test`：通过（308 项）。
- `npm run build`：通过（保留现有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。
- 未执行桌面与窄屏人工页面验证：当前环境没有已配置的浏览器视觉自动化。

---

## [59.0.0] - 2026-11-16

### 个人护肤类型管理

- 个人护肤页新增“类型管理”入口，支持长期新增、内联重命名、删除及上移/下移排序；系统预设与自定义类型均可管理。
- 新增、编辑和筛选统一使用已维护的类型列表；删除类型后，关联产品自动改为“其他”，若“其他”已被删除则改为“未分类”。
- 重命名类型会同步更新关联产品；旧数据中的固定英文类型会自动迁移为中文名称。
- 数据版本升级至 `59`，新增 `skincareCategories`；后端校验类型名称唯一、产品类型关联合法，并允许未分类产品。

### 验证结果

- `npm run test`：通过（302 项）。
- `npm run build`：通过（保留现有产物体积提示）。
- 桌面与窄屏人工页面验证待执行：当前环境没有已配置的浏览器视觉自动化。

---

## [58.0.0] - 2026-11-16

### 年度计划

- 在“日常计划”中新增“年度计划”入口，位于每月待办与快递管理之间；支持按年份新建、查看历史或未来年度目标。
- 年度目标支持标题、分类、说明和 0–100 进度；提供关键词、分类及进行中/已完成/已归档筛选，默认按进行中与已完成分组并按最近更新时间排序。
- 新增年度汇总（目标总数、完成数、平均进度、分类统计）；归档目标默认隐藏但保留在统计中，并可通过“已归档”筛选恢复。
- 数据版本升级至 `58`，新增按年份保存的 `annualPlans`；旧数据会归一化为空对象，后端同步校验年份、字段与进度范围。

### 验证结果

- `npm run test`：通过（299 项）。
- `npm run build`：通过（保留现有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。
- 未执行桌面与窄屏人工页面验证：当前环境没有已配置的浏览器视觉自动化。

---

## [57.0.0] - 2026-11-12

### 个人奖励手动序号排序

- 奖励规则新增全局唯一正整数序号；新增时必须填写，旧规则保持“未编号”，编辑旧规则时必须补充序号。
- 启用、已停用、全部和搜索结果统一按序号升序展示；未编号规则始终位于末尾，且仅可在同状态单独视图中拖动排序。
- 数据版本升级至 `57`；旧数据缺少序号时归一化为 `null`，后端拒绝非法或重复序号。

### 验证结果

- `npm run test`：通过（293 项）。
- `npm run build`：通过（保留现有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。
- 未执行桌面与窄屏人工页面验证：当前环境缺少浏览器视觉自动化所需配置。

---

## [55.0.0] - 2026-11-12

### 每日待办必做标记与提醒

- 每日任务新增“必做”标记：新增时可设置、编辑时可调整；仅作用于当天，不会成为默认任务或随继承延续到明天。
- 任务卡片显示必做徽标；同一状态下必做任务优先显示，完成进度区域显示当天剩余必做数量。
- 每日未完成提醒邮件单列必做任务，并在标题中标注剩余必做数量；普通分组不重复展示。
- 数据版本升级至 `55`；旧任务缺少该字段时按非必做归一化，后端校验必做字段为布尔值。

### 验证结果

- `npm run test`：通过（291 项）。
- `npm run build`：通过（保留现有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`node --check server/emailReminder.mjs`、`git diff --check`：通过。

---

## [54.0.0] - 2026-11-11

### AI 漫剧评级功能

- AI 漫剧新增 `SSS`、`SS`、`S` 手动评级：新建时必须选择，已有记录维持未评级并可在编辑时补充或清除。
- 卡片显示评级徽标；新增评级筛选，可与关键词、题材筛选组合，列表仍严格按序号排序。
- 数据版本升级至 `54`；旧记录缺少评级时归一化为 `null`，后端仅接受三种合法评级或 `null`。

### 验证结果

- `npm run test`：通过（289 项）。
- `npm run build`：通过（保留现有产物体积提示）。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

---

## [53.0.0] - 2026-11-11

### AI 漫剧手动序号与排序

- AI 漫剧新增唯一正整数序号；新增和编辑时必须填写，重复或非法序号会阻止保存。
- 列表、搜索与题材筛选统一按序号从小到大排序；旧记录保持未编号并排在最后，未编号记录沿用原观看日期排序。
- 数据版本升级至 `53`；旧数据缺少序号时归一化为 `null`，后端同步校验有效正整数或 `null`。

### 验证结果

- `npm run test`：通过（289 项）。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

---

## [52.1.0] - 2026-11-10

### 每日邮件摘要与未完成提醒

- 本地后端增加每天晚上 21:00（北京时间）的每日待办邮件检查：仅当存在未完成或进行中任务时，向配置的邮箱发送摘要。
- 邮件按进行中、未完成分组展示任务标题、优先级、标签和描述；服务未运行时不补发，发送失败只记录日志，不影响待办 API。
- 新增 QQ SMTP 的 `.env.example` 配置说明；授权码与收件邮箱仅保存在本机 `.env`，不会写入任务数据或 Git。

### 涉及文件

- `server/emailReminder.mjs`
- `server/index.mjs`
- `tests-web/emailReminder.test.mjs`
- `.env.example`、`README.md`

### 验证结果

- `npm run test`：通过（288 项）。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/emailReminder.mjs`、`git diff --check`：通过。
- 未执行真实 SMTP 投递：未提供 QQ SMTP 授权码或测试收件邮箱。

### 注意事项

- QQ 邮箱必须使用 SMTP 授权码，不能填写 QQ 登录密码。
- 未提供真实邮箱授权信息时，无法在本机执行真实邮件投递验证。

---

## [52.0.0] - 2026-11-10

### 每日待办自动继承昨日未完成任务

- 每天首次打开时自动检查昨天的每日待办，继承未完成和进行中任务；进行中任务继承后重置为未完成。
- 新增 `auto_carry_applied` 日期标记，保证当天自动检查只执行一次；删除已继承任务后重新打开也不会自动补回。
- 只检查昨天，不补历史断档；历史和未来日期不自动继承；“继承昨日”按钮保留，并与自动入口共享去重规则。
- 自动与手动继承都会按修剪后的任务标题去重，并跳过专属“起床”任务，避免影响每日起床时间记录和习惯联动。

### 涉及文件

- `src/App.tsx`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `server/`
- `tests-web/`

### 验证结果

- `npm run test`：通过（284 项）。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 数据版本升级至 `52`；后端 Schema 更新后需重启 `npm run dev`。
- 未引入提醒、设置开关、断档回溯或历史日期自动继承。

---

## [56.0.0] - 2026-11-12

### 新增往日时光页面

- 在“个人管理”中新增“往日时光”，位于“个人衣柜”之后，用于按人生阶段记录过去发生的事情。
- 记录支持标题、人生阶段、事情经过、阶段内置顶、编辑和归档；页面支持关键词搜索、阶段筛选及按阶段分组展示。
- 预设人生阶段为童年、学生时代、大学、工作初期、工作阶段；自定义阶段从未归档记录汇总，并按首次使用顺序排在预设阶段之后。
  - 数据版本升级至 `56`，新增 `pastMemories` 独立数据数组；旧数据自动补为空数组，后端同步校验必填字段。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/pastMemories.ts`
- `src/services/storage.ts`
- `src/services/sidebarNavigation.ts`
- `src/types.ts`
- `src/styles.css`
- `server/`
- `tests-web/`

### 验证结果

  - `npm run test`：通过（291 项）。
  - `npm run build`：通过（保留现有产物体积提示）。
  - `node --check server/index.mjs`、`node --check server/schema.mjs` 与 `git diff --check`：通过。

### 注意事项

- 后端 Schema 已更新；完成部署后需重启 `npm run dev`。
- 本次不记录精确事件日期、人物、地点、照片或分类，也不提供归档恢复和手动阶段排序。

---

## [50.0.0] - 2026-11-05

### 新增网友经验页面

- 在“个人管理”中新增“网友经验”，位于“个人已学习”和“个人衣柜”之间，用于独立记录网上看到的实用经验。
- 每条记录支持标题、经验内容、适用场景、来源平台、原链接、分类、置顶和归档；来源与分类支持预设候选和自定义值复用。
- 页面新增未归档总数、本月新增、分类数量和来源数量统计；分类与来源统计可点击筛选，并可与关键词搜索组合使用。
- 数据版本升级至 `50`，新增 `onlineExperiences` 独立数据数组；旧数据自动补为空数组，后端同步校验必填字段。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/onlineExperiences.ts`
- `src/services/storage.ts`
- `src/services/sidebarNavigation.ts`
- `src/types.ts`
- `src/styles.css`
- `server/`
- `tests-web/`

### 验证结果

- `npm run test`：通过（276 项）。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 后端 Schema 已更新；完成部署后需重启 `npm run dev`。
- 本次不迁移其他记录，不加入总控台，也不提供归档恢复、图表或设置页选项管理。

---

## [49.1.0] - 2026-11-05

### 个人奖励阶梯档位下拉简化

- 所有阶梯奖励移除卡片内重复的档位块，只保留“请选择达成档位”下拉框和领取确认按钮。
- 普通领取和补领默认不选择档位；领取、升级成功后清空选择，切换补领日期时也会清空选择。
- 同档和低档仍可查看选择但不能重复领取，更高档继续按差额升级；固定奖励与既有奖励数据保持不变。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/styles.css`
- `tests-web/rewards.test.mjs`

### 验证结果

- `npm run test`：通过（269 项）。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 本次仅调整领取界面和前端选择状态，不修改数据版本、后端 Schema 或历史领取记录。

---

## [49.0.0] - 2026-11-05

### 起床任务与七点半起床习惯自动联动

- 每日待办的三个“7点30分之前”起床档位会自动完成同日“七点半起床”习惯；选择“7点半之后起床”或清空选项会取消同日打卡。
- 目标习惯新增稳定类型标识，改名后仍保持联动；归档后停止联动。联动日期内复选框只读，并提示“由每日待办自动同步”。
- 数据版本升级至 `49`，从 `2026-11-05` 起校准今天及历史日期，未来日期和更早的历史记录保持不变。
- 起床任务与习惯打卡在同一次数据更新中完成，可一起撤销和重做；后端同步校验习惯类型枚举。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/habits.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/`

### 验证结果

- `npm run test`：通过（269 项）。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 后端 Schema 已更新；完成部署后需重启 `npm run dev`。
- 本次仅联动现有“七点半起床”习惯，不扩展为通用规则配置。

---

## [48.0.0] - 2026-11-05

### 起床时间新增晚起档位

- “起床”下拉框新增“7点半之后起床”，与原有三个选项使用相同的自动完成、清空恢复和完成时间记录逻辑。
- `7:30` 仍归入“7点30分之前起床”；新增档位只表示晚于 `7:30`。
- 数据版本升级至 `48`，后端同步接受并校验新增的 `after_0730` 枚举值。

### 涉及文件

- `src/types.ts`
- `src/constants.ts`
- `src/services/wakeUpTasks.ts`
- `server/schema.mjs`
- `tests-web/`

### 验证结果

- `npm run test`：通过（263 项）。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 后端 Schema 已更新；完成部署后需重启 `npm run dev`。

---

## [47.0.0] - 2026-11-05

### 每日待办起床时间下拉

- 系统预设的“起床”任务新增三个固定起床时间选项；选择后自动完成，清空选择后恢复未完成。
- 起床任务使用稳定类型标识，修改任务名称后仍保留下拉能力；总控台不再允许绕过下拉框直接完成或设为进行中。
- 数据版本升级至 `47`，仅迁移 `2026-11-05` 及以后已有的“起床”默认任务，之前的历史记录和备注保持不变。
- 后端同步校验起床选项、完成状态和完成时间的一致性。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/components/TaskRow.tsx`
- `src/services/dailyTasks.ts`
- `src/services/storage.ts`
- `src/services/wakeUpTasks.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/schema.mjs`
- `tests-web/`

### 验证结果

- `npm run test`：通过（263 项）。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/schema.mjs`：通过。
- Computer Use 无法可靠确认当前浏览器 URL，桌面与窄屏真实页面检查未完成；未将其记录为通过。

### 注意事项

- 后端 Schema 已更新；完成部署后需重启 `npm run dev`。
- 起床时间目前固定为 7:10、7:20、7:30 三档，不支持自定义或复用于其他任务。

---

## [46.0.0] - 2026-11-05

### AI漫剧收藏库

- 在“个人管理”中新增“AI漫剧”入口，位于 AI学习之后、个人已学习之前，使用独立数据仓库，不会影响其他学习记录。
- 支持漫剧名称、推荐理由、题材、观看日期、来源与链接的新增、编辑、删除、搜索和题材筛选。
- 列表按观看日期倒序展示；未填写观看日期的记录统一置后，并按创建时间倒序排列。
- 数据版本升级至 `46`，旧数据会自动补充空的 AI 漫剧记录数组；后端同步校验必填字段、日期和时间字段。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/aiAnimeDramas.ts`
- `src/services/sidebarNavigation.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/aiAnimeDramas.test.mjs`

### 验证结果

- `npm run test`：通过（257 项）。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 后端 Schema 已更新；完成部署后需重启 `npm run dev`，才能把 AI漫剧数据稳定保存到项目文件。

---

## [45.0.0] - 2026-11-04

### 个人奖励：奖励消费

- 新增“奖励消费”入口，可记录消费用途、金额、消费日期和备注，并支持编辑、删除和确认保护。
- 页面顶部新增已消费与可用余额；可用余额基于“历史累计奖励 - 已消费”实时计算，余额为负时明确提示超支。
- 消费流水按消费日期、创建时间倒序展示，不影响已领取奖励流水和历史累计金额。
- 新增 `rewardExpenses` 数据模型、前端归一化、项目文件保存、localStorage 兜底和后端 Schema 校验；旧数据会自动补为空数组。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/rewards.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/`

### 验证结果

- `npm run test`：通过（253 项）。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/schema.mjs`、`git diff --check`：通过。

### 注意事项

- 后端 Schema 已更新，使用前需重启 `npm run dev`。

---

## [44.0.1] - 2026-11-04

### 历史累计金额构成弹窗优化

- 将“个人奖励”的历史累计金额构成改为按奖励规则汇总的单项手风琴；弹窗打开时全部收起，点击一条规则只展开该规则的领取明细。
- 规则汇总卡片新增完成次数、累计金额、最近奖励日期与展开状态提示；展开后的明细继续展示奖励日期或周范围、阶梯档位、补领标识、实际领取时间及金额。
- 不修改奖励数据、金额计算、后端接口或数据版本。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/styles.css`
- `tests-web/rewards.test.mjs`

### 验证结果

- `npm run test`：250/250 通过。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 关闭并重新打开弹窗后，规则明细会恢复为全部收起。

---

## [44.0.0] - 2026-11-03

### AI学习独立页面

- 在“个人管理”中新增独立的“AI学习”入口，位于个人奖励之后、个人已学习之前。
- AI学习使用独立 `aiLearnedContents` 数据仓库，支持内容类型、AI方向、完成日期、来源、链接和学习收获的新增、编辑、删除、筛选与搜索；不会影响“个人已学习”现有记录。
- 新增独立的累计、本月、内容类型、AI方向及最近 12 个月趋势统计；下方筛选不会改变顶部统计。
- 数据版本升级至 `44`，旧数据自动补充空的 AI 学习记录数组；后端同步校验固定 AI 方向及必填字段。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/aiLearnedContents.ts`
- `src/services/storage.ts`
- `src/services/sidebarNavigation.ts`
- `src/types.ts`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/aiLearnedContents.test.mjs`

### 验证结果

- `npm run test`：249/249 通过。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 后端 Schema 已更新；需重启 `npm run dev` 后，AI学习数据才能稳定保存到项目文件。

---

## [43.0.4] - 2026-11-01

### 个人衣柜卡片样式修复

- 修复衣柜专属卡片样式被后续通用 `.personal-item` 规则覆盖的问题。
- 当前物品和已归档物品现在都会稳定呈现品牌色左侧强调线、浅色背景、圆角和分层阴影。

### 涉及文件

- `src/styles.css`
- `tests-web/wardrobeItems.test.mjs`

### 验证结果

- `npm run test`：通过。
- `npm run build`：通过。
- `git diff --check`：通过。

---

## [43.0.3] - 2026-11-01

### 个人衣柜卡片视觉优化

- 个人衣柜当前物品和已归档物品统一采用类似“个人奖励”的立体卡片：浅色背景、品牌色左侧强调线、圆角、层次阴影和轻微悬停反馈。
- 保持现有双列布局、编辑、归档与恢复等交互不变。

### 涉及文件

- `src/styles.css`
- `tests-web/wardrobeItems.test.mjs`

### 验证结果

- `npm run test`：通过。
- `npm run build`：通过。
- `git diff --check`：通过。

---

## [43.0.2] - 2026-11-01

### 个人衣柜卡片边界优化

- 当前物品和已归档物品统一使用更清晰的卡片边界、圆角和轻微阴影，便于区分每条物品记录。
- 仅调整个人衣柜视觉样式，不改变数据、筛选或归档交互。

### 涉及文件

- `src/styles.css`
- `tests-web/wardrobeItems.test.mjs`

### 验证结果

- `npm run test`：243/243 通过。
- `npm run build`：通过。
- `git diff --check`：通过。

---

## [43.0.1] - 2026-11-01

### 改了什么

- 个人衣柜中有价格的物品，当前物品与已归档列表均改为红色加粗展示价格，便于快速识别价值信息。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/styles.css`
- `tests-web/wardrobeItems.test.mjs`

### 验证结果

- `npm run test`：242/242 通过。
- `npm run build`：通过。
- `git diff --check`：通过。

### 注意事项

- 无价格的物品不显示价格文本，其他个人衣柜字段与行为不变。

---

## [43.0.0] - 2026-11-01

### 改了什么

- 在“个人管理”下新增“个人衣柜”，用于整理全部已购物品，重点支持衣物、裤子、鞋子等穿戴物品。
- 支持物品名称、自由品类、购买日期、价格、来源和备注的新增与编辑；当前物品按购买日期倒序展示。
- 增加“当前物品 / 已归档”标签：当前物品可按关键词、品类和购买月份联合查询；已归档物品可搜索、按归档时间倒序查看并恢复。
- 数据新增 `wardrobeItems`，数据版本升级至 43；旧数据会自动补充空数组。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/wardrobeItems.ts`
- `src/services/storage.ts`
- `src/services/sidebarNavigation.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/wardrobeItems.test.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/sidebarNavigation.test.mjs`
- `tests-web/storage.test.mjs`

### 验证结果

- `npm run test`：241/241 通过。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 后端 Schema 已更新；如果开发服务正在运行，需要重启 `npm run dev` 后再保存个人衣柜数据。

---

## [42.0.0] - 2026-11-01

### 改了什么

- 快递管理增加“当前快递 / 已归档”双标签；已取和退货快递可确认归档，未取快递不提供归档入口。
- 已归档页以单列展示归档记录，支持名称搜索与清空、按归档时间倒序查看，并可一键恢复到原来的已取或退货看板列。
- 当前快递看板、侧栏数量和顶部统计均只统计未归档快递；归档仍保留序号、购买时间、平台、备注和状态。
- 快递数据新增软归档字段 `archived_at`，旧数据自动补为空值，数据版本升级至 42。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/deliveries.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/deliveries.test.mjs`
- `tests-web/schema.test.mjs`

### 验证结果

- `npm run test`：236/236 通过。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 后端 Schema 已更新；如果开发服务正在运行，需要重启 `npm run dev` 后再保存归档数据。

---

## [41.0.3] - 2026-11-01

### 改了什么

- 修正快递管理三列看板的纵向对齐：未取、已取、退货三列中的快递卡片均从列标题下方开始展示，不再因列高不一致而留出大块垂直空白。

### 涉及文件

- `src/styles.css`
- `tests-web/deliveries.test.mjs`

### 验证结果

- `npm run test`：234/234 通过。
- `npm run build`：通过。
- `node --check server/index.mjs`、`node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 仅调整前端布局，不涉及数据结构或后端，因此无需重启开发服务。

---

## [41.0.2] - 2026-11-01

### 改了什么

- 快递管理改为未取、已取、退货三列状态看板，搜索后的快递继续显示在所属状态列内。
- 移除重复的状态筛选按钮，顶部统计补充退货数量；窄屏保留三列并支持横向滚动。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/deliveries.ts`
- `src/styles.css`
- `tests-web/deliveries.test.mjs`

### 验证结果

- `npm run test`：通过，234/234。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 本次仅调整快递展示和搜索分组，不修改快递数据结构或保存格式。

---

## [41.0.1] - 2026-11-01

### 改了什么

- 快递管理的名称搜索框在存在关键词时显示“×”清空按钮，点击后立即清空搜索并恢复当前状态筛选下的全部快递。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/styles.css`
- `tests-web/deliveries.test.mjs`

### 验证结果

- `npm run test`：通过，234/234。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 本次仅增加前端交互与样式，不修改数据结构或 `TodoData.version`，无需重启后端。

## [41.0.0] - 2026-11-01

### 改了什么

- 快递编号现在支持正整数和负整数，但禁止 `0`、小数、非数字及超出安全整数范围的值。
- 快递继续按编号数值倒序展示，顺序为正数、`-1`、`-2`、`-3`……，未编号旧记录稳定排在最后。
- 正负编号统一执行全局唯一校验；旧快递不会被系统自动补充负数编号，仍由用户手动填写。
- `TodoData.version` 升级至 `41`，前端归一化和后端 Schema 同步支持负数编号。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/constants.ts`
- `src/services/deliveries.ts`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/deliveries.test.mjs`
- `tests-web/schema.test.mjs`

### 验证结果

- `npm run test`：通过，234/234。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 未直接修改 `todo-data/` 中的任何快递编号，未编号旧记录仍保持 `null`。
- 后端 Schema 已更新，使用前需要重启 `npm run dev`。

## [40.0.1] - 2026-11-01

### 改了什么

- 已取快递名称继续保留文字中间的删除线，并由浅灰色恢复为正常深色字体，提升可读性。
- 本次只调整展示样式，不修改快递状态、数据结构或 `TodoData.version`。

### 涉及文件

- `src/styles.css`
- `tests-web/deliveries.test.mjs`

### 验证结果

- `npm run test`：通过，234/234。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 这是纯前端样式调整，刷新页面即可生效，无需重启后端。

## [40.0.0] - 2026-11-01

### 改了什么

- “快递管理”将原来的取件复选框改为状态下拉框，支持直接选择“未取 / 已取 / 退货”。
- 新增快递默认状态为“未取”；状态筛选同步增加“退货”，名称搜索与状态筛选仍可组合使用。
- 全部快递数量包含退货记录，未取和已取数量分别只统计对应状态，不新增退货数量统计。
- `TodoData.version` 升级至 `40`；旧记录的 `picked` 布尔值会自动兼容迁移为三态状态，现有数据无需手工修改。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/deliveries.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/deliveries.test.mjs`
- `tests-web/schema.test.mjs`

### 验证结果

- `npm run test`：通过，234/234。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 本次没有直接修改 `todo-data/todos.json`；重启 `npm run dev` 后，旧快递状态会在加载时自动迁移并保存。
- 后端 Schema 已升级，正在运行旧版开发服务时必须重启后再保存新格式数据。
- 退货状态不记录单独时间，也不增加独立统计卡片。

## [39.0.0] - 2026-11-01

### 改了什么

- 将“每周快递”改造为“快递管理”，取消按周展示、历史查询和继承未取快递，所有历史快递统一进入全局列表。
- 全局列表按序号从大到小展示，未编号旧记录排在末尾；支持名称即时搜索，并可与“全部 / 未取 / 已取”状态筛选组合使用。
- 顶部和侧栏统计改为全局快递总数、未取数量和已取数量；总控台同步展示全部快递数量及未取数量。
- `TodoData.version` 升级至 `39`，旧 `weeklyDeliveries` 会在加载时按周次由新到旧稳定合并到 `deliveries`，新格式保存后不再输出旧字段。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/components/dialogs.tsx`
- `src/services/deliveries.ts`
- `src/services/history.ts`
- `src/services/sidebarNavigation.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/deliveries.test.mjs`
- `tests-web/history.test.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/sidebarNavigation.test.mjs`
- `tests-web/storage.test.mjs`

### 验证结果

- `npm run test`：通过，233/233。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 当前项目数据文件无需手工修改；重启 `npm run dev` 后，前端首次加载会自动完成旧按周数据的兼容迁移并保存为全局数组。
- 旧记录缺少序号时继续显示“未编号”，缺少购买日期时显示“购买时间未填写”，不会虚构数据。
- 后端 Schema 已更新，正在运行旧版开发服务时必须重启后再保存新格式数据。

## [38.1.0] - 2026-10-31

### 改了什么

- “每周快递历史查询”新增“按周查看”和“全部快递”两个标签页，原有按周查询及跳转行为保持不变。
- “全部快递”汇总全部历史周的快递明细，支持仅按快递名称即时搜索，并展示序号、平台、取件状态、购买时间、所属周次和备注。
- 全部历史快递继续复用序号倒序规则，未编号记录稳定排列在末尾；新增无历史数据和无匹配结果空状态。
- 本次仅扩展查询展示，不修改快递数据结构，也不升级 `TodoData.version`。

### 涉及文件

- `src/App.tsx`
- `src/components/dialogs.tsx`
- `src/services/history.ts`
- `src/services/weeklyDeliveries.ts`
- `src/styles.css`
- `tests-web/history.test.mjs`

### 验证结果

- `npm run test`：通过，240/240。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 搜索仅匹配快递名称，不匹配平台、备注或序号。
- 搜索结果为只读明细，不提供跳转、编辑或删除操作。
- 无数据迁移和后端 Schema 变更，刷新前端页面即可生效。

## [38.0.0] - 2026-10-31

### 改了什么

- 每周快递新增全历史唯一的手动序号；新增快递时序号必填，编辑旧快递时允许补充或修改序号。
- 当前周和历史周的快递均按序号从大到小展示，未编号的旧记录稳定排列在已编号记录之后。
- 快递卡片新增序号徽标；继承的未取快递保持未编号，避免自动占用全局序号。
- `TodoData.version` 升级至 `38`，同步更新前端归一化、项目文件保存和后端全历史唯一性校验。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/weeklyDeliveries.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/weeklyDeliveries.test.mjs`
- `tests-web/history.test.mjs`
- `tests-web/schema.test.mjs`

### 验证结果

- `npm run test`：通过，237/237。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 旧快递不会自动编号，缺少序号时归一化为 `null`，可后续逐条编辑补充。
- 删除快递后，其序号可以重新使用；序号允许跳号，但不能与任一历史快递重复。
- 后端 Schema 已更新，正在运行旧版 `npm run dev` 时需要重启后再保存新数据。

## [37.0.0] - 2026-10-30

### 改了什么

- 在“个人管理”下新增“个人已学习”页面，用于记录已完成的文章、课程、书籍、视频和其他学习成果。
- 支持标题、完成日期、来源、外部链接和学习收获的新增、编辑、删除，并支持关键词、类型和完成月份联合筛选。
- 新增历史累计、本月完成、内容类型分布和最近 12 个月学习趋势统计；统计始终基于全部学习记录。
- `TodoData.version` 升级至 `37`，新增 `learnedContents` 数据，并同步前端归一化、本地保存和后端校验。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/learnedContents.ts`
- `src/services/storage.ts`
- `src/services/sidebarNavigation.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/learnedContents.test.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/storage.test.mjs`
- `tests-web/sidebarNavigation.test.mjs`

### 验证结果

- `npm run test`：通过，231/231。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 旧数据缺少 `learnedContents` 时会自动补为空数组，不影响既有记录。
- 后端 Schema 已更新，正在运行旧版 `npm run dev` 时需要重启后再正式保存新数据。
- 趋势图使用原生 CSS 实现，未引入新的图表依赖。

## [36.0.1] - 2026-10-30

### 改了什么

- 个人奖励规则卡片调整为分层任务卡：拖拽手柄、标题、类型标签和领取状态集中到卡片头部。
- 阶梯档位改为可换行的横向档位条，当前选择档位和已完成档位增加明确视觉反馈。
- 卡片操作区增加分隔线，并区分领取主按钮、补领次按钮、编辑图标按钮和低权重停用按钮。
- 保留宽屏双列、移动端单列、拖拽反馈和停用规则弱化样式，不改变奖励业务逻辑。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/styles.css`
- `tests-web/rewards.test.mjs`

### 验证结果

- `npm run test`：通过，224/224。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 本次仅调整个人奖励规则卡片的结构和样式，不修改数据结构，不升级 `TodoData.version`。
- 页面刷新后即可生效，无需迁移数据或重启后端。

## [36.0.0] - 2026-10-30

### 改了什么

- 个人奖励规则新增可持久化的手动排序，启用规则与已停用规则分别维护独立顺序。
- 桌面端在“启用”或“已停用”筛选下提供专用拖动手柄；搜索、“全部”筛选、编辑状态和移动端不提供拖拽。
- 新规则排在启用组首位；停用或重新启用后进入目标状态组末尾；旧规则按各状态组当前创建时间倒序自动补齐连续序号。

### 涉及文件

- `src/types.ts`
- `src/constants.ts`
- `src/services/rewards.ts`
- `src/services/storage.ts`
- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/rewards.test.mjs`
- `tests-web/schema.test.mjs`

### 验证结果

- `npm run test`：通过，223/223。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- `TodoData.version` 已升级至 `36`，旧奖励规则会在加载时自动迁移排序序号。
- 后端 Schema 新增 `sort_order` 校验，更新后需要重启 `npm run dev`。
- 拖拽排序只改变规则序号，不修改规则的 `updated_at`，也不影响领取记录和历史累计。

## [35.0.2] - 2026-10-30

### 改了什么

- 个人奖励规则列表在宽屏下调整为两列等宽卡片，中等屏和移动端继续保持单列。
- 双列卡片的档位选择和操作区移至内容下方；编辑中的规则临时跨越整行，空状态也占满列表宽度。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/styles.css`
- `tests-web/rewards.test.mjs`

### 验证结果

- `npm run test`：通过，218/218。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 双列布局仅在视口宽度达到 `1400px` 时启用，不修改奖励数据结构或业务逻辑，无需重启后端。

## [35.0.1] - 2026-10-30

### 改了什么

- 修复个人奖励规则卡片使用未定义样式变量导致边界不可见的问题。
- 每条奖励规则增加清晰边框、品牌色左侧强调线、克制圆角、轻微阴影和悬停反馈；已停用规则继续使用灰色弱化样式。

### 涉及文件

- `src/styles.css`
- `tests-web/rewards.test.mjs`

### 验证结果

- `npm run test`：通过，217/217。
- `npm run build`：通过。
- `git diff --check`：通过。

### 注意事项

- 本次只调整个人奖励规则卡片样式，不修改奖励数据结构、计算或领取逻辑，无需重启后端。

## [35.0.0] - 2026-10-30

### 改了什么

- 阶梯奖励新增“每日 / 每周”周期；每周奖励按周一至周日计算，同一自然周只保留一条最终领取记录，升级档位时只补差额。
- 每周阶梯奖励支持补领上一完整自然周，并在规则卡片、领取流水和历史累计明细中展示自然周范围与补领状态。
- 固定奖励继续仅支持每日领取；新规则周期保存后锁定，旧阶梯规则可在首次编辑时选择一次周期。
- 每周领取记录以周一作为奖励归属日期，跨月自然周按周一所在月份计入统计和筛选；数据版本升级至 `35`。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/rewards.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/rewards.test.mjs`
- `tests-web/schema.test.mjs`

### 验证结果

- `npm run test`：通过，216/216。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- 当前 `todo-data/todos.json` 通过新版后端 Schema 校验。
- `git diff --check`：通过。

### 注意事项

- 旧固定奖励和领取记录自动按“每日”处理；旧阶梯奖励在周期确认前继续按“每日”处理。
- 修改后需要重启 `npm run dev`，使后端版本与 Schema 更新生效。
- 第一版不支持每周固定奖励，也不支持补领上一周之前的周奖励。

## [34.1.1] - 2026-10-30

### 改了什么

- 在“个人奖励”页面标题下方增加“个人奖励系统从2026-10-28开始计算”说明。
- 说明采用低对比度提示样式，并位于本月奖励与历史累计统计上方。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/styles.css`
- `tests-web/rewards.test.mjs`

### 验证结果

- `npm run test`：通过，210/210。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 本次仅增加静态页面说明，不修改奖励计算逻辑、数据结构或数据版本。

## [34.1.0] - 2026-10-29

### 改了什么

- 个人奖励页的“历史累计”改为可点击入口，打开后可查看累计总金额、完成次数和产生奖励的规则数量。
- 历史领取记录按奖励规则聚合，展示每条规则的累计金额、完成次数，以及每次奖励的归属日期、档位、金额和实际领取时间。
- 补领记录会在明细中显示“补领”标识；规则改名后仍按原规则 ID 合并，并使用最近一次领取时保存的名称。
- 累计构成直接基于现有领取记录计算，没有新增持久化字段，数据版本保持 `34`。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/services/rewards.ts`
- `src/styles.css`
- `tests-web/rewards.test.mjs`

### 验证结果

- `npm run test`：通过，209/209。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 明细弹窗为只读页面，第一版不提供日期筛选、编辑或删除操作。
- 本次没有修改后端代码或数据结构，开发服务运行中时刷新页面即可看到效果。

## [34.0.0] - 2026-10-29

### 改了什么

- 个人奖励规则新增“补领”入口，可补领昨天至 7 天前遗漏的固定奖励或阶梯奖励。
- 补领继续遵守同一规则同一天一条记录；阶梯奖励可以在历史日期升级档位，并且只增加差额。
- 领取记录新增奖励归属日期，同时保留实际领取或升级时间；跨日操作会显示“补领于”。
- 本月金额、历史累计、月份筛选和流水排序统一按奖励归属日期计算。
- 旧领取记录会从原领取时间自动补齐奖励归属日期，数据版本升级至 `34`。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/rewards.ts`
- `src/types.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/rewards.test.mjs`
- `tests-web/schema.test.mjs`

### 验证结果

- `npm run test`：通过，208/208。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。
- 当前项目数据经前端归一化后通过后端 Schema 校验。

### 注意事项

- 补领仅支持过去 7 个完整自然日，今天仍使用现有领取按钮。
- 补领采用当前启用规则，不保存奖励规则历史版本，也不与每日待办或习惯打卡自动关联。
- 后端数据校验已更新，完成代码更新后需要重启 `npm run dev`。

## [33.0.0] - 2026-10-28

### 改了什么

- 个人奖励规则新增“固定奖励”和“阶梯奖励”两种模式，阶梯档位支持自定义名称与递增金额。
- 阶梯奖励由用户手动选择达到的档位；同一天升级时只补领差额，并更新当天唯一领取记录的最终档位、总金额和时间。
- 固定规则与阶梯规则可以互相转换；当天已经领取时，新模式从次日生效，历史领取快照不受规则编辑影响。
- 领取记录支持展示和搜索档位名称，停用、误领删除、本月金额和历史累计逻辑保持不变。
- 旧固定奖励规则与领取记录会自动补齐新字段，数据版本升级至 `33`。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/rewards.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/rewards.test.mjs`
- `tests-web/schema.test.mjs`

### 验证结果

- `npm run test`：通过，207/207。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 阶梯达成情况由用户手动选择，不与每日待办或习惯打卡自动关联。
- 金额继续以整数分保存；升级领取只更新当天最终记录，不额外生成差额流水。
- 后端数据校验已更新，完成代码更新后需要重启 `npm run dev`。

## [32.1.0] - 2026-10-28

### 改了什么

- 每日待办按“进行中、未完成、已完成”稳定展示，任务完成后自动进入列表底部的已完成区域。
- 自动排序只影响显示，不改任务的底层保存顺序；取消完成后会回到原来的手动位置。
- 同一状态组内继续支持拖拽和 `Ctrl + ↑/↓` 排序，不同状态之间不允许手动跨组排序。
- 搜索、分类和优先级筛选后的任务继续应用相同的状态顺序。

### 涉及文件

- `src/App.tsx`
- `src/services/dailyTasks.ts`
- `tests-web/dailyTasks.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，205/205。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 本次不修改数据结构，不升级 `TodoData.version`，也不影响总控台、周/月待办或历史详情。
- 已完成任务之间继续保持原有手动顺序，不按完成时间重新排序。

## [32.0.0] - 2026-10-28

### 改了什么

- “学会当学霸”的正文编辑改为 Markdown，桌面端左侧编辑、右侧实时预览，窄屏自动切换为上下布局。
- 支持标题、粗体、斜体、列表、引用、代码块、分隔线和链接；原始 HTML 不会被渲染。
- 保存后的学习方法、学习习惯和思维模型正文统一按 Markdown 展示，关键词搜索继续基于纯文本内容。
- 旧版富文本自动迁移：加粗转换为 Markdown 粗体，颜色格式移除但保留原文字和段落。
- 正文字段从 `content_html` 调整为 `content_markdown`，`TodoData.version` 升级至 `32`，并新增 `react-markdown` 渲染依赖。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/components/StudyGrowthMarkdownEditor.tsx`
- `src/services/studyGrowthMarkdown.ts`
- `src/services/studyGrowthRecords.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/styles.css`
- `server/`
- `tests-web/`
- `package.json`
- `package-lock.json`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，200/200。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- 本地 API 健康检查：通过，后端数据版本为 `32`。
- `git diff --check`：通过。

### 注意事项

- 旧颜色样式无法用标准 Markdown 等价表示，迁移时只保留文字内容。
- 原始 HTML 使用 `skipHtml` 禁止渲染，避免把任意 HTML 注入预览区域。

## [31.0.0] - 2026-10-28

### 改了什么

- “学会当学霸”的学习方法、学习习惯和思维模型均支持为每条记录单独选择标题字号。
- 标题字号固定为 `18px`、`22px`、`26px` 和 `30px`，新增记录与旧记录默认使用 `22px`。
- 新增和编辑时标题输入框会即时按所选字号显示，保存后的标题继续使用该记录自己的字号。
- 新增 `title_size` 数据字段，`TodoData.version` 升级至 `31`，前端归一化和后端写入校验同步更新。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/studyGrowthRecords.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/styles.css`
- `server/`
- `tests-web/`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，202/202。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 旧版记录没有 `title_size` 时会自动补为 `22px`，不会修改原有标题、正文和富文本格式。
- 字号使用四档固定选项，不提供自由输入，避免标题过大导致列表布局失控。

## [30.0.1] - 2026-10-28

### 改了什么

- 修复“学会当学霸”正文富文本输入区边框不可见的问题，边框现在完整包住格式工具栏和正文输入区。
- 输入焦点进入该区域时，整个外框使用主题强调色，桌面端和移动端保持一致。
- 修正富文本输入区遗留的无效主题变量，使浅色和深色主题均使用当前项目的颜色变量。

### 涉及文件

- `src/styles.css`
- `tests-web/studyGrowthRichText.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，201/201。
- `npm run build`：通过。
- `git diff --check`：通过。

### 注意事项

- 本次仅调整输入区域边框与聚焦样式，不修改数据结构和正文内容。

## [30.0.0] - 2026-10-27

### 改了什么

- “学会当学霸”的学习方法、学习习惯和思维模型三个标签页均支持为正文局部文字加粗和设置颜色。
- 正文颜色使用固定色板：黑色、红色、蓝色、绿色、橙色和紫色；标题与来源保持原有纯文本输入。
- 新增受限富文本保存字段 `content_html`，旧记录会根据原正文自动补齐格式内容，关键词搜索继续使用纯文本正文。
- 前后端仅允许保存加粗、固定色板和换行格式，粘贴内容按纯文本处理，避免任意 HTML 写入。
- `TodoData.version` 升级至 `30`，后端默认数据与写入校验同步更新。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/components/StudyGrowthRichTextEditor.tsx`
- `src/services/studyGrowthRecords.ts`
- `src/services/studyGrowthRichText.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/styles.css`
- `server/`
- `tests-web/`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，200/200。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 更新后需要重启 `npm run dev`，使本地后端加载版本 30 的写入校验。
- 本次只提供正文加粗和固定六色，不增加字号、下划线、背景色或任意颜色选择。

## [29.0.0] - 2026-10-27

### 改了什么

- 在“私人复盘”之后新增“个人管理”一级菜单，包含“个人护肤”和“个人奖励”两个页面。
- “个人护肤”支持维护全部护肤品清单，按名称、品牌和说明搜索，按固定品类筛选，并可编辑已有产品。
- “个人奖励”支持奖励规则新增、搜索、编辑、停用和重新启用；同一规则每天只能领取一次。
- 领取流水保存规则名称和金额快照，支持关键词和月份查询、误领删除，并展示本月奖励和历史累计金额。
- 数据模型新增 `skincareProducts`、`rewardRules` 和 `rewardClaims`，前后端保存与校验链路同步支持。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/skincareProducts.ts`
- `src/services/rewards.ts`
- `src/services/storage.ts`
- `src/services/sidebarNavigation.ts`
- `src/types.ts`
- `src/styles.css`
- `server/`
- `tests-web/`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，196/196。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。
- 已通过 1440px 桌面端和 390px 移动端截图检查，两个页面均无横向溢出。

### 注意事项

- 数据版本升级至 29；旧数据缺少新增字段时自动补为空数组。
- 奖励金额以整数分保存，界面按人民币元展示；规则修改不会改写历史领取流水。
- 第一版不提供护肤品删除、归档、状态和早晚流程，也不提供奖励规则删除、分类或消费兑换。

---

## [28.0.0] - 2026-10-27

### 改了什么

- “学会当学霸”页面新增“思维模型”标签页，继续使用标题、正文和可选来源字段。
- 思维模型支持新增、关键词搜索和编辑，并按创建时间倒序展示。
- 学习方法与学习习惯仍可互相转换；思维模型类型固定，不能与前两类互转。
- 数据模型的 `StudyGrowthType` 新增 `mental_model`，前端归一化和后端写入校验同步支持。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/services/studyGrowthRecords.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，181/181。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。
- 已通过 1440px 桌面端和 390px 移动端截图检查，三个标签无溢出或重叠。

### 注意事项

- 数据版本升级至 28；现有学习方法和学习习惯数据无需迁移。
- 不增加删除、归档、置顶、标签或统计功能。

---

## [27.0.0] - 2026-10-26

### 改了什么

- 在“成长经验”一级菜单下新增“学会当学霸”页面，放在“善意足迹”之后。
- 页面通过“学习方法”和“学习习惯”两个标签页管理记录，支持新增、关键词搜索和编辑。
- 编辑时可以修改记录类型；保存后记录会移动到对应标签页，列表按创建时间倒序展示。
- 数据模型新增 `studyGrowthRecords`，前端归一化、项目文件保存、localStorage 兜底和后端写入校验同步支持。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/studyGrowthRecords.ts`
- `src/services/storage.ts`
- `src/services/sidebarNavigation.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，180/180。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。
- 已通过 1440px 桌面端和 390px 移动端截图检查，无横向溢出或界面重叠。

### 注意事项

- 数据版本升级至 27；旧数据首次读取时会自动补充空的 `studyGrowthRecords` 数组。
- 第一版不提供删除、归档、置顶、标签或统计功能。

---

## [26.0.0] - 2026-10-21

### 改了什么

- 在“成长经验”一级菜单下新增“善意足迹”页面，放在“工作经验”之后。
- 支持记录必填标题、发生时间和正文，列表按发生时间倒序展示，并允许编辑已有记录。
- 支持按标题或正文搜索，以及按包含边界的开始日期、结束日期组合查询。
- 数据模型新增 `kindnessRecords`，前端归一化、项目文件保存、localStorage 兜底和后端写入校验同步支持。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/kindnessRecords.ts`
- `src/services/storage.ts`
- `src/services/sidebarNavigation.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，172/172。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 数据版本升级至 26；旧数据首次读取时会自动补充空的 `kindnessRecords` 数组。
- 第一版不提供删除、归档、置顶或统计功能；查询日期以记录的发生时间为准。
- 数据继续明文保存在当前本地项目数据文件中。

---

## [25.0.0] - 2026-10-20

### 改了什么

- 在“阅读灵感”一级菜单下新增独立的“刷视频随记”页面，现有“视频灵感”数据与功能保持不变。
- 支持记录必填标题、可选摘录、可选感悟、来源和视频链接；摘录与感悟至少填写一项。
- 列表支持关键词搜索、置顶、编辑和归档，默认按置顶优先、创建时间倒序展示。
- 数据模型新增 `videoNotes`，前端归一化、本地保存、localStorage 兜底和后端写入校验同步支持。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/videoNotes.ts`
- `src/services/storage.ts`
- `src/services/sidebarNavigation.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，162/162。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 数据版本升级至 25；旧数据首次读取时会自动补充空的 `videoNotes` 数组。
- “刷视频随记”与现有“视频灵感”完全独立，不迁移或合并已有记录。
- 来源和链接均为可选自由文本，第一版不提供平台筛选、标签或归档查看页。

---

## [24.2.0] - 2026-10-20

### 改了什么

- 左侧导航升级为一级、二级菜单结构，“总控台”作为独立入口固定在分类上方。
- “日常计划、阅读灵感、成长经验、私人复盘”作为一级菜单，仅负责展开或收起；具体页面作为二级菜单展示。
- 一级菜单采用手风琴交互，始终最多展开一组；切换页面时自动展开该页面所属分组。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/services/sidebarNavigation.ts`
- `src/styles.css`
- `tests-web/sidebarNavigation.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，152/152。
- `npm run build`：通过。
- `git diff --check`：通过。

### 注意事项

- 本次只调整导航层级和交互，不修改业务页面、数据结构或 `TodoData.version`。
- 展开状态仅保存在当前页面会话中，不写入项目数据或浏览器存储。

---

## [24.1.0] - 2026-10-20

### 改了什么

- 左侧菜单按使用目的划分为“日常计划、阅读灵感、成长经验、私人复盘”四个静态分组。
- 菜单改为统一配置驱动，保留现有图标、数量、选中状态和页面切换行为。
- 中等屏幕和移动端按分组保持三列、两列响应式排列，分组标题始终独占一行。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/services/sidebarNavigation.ts`
- `src/styles.css`
- `tests-web/sidebarNavigation.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，151/151。
- `npm run build`：通过。
- `git diff --check`：通过。

### 注意事项

- 本次只调整导航结构和样式，不修改业务页面、数据结构或 `TodoData.version`。
- 分组始终展开，暂不支持自定义分类、折叠或拖拽排序。

---

## [24.0.0] - 2026-10-16

### 改了什么

- 新增左侧 `Divorce Plan` 页面，用于以时间线形式记录长期冲突事件。
- 支持发生时间、标题和正文的新增、编辑、关键词搜索与归档；默认按发生时间从新到旧展示。
- 保留“吵架整理”原有的单次复盘数据与页面，两类记录相互独立。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/divorcePlans.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/divorcePlans.test.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/storage.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，149/149。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 数据版本升级至 24；本地开发服务运行中时，需要重启 `npm run dev` 才会加载新的后端默认数据和校验逻辑。
- Divorce Plan 内容保存在当前项目本地数据文件中，第一版未提供加密、登录或云端同步。

---

## [23.0.0] - 2026-10-13

### 改了什么

- 移除“每日必读”的当前必读展示区和“已读，下一条”轮读操作。
- 移除每日必读轮读游标状态；页面保留新增、搜索、编辑、归档和自定义排序能力。
- 旧数据中残留的轮读游标会在读取时自动忽略，文案和排序数据保持不变。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/dailyReadings.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/dailyReadings.test.mjs`
- `tests-web/storage.test.mjs`
- `tests-web/schema.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，140/140。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 数据版本升级至 23；使用中的本地服务需要重启后才会加载新的后端默认数据和校验逻辑。

---

## [22.0.0] - 2026-10-13

### 改了什么

- 每日必读文案支持自定义排序序号；轮读和列表均按序号从小到大展示。
- 编辑排序序号时，其他未归档文案自动顺延，序号保持连续且唯一。
- 旧数据会按原创建时间自动补齐排序序号；新增文案默认追加到末尾。

### 涉及文件

- `src/services/dailyReadings.ts`
- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/types.ts`
- `src/services/storage.ts`
- `server/schema.mjs`
- `server/index.mjs`
- `tests-web/dailyReadings.test.mjs`
- `tests-web/schema.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，143/143。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 每日必读数据结构已升级到版本 22；本地后端运行中时，需要重启 `npm run dev` 才会加载新的服务端默认数据和校验逻辑。

---

## [21.0.0] - 2026-10-11

### 改了什么

- 新增“书籍整理”菜单，支持记录书名、作者、简短笔记和阅读状态。
- 支持“想读 / 在读 / 已读”状态筛选，以及按书名、作者、笔记搜索。
- 支持新增和编辑书籍，列表按创建时间从新到旧展示。

### 涉及文件

- `src/types.ts`
- `src/services/books.ts`
- `src/services/storage.ts`
- `src/components/AppSections.tsx`
- `src/App.tsx`
- `server/schema.mjs`
- `server/index.mjs`
- `tests-web/books.test.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/storage.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，139/139。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- `TodoData.version` 已升级到 `21`；旧数据缺少 `books` 时自动补为空数组。
- 第一版不提供删除、归档、评分、阅读进度和历史查询。

---

## [20.2.0] - 2026-10-08

### 改了什么

- 每周快递“继承未取快递”会从当前周之前向前查找，跳过空周和全已取周，继承最近一个仍有未取快递的历史周。
- 保持原有按“名称 + 平台”去重规则，不会重复加入当前周已有的快递。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/weeklyDeliveries.ts`
- `tests-web/weeklyDeliveries.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，129/129。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 不新增数据结构；仅从当前周之前的历史周中查找，当前周和未来周不会作为继承来源。

---

## [20.1.0] - 2026-10-08

### 改了什么

- 每周快递的“平台”字段改为下拉选择，默认提供抖音、拼夕夕、淘宝、京东、小红书、快手、咸鱼和其他。
- 设置页面新增“快递平台”管理区，支持新增、修改和删除自定义平台选项。
- 删除平台选项不会改写已有快递记录；编辑旧记录时，已删除的平台会作为临时选项保留显示。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/components/dialogs.tsx`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/storage.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，126/126。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 旧偏好数据缺少平台列表时，会自动补齐默认 8 个平台；修改后端默认偏好或校验后，需要重启 `npm run dev`。

---

## [20.0.0] - 2026-10-07

### 改了什么

- “冲突复盘”页面标题调整为“吵架复盘”。
- 复盘录入与编辑收敛为“争执主题”“发生时间”和一个必填的“复盘内容”文本框，不再单独维护涉及对象、经过、双方反应和改进字段。
- 数据版本升级到 `20`；已有版本 19 的多字段复盘会自动合并为带字段标题的复盘正文，避免数据丢失。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/argumentReflections.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/argumentReflections.test.mjs`
- `tests-web/schema.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，122/122。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- 旧格式记录会在前端归一化并于下一次保存时写回为新格式。

---

## [19.0.0] - 2026-10-07

### 改了什么

- 新增“吵架整理”独立菜单和“冲突复盘”页面，可记录争执主题、发生时间、涉及对象、争执经过、双方反应及下次改进方式。
- 支持关键词搜索、编辑和归档；未归档记录按发生时间从新到旧展示，归档后保留原始数据。
- 数据版本升级到 `19`，旧数据会自动补齐空的 `argumentReflections` 数组。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/argumentReflections.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/argumentReflections.test.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/storage.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，122/122。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `git diff --check`：通过。

### 注意事项

- “发生时间”使用本地 `YYYY-MM-DDTHH:mm` 格式；编辑该时间后，列表会按新时间重新排序。
- 修改本地后端默认数据和校验后，需要重启 `npm run dev` 使 API 进程加载新代码。

---

## [18.0.0] - 2026-09-28

### 改了什么

- 新增“每日必读文案”独立菜单，可收录标题、正文和可选来源。
- 文案按添加时间从早到晚轮读；点击“已读，下一条”后推进，到末尾自动循环。
- 支持搜索、编辑和归档；归档当前文案时会自动跳到下一条可读内容。
- 数据版本升级到 `18`，旧数据会自动补齐每日必读文案和阅读游标字段。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/dailyReadings.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/dailyReadings.test.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/storage.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，112/112。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- “已读”只推进当前轮读位置，不记录阅读日期或历史次数；同一天可以连续推进多条。
- 后端新增默认数据和校验后，需要重启 `npm run dev` 才能加载新的本地 API 代码。

## [17.1.0] - 2026-09-17

### 改了什么

- 习惯打卡统计由连续完成天数改为累计完成天数；中断打卡不会清零。
- 查看今天或历史日期时，均统计截至所选日期的全部有效打卡记录。
- 移除连续天数和“完成后变为 N+1 天”的预测文案。

### 涉及文件

- `src/services/habits.ts`
- `src/components/AppSections.tsx`
- `tests-web/habits.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，99/99。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 未改变 `habitChecks` 数据结构或数据版本，已有历史打卡和补卡会自动纳入累计统计。

## [17.0.0] - 2026-09-16

### 改了什么

- 每周快递新增“购买时间”字段，新增和编辑快递时都可以选择购买日期。
- 快递卡片展示购买时间，方便回看历史购买记录。
- 数据版本升级到 `17`，旧快递记录会自动补齐空购买时间。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/history.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，99/99。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 购买时间为可选日期；旧数据不会丢失，会显示为空。
- 修改后端默认数据和校验后，需要重启 `npm run dev` 才能加载新的本地 API 代码。

## [16.1.0] - 2026-09-16

### 改了什么

- 为“每周快递”页面新增“历史查询”入口。
- 每周快递历史按有记录的周展示，包含周范围、未取/总数、已取数量和快递摘要。
- 点击历史周后会切换到对应周查看和维护快递记录。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/components/dialogs.tsx`
- `src/services/history.ts`
- `tests-web/history.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，97/97。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 本次不新增数据结构，不升级 `TodoData.version`，直接基于现有 `weeklyDeliveries` 生成历史列表。

## [16.0.2] - 2026-09-15

### 改了什么

- 缩短编辑工作经验时的月份选择框宽度，避免占用一整行。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/styles.css`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，95/95。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 仅调整工作经验编辑状态下的月份选择框，不影响新增表单和其他页面。

## [16.0.1] - 2026-09-15

### 改了什么

- 优化工作经验新增表单布局：月份选择器变窄，正文输入区加长。
- 工作经验正文改为必填，新增、编辑和后端写入校验都会拒绝空正文。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/styles.css`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，95/95。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 现有正文为空的工作经验需要补充正文后再保存。
- 修改后端校验后，需要重启 `npm run dev` 才能加载新的本地 API 代码。

## [16.0.0] - 2026-09-15

### 改了什么

- 工作经验新增“所属月份”字段，新增和编辑时都可以选择月份。
- 工作经验列表在标题右侧展示所属月份，并支持按月份筛选；默认仍展示全部月份。
- 月份筛选选项会从未归档工作经验中自动汇总，并按月份倒序展示。
- 搜索和月份筛选可同时生效，排序仍保持置顶优先、创建时间从新到旧。
- 数据版本升级到 `16`，旧工作经验会按 `created_at` 自动补齐所属月份。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/storage.ts`
- `src/services/workExperiences.ts`
- `src/types.ts`
- `src/constants.ts`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/workExperiences.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，94/94。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 第一版只做月份筛选，不按月份分组展示。
- 新增工作经验默认属于当前月份；页面默认筛选为“全部月份”。
- 修改后端默认数据和校验后，需要重启 `npm run dev` 才能加载新的本地 API 代码。

## [15.0.1] - 2026-09-15

### 改了什么

- 优化“工作经验”列表正文显示：正文改为主文本色并加粗，提升阅读辨识度。

### 涉及文件

- `src/components/AppSections.tsx`
- `src/styles.css`
- `CHANGELOG.md`

### 验证结果

- `npm run build`：通过。

### 注意事项

- 本次仅调整工作经验正文样式，不影响灵感记录、视频灵感或其他记录列表。

## [15.0.0] - 2026-09-15

### 改了什么

- 新增左侧“工作经验”独立菜单，作为轻量的工作经验复盘库。
- 工作经验支持标题和正文输入，默认展示未归档记录。
- 列表支持搜索、置顶/取消置顶、编辑和归档，排序为置顶优先、创建时间从新到旧。
- 新增 `workExperiences` 数据字段，并将 `TodoData.version` 升级到 `15`。
- 前端归一化、本地保存、localStorage 兜底和后端 `/api/todos` 校验同步支持工作经验数据。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/storage.ts`
- `src/services/workExperiences.ts`
- `src/types.ts`
- `src/constants.ts`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/storage.test.mjs`
- `tests-web/workExperiences.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，89/89。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 第一版不做分类、标签、日期分组、历史查询、回收站或统计页。
- 旧数据缺少 `workExperiences` 时会自动补为空数组。
- 修改后端默认数据和校验后，需要重启 `npm run dev` 才能加载新的本地 API 代码。

## [14.2.0] - 2026-09-15

### 改了什么

- 将“每日历史查询”从列表卡片改为左侧日历、右侧只读详情的布局。
- 日历按周一到周日展示，支持上月、本月、下月切换；有数据的日期会高亮并显示完成进度。
- 右侧详情展示所选日期的完成进度、真棒数量、进行中/未完成/已完成任务和真棒记录。
- 右侧提供“跳转到这一天”按钮，用于进入每日待办页面编辑；弹窗内保持只读。
- “每月历史查询”保持原有月份列表，不做改动。

### 涉及文件

- `src/components/dialogs.tsx`
- `src/services/history.ts`
- `src/styles.css`
- `tests-web/history.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，79/79。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 本次不新增数据字段，不升级 `TodoData.version`。
- 日历详情只读，任务编辑仍通过“跳转到这一天”进入每日待办页完成。

## [14.1.0] - 2026-09-15

### 改了什么

- 为“每日待办”页面顶部新增“历史查询”入口，按有内容的日期展示历史列表并支持点击跳转。
- 为“每月待办”页面顶部新增“历史查询”入口，按有月待办的月份展示历史列表并支持点击跳转。
- 移除左侧栏底部旧“历史回顾”按钮，避免和页面内历史查询重复。
- 新增历史列表纯逻辑，直接基于现有 `todos`、`awesomeRecords`、`monthlyTodos` 派生，不新增数据字段，不升级数据版本。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/components/dialogs.tsx`
- `src/services/history.ts`
- `tests-web/history.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，76/76。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 第一版不提供关键词搜索、完成状态筛选或日期范围筛选。
- 每周快递、灵感记录、视频灵感、元学习力暂不增加历史查询。
- 普通沙箱运行 `npm run test` 和 `npm run build` 时仍可能遇到 Windows `spawn EPERM`，提升权限重跑后验证通过。

## [14.0.0] - 2026-09-14

### 改了什么

- 新增“习惯打卡”独立主视图，左侧栏新增入口且不显示右侧数字。
- 习惯页默认显示今天，支持切换日期；过去日期可补卡或取消补卡，未来日期只读不可打卡。
- 总控台移除完整习惯管理区，改为只显示今日习惯完成概览和进入习惯页的入口。
- 习惯记录新增 `note` 备注字段，支持新增和编辑时维护“名称 + 备注”。
- 连续天数改为按所选日期计算，历史补卡后会反映到对应日期的连续记录。
- 修复历史日期下输入已有习惯名再点“添加”没有反馈的问题：现在会作为该日期的补卡快捷操作。
- 优化习惯连续天数显示：未打卡时保留截至前一天的连续天数，所选日完成后显示为 `N + 1` 天。
- 优化习惯继承提示：未打卡但已有连续记录时，显示“已连续完成 N 天，今天/所选日完成后变为 N+1 天”。
- 数据版本升级到 `14`，前端归一化和后端 `/api/todos` 校验同步支持习惯备注。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/habits.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/habits.test.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/storage.test.mjs`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，72/72。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 旧习惯数据缺少 `note` 时会自动补为空字符串。
- 未来日期允许查看，但新增、编辑、归档和打卡都会禁用。
- 习惯归档后默认不展示，历史打卡记录仍保留。
- 修改后端默认数据和校验后，需要重启 `npm run dev` 才能加载新的本地 API 代码。
- `npm run test` 和 `npm run build` 在沙箱内遇到 Windows 子进程 `spawn EPERM`，提升权限重跑后均通过。

---

## [13.0.0] - 2026-09-14

### 改了什么

- 新增“视频灵感”独立主视图，用于整理刷视频遇到的高价值内容。
- 左侧栏新增 `视频灵感` 菜单，不显示右侧数字。
- 每条视频灵感支持渠道、标题、内容、可选链接、置顶/取消置顶、编辑和归档。
- 视频灵感列表默认展示未归档记录，排序为置顶优先，再按创建时间从新到旧。
- 页面支持关键词搜索和按渠道筛选，渠道选项从未归档记录中自动汇总。
- 数据模型新增 `videoInspirations: VideoInspirationRecord[]`，数据版本升级到 `13`，后端 `/api/todos` 校验同步支持视频灵感。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/storage.ts`
- `src/services/videoInspirations.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/videoInspirations.test.mjs`
- `tests-web/storage.test.mjs`
- `todo-data/todos.json`
- `README.md`
- `AGENTS.md`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，56/56。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 视频灵感归档后不会在列表展示，但数据仍保留在 `todo-data/todos.json`。
- 第一版不自动解析视频链接，不抓取封面、作者、发布时间或平台元数据。
- 第一版不做标签、日期分组、回收站、独立统计页，也不并入总控台或灵感记录。
- 修改后端校验后，需要重启 `npm run dev` 才能加载新的本地 API 代码。
- `npm run test` 和 `npm run build` 在沙箱内曾因 Windows 子进程启动限制出现 `spawn EPERM`，提升权限重跑后均通过。

---

## [12.0.0] - 2026-09-14

### 改了什么

- 新增“元学习力”独立主视图，用于沉淀个人学习能力卡片。
- 左侧栏新增 `元学习力` 菜单，不显示右侧数字。
- 每张卡片支持名称、是什么、如何使用/适用场景、掌握程度、创建时间、编辑和归档。
- 页面支持关键词搜索和按掌握程度筛选，默认展示未归档记录并按创建时间从新到旧排序。
- 数据模型新增 `metaLearningAbilities: MetaLearningAbility[]`，数据版本升级到 `12`，后端 `/api/todos` 校验同步支持元学习力数据。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/storage.ts`
- `src/services/metaLearning.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/metaLearning.test.mjs`
- `tests-web/storage.test.mjs`
- `README.md`
- `AGENTS.md`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过，44/44。
- `npm run build`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。

### 注意事项

- 元学习力归档后不会在列表展示，但数据仍保留在 `todo-data/todos.json`。
- 第一版不做标签、置顶、日期分组、独立统计页，也不并入总控台。
- 修改后端校验后，需要重启 `npm run dev` 才能加载新的本地 API 代码。
- `npm run test` 和 `npm run build` 在沙箱内曾因 Windows 子进程启动限制出现 `spawn EPERM`，提升权限重跑后均通过。

---

## [11.0.0] - 2026-09-14

### 改了什么

- 新增“灵感记录”独立主视图，用于记录每日产生的灵感。
- 左侧栏新增 `灵感记录` 菜单，不显示右侧数字。
- 每条灵感支持标题、正文、搜索、置顶/取消置顶、编辑和归档。
- 灵感列表默认展示全部未归档记录，排序为置顶优先，再按创建时间从新到旧。
- 数据模型新增 `inspirations: InspirationRecord[]`，数据版本升级到 `11`，后端 `/api/todos` 校验同步支持灵感记录。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/storage.ts`
- `src/services/inspirations.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/inspirations.test.mjs`
- `tests-web/storage.test.mjs`
- `README.md`
- `AGENTS.md`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `npm run build`：通过。

### 注意事项

- 灵感归档后不会在列表展示，但数据仍保留在 `todo-data/todos.json`。
- 第一版不做标签、日期分组、日期筛选、回收站，也不并入总控台或历史回顾。
- 修改后端校验后，需要重启 `npm run dev` 才能加载新的本地 API 代码。

---

## [10.0.0] - 2026-09-14

### 改了什么

- 新增“总控台”默认首屏，用于集中查看真实今天的任务进度、进行中数量、本周未取快递和当月未完成月待办。
- 左侧栏新增 `总控台` 菜单，保留 `每日待办`、`每月待办` 和 `每周快递` 原有独立入口。
- 总控台新增习惯打卡，支持新增、编辑、归档每日固定习惯，并显示今天是否完成和连续天数。
- 总控台新增今日重点任务列表，支持切换完成状态、标记进行中，并可跳转到每日待办完整管理。
- 数据模型新增 `habits` 和 `habitChecks`，数据版本升级到 `10`，后端 `/api/todos` 校验同步支持习惯数据。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/storage.ts`
- `src/services/habits.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `tests-web/habits.test.mjs`
- `package.json`
- `package-lock.json`
- `README.md`
- `AGENTS.md`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `npm run build`：通过。

### 注意事项

- 习惯删除采用归档，不会删除历史打卡记录。
- 总控台今日重点只展示真实今天的未完成任务，不受每日待办历史日期切换影响。
- `npm run test` 现在使用 Node 的 `--experimental-strip-types` 测试前端纯 TypeScript 逻辑，运行时会显示实验性提示。
- 修改后端校验后，需要重启 `npm run dev` 才能加载新的本地 API 代码。

---

## [9.0.0] - 2026-09-13

### 改了什么

- 新增“每周快递”独立主视图，用于记录真实当前周买了哪些快递。
- 左侧栏新增 `每周快递` 菜单，右侧数字显示本周未取快递数量。
- 每条快递支持名称、平台、备注、未取/已取状态。
- 支持新增、编辑、删除、切换取件状态和按 `全部 / 未取 / 已取` 筛选。
- 新增“继承上周”：只复制上周未取快递到本周，并按 `名称 + 平台` 去重。
- 数据模型新增 `weeklyDeliveries: Record<weekKey, WeeklyDelivery[]>`。
- 数据版本升级到 `9`，后端 `/api/todos` 校验同步支持每周快递。
- README 和 AGENTS 项目信息同步更新。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `README.md`
- `AGENTS.md`
- `todo-data/todos.json`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `npm run build`：通过。

### 注意事项

- 每周快递保存到项目本地 `todo-data/todos.json`，不新增后端接口。
- 每周快递只展示真实当前周，不跟每日页面查看日期或每月待办强绑定。
- 历史周快递数据仍保留在项目文件中，用于后续“继承上周”。
- 修改后端校验后，需要重启 `npm run dev` 才能加载新的本地 API 代码。

---

## [8.1.1] - 2026-09-13

### 改了什么

- 删除每日任务工具栏里的“上移”和“下移”两个低频按钮。
- 保留任务卡片拖拽排序能力。
- 保留已有键盘快捷键 `Ctrl + ↑` / `Ctrl + ↓` 的任务移动逻辑。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过。
- `npm run build`：通过。

### 注意事项

- 本次只调整每日任务页面工具栏展示，不修改数据结构、后端接口或存储方式。
- 如需调整任务顺序，优先使用任务卡片拖拽。

---

## [8.1.0] - 2026-09-13

### 改了什么

- 将每日任务分类从全局左侧栏迁移到右侧主页面的每日任务区域左侧。
- 左侧栏现在只保留品牌、`每日待办` / `每月待办` 主视图入口、历史回顾和设置。
- 新增主页面内的每日任务分类面板，继续支持全部、默认标签和自定义标签筛选。
- 每日任务区调整为“左侧分类 + 右侧任务卡片网格”的布局。
- 窄屏下分类面板会移动到任务列表上方，避免挤压任务卡片。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/styles.css`
- `CHANGELOG.md`

### 验证结果

- `npm run test`：通过。
- `npm run build`：通过。
- 手动验证待确认：左侧栏不再显示任务分类，右侧每日任务区显示分类面板。
- 手动验证待确认：分类筛选、搜索、状态筛选、优先级筛选可以继续组合使用。
- 手动验证待确认：拖拽排序仍只在未筛选状态下启用。

### 注意事项

- 本次只调整 UI 布局和组件职责，不修改数据结构、后端接口或存储方式。
- 每日任务分类只在每日待办视图显示，每月待办视图不显示该分类面板。

---

## [8.0.0] - 2026-09-12

### 改了什么

- 新增“每月待办”独立主视图。
- 左侧栏新增 `每日待办` / `每月待办` 视图入口，并支持当前视图高亮。
- 每月待办按自然月归档，支持新增、查看、编辑、删除、勾选完成。
- 每月待办支持 `上一月`、`本月`、`下一月` 和年月选择器，可查看历史月份，例如半年前的月待办。
- 数据模型新增 `monthlyTodos: Record<YYYY-MM, MonthlyTask[]>`。
- 数据版本升级到 `8`。
- 后端 `/api/todos` 校验同步支持 `monthlyTodos`。
- README 和 AGENTS 项目信息同步更新。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/date.ts`
- `src/styles.css`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `README.md`
- `AGENTS.md`
- `todo-data/todos.json`

### 验证结果

- `npm run test`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `npm run build`：通过。

### 注意事项

- 每月待办保存到项目本地 `todo-data/todos.json`。
- 正常使用时需要通过 `npm run dev` 同时启动前端和本地后端，浏览器 `localStorage` 只作为后端不可用时的临时兜底。
- 每月待办独立于每日任务、本周待办和真棒记录，不参与每日完成进度。

---

## [7.0.0] - 2026-09-12

### 改了什么

- 新增“真棒”每日记录列表，用于记录每天做过的值得纪念或有价值的事情。
- “真棒”区域展示在每日任务列表下方。
- 支持新增、编辑、删除真棒记录。
- 真棒记录按日期归档，并纳入历史回顾日期范围。
- 数据模型新增 `awesomeRecords: Record<YYYY-MM-DD, AwesomeRecord[]>`。
- 数据版本升级到 `7`。
- 后端 `/api/todos` 校验同步支持 `awesomeRecords`。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `README.md`
- `AGENTS.md`
- `todo-data/todos.json`

### 验证结果

- `npm run test`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `npm run build`：通过。

### 注意事项

- 真棒记录保存到项目本地 `todo-data/todos.json`。
- 真棒记录独立于每日任务，不影响每日任务完成率。

---

## [6.0.0] - 2026-09-12

### 改了什么

- 新增“本周待办”区域，展示在每日待办页面上方。
- 本周待办按当前查看日期所在自然周展示，周一到周日为一周。
- 支持新增、编辑、删除、勾选完成本周待办。
- 切换到同一周内任意日期时，显示同一组本周待办。
- 数据模型新增 `weeklyTodos: Record<weekKey, WeeklyTask[]>`，其中 `weekKey` 为该周周一的 `YYYY-MM-DD`。
- 后端 `/api/todos` 校验同步支持 `weeklyTodos`。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/date.ts`
- `src/styles.css`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `README.md`
- `AGENTS.md`
- `todo-data/todos.json`

### 验证结果

- `npm run test`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `npm run build`：通过。

### 注意事项

- 本周待办保存到项目本地 `todo-data/todos.json`。
- 本周待办独立于每日任务，不会自动同步成某一天的每日任务。

---

## [5.0.0] - 2026-09-12

### 改了什么

- 每日任务列表从“一条任务占一整行”改为响应式卡片网格。
- 宽屏默认每行 3 个任务，中等宽度每行 2 个任务，移动端每行 1 个任务。
- 每日任务卡片支持长标题省略和描述截断，避免内容撑坏布局。
- 新增每日任务卡片桌面鼠标拖拽排序。
- 拖拽排序仅在未筛选、无搜索的普通列表状态下启用，避免可见顺序和真实顺序混乱。
- 拖拽排序结果写回当天任务数组，并进入统一撤销/重做历史链路。

### 涉及文件

- `src/App.tsx`
- `src/components/TaskRow.tsx`
- `src/styles.css`

### 验证结果

- `npm run build`：通过。
- 手动验证：宽屏三列、中屏两列、窄屏一列。
- 手动验证：同一行、跨行、从前往后、从后往前拖拽排序可用。
- 手动验证：筛选或搜索状态下禁用拖拽排序。

### 注意事项

- 当前拖拽排序主要面向桌面鼠标操作，未专门覆盖手机触屏拖拽。
- 拖拽排序只调整当前日期任务顺序，不支持跨日期移动。

---

## [4.0.0] - 2026-09-12

### 改了什么

- 恢复并完善 Web 版撤销/重做能力。
- 新增键盘快捷键，包括添加、删除、上下移动、撤销/重做等。
- 删除任务、清除已完成、删除标签等高风险操作增加确认。
- 新增自定义标签维护能力。
- 设置中新增默认任务维护能力。
- 修复“设置里新增默认任务后，今天任务列表不立即出现”的问题：新增默认任务会同步补到真实今天，并按任务文本去重。
- 将偏大的 `src/App.tsx` 拆分出 `components/`、`hooks/`、`services/` 等模块，降低主文件复杂度。

### 涉及文件

- `src/App.tsx`
- `src/components/AppSections.tsx`
- `src/components/Controls.tsx`
- `src/components/TaskRow.tsx`
- `src/components/dialogs.tsx`
- `src/hooks/useDataHistory.ts`
- `src/services/storage.ts`
- `src/types.ts`
- `src/constants.ts`
- `src/styles.css`

### 验证结果

- `npm run build`：通过。
- 手动验证：撤销/重做、快捷键、标签维护、默认任务维护、删除确认可用。
- 手动验证：新增默认任务后，真实今天的每日任务列表立即补充同名任务且不重复。

### 注意事项

- 新增默认任务只即时补到真实今天，不自动补到过去日期。
- 修改或删除默认任务不会反向改动已经生成的历史任务。

---

## [3.0.0] - 2026-09-12

### 改了什么

- 为本地 Node 后端写入接口增加严格 JSON 结构校验。
- `/api/todos` 写入前校验每日任务、每周任务、真棒记录、每月任务等数据结构。
- `/api/prefs` 写入前校验主题、标签和默认任务配置。
- 无效 JSON、字段类型错误、枚举值非法时返回 `400 Bad Request`，不写入项目文件。
- 修复前端保存失败被静默吞掉的问题，保存失败会反馈到页面状态。
- 修复首次加载项目文件是异步的风险，避免加载完成前把空数据误保存覆盖项目文件。
- 修复编辑保存误用当前日期的问题，编辑每日任务时会保存回任务原本所在日期。
- 为文件写入增加 ETag / `If-Match` 版本锁，降低并发覆盖风险。
- 后端写入使用临时文件加 `rename` 的方式，减少写坏文件风险。
- 新增 `server/schema.mjs`，让接口校验和 Node 测试复用同一套规则。

### 涉及文件

- `server/index.mjs`
- `server/schema.mjs`
- `tests-web/schema.test.mjs`
- `src/App.tsx`
- `src/services/storage.ts`
- `src/types.ts`

### 验证结果

- `npm run test`：通过。
- `node --check server/index.mjs`：通过。
- `node --check server/schema.mjs`：通过。
- `npm run build`：通过。
- 手动验证：非法 `/api/todos`、非法 `/api/prefs` 返回 `400`，不会覆盖项目文件。
- 手动验证：合法数据可正常写入项目文件。

### 注意事项

- 修改 `server/index.mjs` 或 `server/schema.mjs` 后，需要重启 `npm run dev` 才能让本地后端加载新代码。
- 浏览器本地存储只是兜底，正式数据应以 `todo-data/` 为准。

---

## [2.0.0] - 2026-09-12

### 改了什么

- 将项目主线从 Python/tkinter 桌面应用重构为 React + Vite + TypeScript Web 应用。
- 新增本地 Node API，用项目目录下的 JSON 文件持久化数据。
- `npm run dev` 改为同时启动前端页面和本地数据 API。
- 前端页面通常运行在 `http://127.0.0.1:5173/`。
- 后端 API 通常运行在 `http://127.0.0.1:5174/`。
- 保留浏览器 `localStorage` 兜底，避免本地后端未启动时页面完全不可用。
- 重建每日待办主体验：日期切换、添加、编辑、删除、状态、标签、优先级、搜索、进度、历史回顾、继承昨日等。

### 涉及文件

- `package.json`
- `package-lock.json`
- `index.html`
- `vite.config.ts`
- `tsconfig.json`
- `src/`
- `server/`
- `todo-data/`
- `README.md`

### 验证结果

- `npm run build`：通过。
- 手动验证：`npm run dev` 可同时启动前端和本地后端。
- 手动验证：前端页面访问 `5173`，后端 API 访问 `5174`。

### 注意事项

- `127.0.0.1:5174` 是 API 地址，不是页面预览地址；直接打开可能看到 JSON 或 `Not found`。
- 主线体验不再推荐直接运行 `python main.py`。

---

## [1.0.0] - 2026-08-16 之前

### 改了什么

- 旧版 Python/tkinter 桌面应用实现每日待办基础能力。
- 包含每日任务增删改查、完成状态、日期切换、历史回顾、继承昨日、清除已完成、快捷键、主题、标签、优先级、描述、默认任务等能力。
- 后续旧版文件统一移动到 `legacy/` 作为历史参考。

### 涉及文件

- `legacy/main.py`
- `legacy/app.py`
- `legacy/domain.py`
- `legacy/state.py`
- `legacy/services.py`
- `legacy/storage.py`
- `legacy/theme.py`
- `legacy/widgets.py`
- `legacy/views/`
- `legacy/tests/`
- `legacy/data/`
- `legacy/CHANGELOG.md`

### 验证结果

- 旧版测试和历史记录保留在 `legacy/tests/` 与 `legacy/CHANGELOG.md`。

### 注意事项

- `legacy/` 只作为旧版实现参考，不是当前 Web 主线。
- 当前 Web 主线数据目录是 `todo-data/`，不是 `legacy/data/`。
