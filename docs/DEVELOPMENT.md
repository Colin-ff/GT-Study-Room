# 开发与验收

## 新开发者启动

需要 Python 3.9+、Node.js 24 和现代浏览器。Python 构建不需要额外包；Node 的依赖用于测试。

```sh
npm ci
python3 build.py
python3 -m http.server 8000 --directory dist
```

访问 `http://localhost:8000`。ES Modules 需要 HTTP 服务，不要双击 HTML 文件。Windows 可使用 `py -3` 替代 `python3`。

先读 ARCHITECTURE.md 找到修改位置，再读 MODULE_API.md 确认模块之间的调用规则。界面改动同时检查手机和桌面；不要为小改动更换整个前端框架。

## 一次运行全部检查

```sh
npm test
```

该命令依次构建、运行 Node 的领域/交互/架构测试、运行 Python 构建和发布检查。

| 测试 | 主要保护什么 |
| --- | --- |
| `tests/exam.test.cjs` | 判分、记录恢复、计时、提交、历史合并、高亮、复盘及两类词汇侧栏 |
| `tests/domain.test.cjs` | 领域规则、去重、区间操作、计时规则、合并和存储失败 |
| `tests/home.test.cjs` | 首页、书架、已有记录与继续练习入口 |
| `tests/home-extension.test.cjs` | 增加功能卡片后仍显示五张、循环切换 |
| `tests/architecture.test.cjs` | 导入方向、模块路径、避免重新塞回内联脚本/样式 |
| `tests/test_build.py` | 28 套题的基线数据一致性、资源链接、清理旧构建产物 |
| `tests/test_prepare_sites_release.py` | GitHub 源码来源、发布副本完整性、错误提交和越界修改拦截 |

`tests/fixtures/bank-invariants.json` 来自拆分前的真实构建数据，包含题目、答案、存储键及解析的完整编译结果摘要。不能为了让测试通过直接重写基线；确有题库修改时，需要在 PR 中说明具体内容和更新基线的依据。

交互测试通过 DOM 操作和保存结果验收，不依赖控制器的私有函数。测试中的未处理浏览器事件错误会导致失败。纯逻辑测试不能替代实际浏览器对资源加载、排版和原生选区的检查。

## 修改不同功能时做什么

- 页面或样式：修改 templates/styles/features 中对应模块，避免修改 domain 和 data；保持既有选择器与事件约定，必要时同步更新接口测试。
- 业务规则：修改 domain，先加入可说明问题的测试，再检查调用方。
- 数据与存储：修改 data 和对应契约，验证旧存储键、历史记录、词汇备注及失败情况。
- 新题型或解析来源：新增实现并在 config 中注册，补注册/替换的测试；通用控制器保持稳定。
- 新题库：修改 bank，运行构建校验；PDF 导入仍由 importers 中的离线工具处理。
- 发布：只使用已提交到 GitHub 的版本，遵守根目录 DEPLOYMENT.md。

## 本次验收方法

先在原有单文件实现上运行 14 项核心行为测试，确认基线，再用相同测试验收拆分。新增题型和解析提供方的替换测试，确认扩展点真实可用；校验全部 28 套题的编译数据不变；最后在浏览器检查首页、阅读、写作、复盘、高亮和词汇本。

具体结果见 ACCEPTANCE.md。测试名称应描述用户行为，避免只测试内部函数如何实现。
