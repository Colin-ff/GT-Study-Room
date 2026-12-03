# 代码地图与开发边界

本项目继续使用原生 HTML、CSS、JavaScript ES Modules 和 Python 静态构建。没有引入 React、服务端框架或真实 AI 接口。GitHub 是唯一源码来源，发布过程见根目录 DEPLOYMENT.md。

## 从哪里开始读

1. `frontend/exam.html`：做题页的静态骨架和编译后的题库 JSON 容器。
2. `frontend/entries/exam.js`：浏览器启动入口。
3. `frontend/app/exam.js`：组装数据、存储、时钟、解析提供方和功能模块，管理生命周期。
4. `frontend/features/`：阅读、写作、复盘、高亮、计时、历史和词汇本的控制器。
5. `frontend/domain/`：与页面及存储方式无关的规则。

## 路径与职责

| 路径 | 管理什么 | 不应放什么 |
| --- | --- | --- |
| `frontend/*.html` | 首页、套题页、做题页的结构 | 判分、存储、长段内联 JS/CSS |
| `frontend/styles/tokens.css` | 共用颜色和基础视觉变量 | 题库和业务规则 |
| `frontend/styles/` 其他 CSS | 各页面和词汇侧栏的视觉样式 | 存储读写 |
| `frontend/entries/` | 在浏览器中启动对应应用 | 业务实现 |
| `frontend/app/` | 依赖组装、生命周期、首页/目录路由 | 题目答案和 PDF 特例 |
| `frontend/features/home/` | 首页功能卡轮播、立体书架、继续练习入口 | 直接读写浏览器存储 |
| `frontend/features/reading.js` | 原文、题号、进度、阅读布局 | 存储键定义、判分算法 |
| `frontend/features/writing.js` | 写作提示、编辑器、字数和参考答案调整 | 词汇存储实现 |
| `frontend/features/annotations.js` | DOM 选区、高亮工具、词汇选中操作 | 高亮区间的算法实现 |
| `frontend/features/review.js` | 复盘筛选、证据定位、解析对话呈现 | 外部模型调用代码 |
| `frontend/features/history.js` | 历史列表、合并操作与失败反馈 | 合并冲突算法 |
| `frontend/features/timer.js` | 计时显示、到时提交和命令协调 | 读写 localStorage |
| `frontend/features/exam-events.js` | 把 DOM 事件连接到功能命令 | 新的数据结构、题库特例 |
| `frontend/features/navigation.js` | Reading/Writing 切换、整体渲染协调 | 新题型的具体布局 |
| `frontend/features/notebooks/` | 阅读词汇与写作积累的界面 | 直接读取或写入 localStorage |
| `frontend/domain/` | 答案比较、历史合并、计时规则、高亮区间、进度及现有离线解析 | DOM、浏览器存储、UI 模块依赖 |
| `frontend/data/` | 做题记录及词汇本的存储适配器 | 页面渲染 |
| `frontend/data/progress-repository.js` | 首页/目录的只读进度记录访问 | 迁移或写入已有做题记录 |
| `frontend/questions/` | 题型/布局渲染器和注册表 | 修改计时、存储或判分流程 |
| `frontend/config/` | 功能卡片、题型和解析提供方的注册 | 无关的业务实现 |
| `bank/` | 题库、答案、解析和格式元数据 | 应用代码 |
| `bank/compatibility.json` | 旧版标签、解析文件别名和高亮迁移映射 | 新题库的通用代码 |
| `buildlib/bank.py` | 读取、增强和校验题库 | 浏览器交互 |
| `buildlib/assets.py` | 静态资源复制、版本指纹、页面资源链接 | 题目内容 |
| `build.py` | 构建流程总入口 | PDF 导入或 UI 交互 |
| `importers/` | 从源 PDF 提取数据的离线工具 | 另一个网站构建入口 |
| `scripts/prepare_sites_release.py` | 验证 GitHub 来源、准备发布副本 | 修改产品功能 |

## 依赖方向

页面入口调用 app；app 注入数据和适配器并组装 features；features 调用 domain 或注入的 repository/provider。domain 不依赖 UI 和存储，repository 不依赖 UI。题型渲染器只返回 HTML，不修改答案或历史。

`ExamContext.actions` 是组装入口提供的内部功能命令表，用于功能之间协调。不要从一个 feature 直接导入另一个 feature 并修改它的私有状态；跨模块调用使用这张命令表。对外扩展使用 MODULE_API.md 中的公开接口，不依赖私有函数。

## 状态放在哪里

- `record`：需要持久化的 attempts/history。保持原有 `*-v2` 键和对象格式。
- `session`：当前模式、选区、当前题号、弹窗/复盘状态和对话线程。它是每个应用实例自己的状态，不写入记录。
- `data`：构建后的题库，只读使用，禁止页面改写题目和答案。
- 新建页面必须通过入口组装依赖，禁止模块导入时自动读 DOM 或创建定时器。`startExam()` 返回的 `destroy()` 用于释放监听器、定时器和侧栏。

## OCP 的实际使用范围

OCP 指“对扩展开放、对修改封闭”。本项目提供以下扩展点：

- 新题型/布局：新增渲染器，在 `config/exam-extensions.js` 中注册；不改通用判分、存储和阅读控制器。
- 新解析来源：实现 ReviewProvider，在配置中替换；保留复盘 UI。默认仍使用离线解析，没有接入模型。
- 新存储实现：实现 repository 接口，由 app 注入；不让页面绑定某个存储产品。
- 新题库：按现有 bank 约定添加，构建自动发现，首页书架数据由构建结果生成。
- 新首页工具：修改 `config/study-tools.js`；轮播根据注册数量导航。

OCP 不意味着永远不修改已有文件。注册入口、需求契约发生变化时仍需修改，但不应把每个新功能的特例继续塞进通用控制器。注册表优先覆盖实际需要的扩展，不引入复杂的通用插件框架。
