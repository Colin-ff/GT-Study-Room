# 模块接口约定（v1）

这里的“接口”主要是模块相互调用的函数、参数、返回值和错误规则，并不代表已经有网络 API。类型摘要见 `frontend/contracts.js`。以下接口可以在测试中替换，生产的默认实现保持原功能。

## 应用入口

`startExam(window, options?) → { destroy() }`，来自 `frontend/app/exam.js`。

| options 字段 | 约定 |
| --- | --- |
| `data` | 可选，默认读取页面 `#test-data` 的编译后题库 |
| `storage` | 可选，同步 `getItem(key)` / `setItem(key, string)` 端口，默认当前浏览器 localStorage |
| `attemptRepository` | 可选，提供 `load()` / `save(record)` 的替代实现 |
| `now` | 可选，返回毫秒时间戳的函数；计时和提交使用同一个时钟 |
| `reviewProvider` | 可选，见下文；默认离线解析 |
| `translationProvider` | 可选，默认使用 Cambridge 15 Test 1 本地语境词库 |
| `questionRenderers` | 可选，有序渲染器数组 |
| `vocabulary` | 可选，现有词汇侧栏 facade 的替代实现 |

`frontend/entries/exam.js` 负责调用一次启动函数；导入 app 模块本身没有启动副作用。不要同时保留旧内联脚本或再启动第二个实例。

## AttemptRepository

- `load() → {attempts, history, ...兼容字段}`：读入记录。reading/writing 的 attempt 结构由 `domain/attempts.js` 的 `newAttempt()` 定义。
- `save(record) → boolean`：同步保存；成功返回 true，失败返回 false，页面显示存储警告。历史合并的保存失败会撤回内存中的新历史项。
- 本地实现遇到无法解析的记录时显示警告并保持原存储值，不静默覆盖；当前访问仍可练习。
- 不得改动记录键、题号、passage 索引或高亮偏移的含义。未来迁移需要兼容规则和专门测试。

同步 repository 不等于直接把网络请求塞进这个接口。未来云同步应增加同步服务/本地缓存协调层，明确离线与冲突规则。

首页和套题目录使用 `createProgressRepository(storage).read(storageKey) → record | null`。该接口只读，缺失、非法 JSON 或无法读取时返回 null，绝不修改旧记录。写入做题数据仍通过 AttemptRepository。

## NotebookRepository

由 `createNotebookRepository(storage)` 创建：

- `read(testKey) → Entry[]` 返回 `{passage, title, key, text, note, translation?, order?, noteEdited?}`，旧词条无需迁移。
- `add(testKey, passage, title, text, translation?) → key` 清理空白，按 NFKC + 小写去重，同篇同义去重。已知的不同词性或本文义分开保存，旧 key 仍可编辑。
- `addWords(testKey, passage, title, [{text, translation?, order?}]) → key[]` 一次写入批量结果。已有词条保留备注与其他字段，查不到释义时保留已有翻译。可选 order 为 [来源序号, UTF-16 起点]，先标题和正文，再全部题组。
- `setNote(testKey, passage, key, note)`：更新备注，词条不存在时抛错。已翻译词条手动编辑后设置 noteEdited，清空后也不会重新填入翻译。
- `remove(testKey, passage, key)`：只删除对应文章、对应词条。
- `readWritingNotes() → {id, left, right}[]`；`saveWritingNotes(notes)` 写入写作积累。

数据异常或写入失败抛出异常，由侧栏显示操作失败。旧键仍为 `g-study-room:vocabulary:v1:<testKey>` 和 `g-study-room:writing-notes:v1`。

## TranslationProvider

`supports(testKey)` 控制适用套题。默认词库仅支持 `cambridge-15-gt/test-1`，未交卷模考沿用词汇表限制。

`translate(word, {testKey, passage, block, source, start})` 同步或异步返回 `{pos, meanings, context}`，其中 `meanings` 是 2–3 个常用中文释义，`context` 是本文义。返回 `null` 表示未收录，抛错表示查询失败。界面以纯文本显示结果。文章标题的 block 为 `title`，正文为字符串形式的段落序号，source 为相应原文。题目选词时 block 为 `question`，source 为对应题干或选项节点文本，start 为选区起点，不传题库答案。手动录入时 block 为 `manual`。

批量翻译只读取当前篇标题、正文和所有关联题组的用户标注，可选黄、绿或全部。一个区间按完整表达查询，超过 180 字符的段落按空白分词。纯数字仅列为未收录。交卷与历史复盘可查看独立的原文和题目对照。未收录和失败的词也加入词汇表并分别计数。切换文章、切换记录或销毁应用时丢弃尚未完成的批次。翻译不调用 AttemptRepository.save。

## QuestionRenderer

```js
const renderer = {
  supports(group) { return group.kind === "My new question type"; },
  render({group, active, visibleQuestions, questionMarkup, worksheetMarkup}) {
    return "...escaped HTML...";
  }
};
```

注册表选择第一个匹配的渲染器，因此具体类型放在通用 fallback 前面。返回值是 HTML 字符串；渲染器不得保存记录、启动计时或修改 active。对外部文字使用 `shared/html.js` 的 `escapeHtml()`。

如复用现有答题事件，输入控件使用 `data-answer="题号"`，标记按钮使用 `data-flag="题号"`。保留可访问的 label 和已提交状态的禁用行为。选区标识由 annotations 管理，不随意修改 `data-highlight-key` 的编号规则。

## ReviewProvider

`reply(message, questionId, {data, answers}) → string | Promise<string>`。

- 同步离线实现保持当前功能；异步实现显示处理中状态，失败显示可重试提示。
- 回复在切题后只归属原题线程；开始新 attempt 或销毁应用后不接收旧请求的迟到回复。
- 不返回 HTML，由 UI 以纯文本显示。
- 新增真实 AI 服务时，需另行实现服务端密钥保护、范围限制和验收；本次没有连接任何模型。

## 数据与高亮

- 题库的现有 `passages/groups/writing/explanations` 格式保持不变。
- 高亮是半开区间 `[start,end,color]`，偏移使用 JavaScript UTF-16 索引；颜色为 yellow/green，旧记录省略颜色时按 yellow 处理。
- `subtractHighlight()` 和 `addHighlight()` 不修改输入数组。历史合并返回新记录，不修改来源历史。
- 核心函数的行为、失败场景和兼容性由 tests 中的 domain、exam、build 测试共同约束。

## 首页工具注册

`config/study-tools.js` 导出有序工具数组，每项为 `{id, title, shortTitle?, description, image, sub, ready, href?, actionLabel?}`。图片是 `assets/` 中的路径；`ready: false` 显示 Coming soon，不提供可打开的入口。增加工具不需要修改轮播代码，当前最多显示五张卡片。`startHome(window, {tools}?)` 可注入替代列表；至少提供一项。书架目录由构建结果中的 `#book-data` 提供。
