import { common, supplements } from "./reading-terms.js";
import { wordKey } from "../domain/notebook.js";
import additionalCoverage from "./vocabulary-coverage.js";
import test1Coverage from "./test1-coverage.js";
import expandedVocabulary from "./expanded-vocabulary.js";
import { lexicalVocabulary, lexicalCoverage, lexicalProperNames } from "./lexical-vocabulary.js";

// Curated examples by passage. Each row gives the part of speech, two
// dictionary senses and the meaning in this particular article.
const examples = [
  {
    consumer: ["n.", "消费者", "使用者", "购买商品的顾客"],
    advice: ["n.", "建议", "忠告", "给消费者的维权建议"],
    what: ["pron.", "什么", "所…的事", "what to do 指应该采取什么措施"],
    to: ["prep. / 不定式标记", "向", "为了", "引出要采取的行动或送达的对象"],
    do: ["v.", "做", "处理", "采取行动解决未收货问题"],
    if: ["conj.", "如果", "是否", "引出未收货等假设情况"],
    you: ["pron.", "你", "你们", "指阅读建议的消费者"],
    "hasn't": ["助动词缩写", "尚未", "没有", "商品还没有送到"],
    "you've": ["代词和助动词缩写", "你已经", "你曾经", "你已订购了商品"],
    should: ["情态动词", "应该", "按理会", "表示建议采取的行动或应尽的责任"],
    the: ["定冠词", "该", "那个", "特指相关商品、卖方或银行等"],
    out: ["adv.", "向外", "出来", "与 find 或 sort 搭配，表示查清或解决"],
    where: ["adv.", "在哪里", "在…的地方", "指包裹现在的位置"],
    it: ["pron.", "它", "这件事", "指商品或前文提到的情况"],
    is: ["v.", "是", "在", "表示包裹所在位置或引出被动语态"],
    "it's": ["代词和动词缩写", "它是", "这是", "引出卖家应负的责任"],
    their: ["限定词", "他们的", "它们的", "指卖方的"],
    make: ["v.", "制作", "使", "与 sure 搭配，指确保送达"],
    sure: ["adj.", "确信的", "确定的", "make sure 表示确保"],
    they: ["pron.", "他们", "它们", "代指卖家或银行一方"],
    and: ["conj.", "和", "并且", "连接要采取的行动或并列条件"],
    let: ["v.", "让", "允许", "let you know 指告知你进展"],
    know: ["v.", "知道", "了解", "了解商品的下落或退款规则"],
    "what's": ["代词和助动词缩写", "是什么", "发生了什么", "what has happened 指发生了什么事"],
    your: ["限定词", "你的", "你们的", "指消费者自己的"],
    "wasn't": ["动词缩写", "不是", "没有", "表示商品没有按约定送达"],
    "e.g.": ["缩写", "例如", "比方说", "举例说明未按约定地点送货"],
    was: ["v.", "曾是", "曾处于", "与 left 构成被动语态，表示包裹被留下"],
    with: ["prep.", "和…一起", "由…保管", "指把商品交给邻居保管"],
    without: ["prep.", "没有", "未经", "未经买家同意"],
    "doesn't": ["助动词缩写", "不", "没有", "否定商品到达或投诉奏效"],
    turn: ["v.", "转动", "变成", "与 up 连用，指商品出现或送到"],
    up: ["adv.", "向上", "出现", "turn up 表示包裹到达"],
    "you're": ["代词和动词缩写", "你是", "你处于", "与 entitled 连用，指你享有权利"],
    a: ["不定冠词", "一个", "某一", "引出一种补救措施或一项申请"],
    or: ["conj.", "或者", "否则", "连接补发、退款等可选方案"],
    can: ["情态动词", "可以", "能够", "表示消费者能采取的措施"],
    ask: ["v.", "询问", "要求", "向卖家要求退款或询问信息"],
    for: ["prep.", "为了", "对于", "与 ask 搭配，表示提出要求"],
    money: ["n.", "钱", "资金", "消费者已经支付的货款"],
    back: ["adv.", "回来", "向后", "money back 表示拿回货款"],
    "don't": ["助动词缩写", "不", "没有", "表示未收到商品或不了解规则"],
    days: ["n.", "天数", "日子", "计算维权期限的天数"],
    of: ["prep.", "…的", "关于", "连接期限与其起算的事件"],
    buying: ["v.", "购买", "买入", "购买商品这一行为"],
    put: ["v.", "放置", "表达", "把投诉内容写下来"],
    in: ["prep.", "在…内", "以…方式", "in writing 表示以书面形式"],
    that: ["pron. / conj.", "那件事", "引导从句", "可指前面提出的书面投诉"],
    work: ["v.", "工作", "奏效", "指书面投诉产生效果"],
    could: ["情态动词", "可以", "可能", "建议消费者尝试联系行业协会"],
    look: ["v.", "看", "查找", "在网站上查找行业协会信息"],
    on: ["prep.", "在…上", "关于", "指在卖家的网站上"],
    this: ["限定词 / pron.", "这个", "这件事", "回指上述信息或操作"],
    information: ["n.", "信息", "资料", "有关卖家所属行业协会的信息"],
    them: ["pron.", "他们", "它们", "指可供联系的商家一方"],
    might: ["情态动词", "可能", "也许会", "表示还可能通过银行追回货款"],
    also: ["adv.", "也", "此外", "补充另一种退款途径"],
    be: ["v.", "是", "处于", "与 able to 搭配，表示能够"],
    able: ["adj.", "能够的", "有能力的", "有可能追回货款"],
    get: ["v.", "得到", "变得", "get money back 指追回货款"],
    through: ["prep.", "穿过", "通过", "借助银行或支付机构"],
    how: ["adv.", "如何", "多么", "指使用了哪种付款方式"],
    by: ["prep.", "通过", "在…之前", "指使用银行卡付款"],
    say: ["v.", "说", "表明", "向银行说明自己的诉求"],
    want: ["v.", "想要", "需要", "希望使用交易撤款机制"],
    use: ["v.", "使用", "利用", "采用相应的退款途径"],
    agrees: ["v.", "同意", "一致", "银行同意处理撤款申请"],
    many: ["限定词", "许多", "大量", "指相当多的银行职员"],
    about: ["prep.", "关于", "大约", "指有关交易撤款机制的情况"],
    so: ["conj.", "因此", "以便", "引出可能需要联系主管的结果"],
    need: ["v.", "需要", "必须", "表示有必要采取后续行动"],
    speak: ["v.", "说话", "交谈", "与主管或经理沟通"],
    when: ["adv. / conj.", "何时", "当…时", "指付款时间或申请时间"],
    cost: ["v.", "花费", "使付出代价", "指商品售价为多少"],
    less: ["adv.", "较少", "不到", "价格低于指定金额"],
    than: ["conj.", "比", "与…相比", "引出用于比较的金额门槛"],
    "there's": ["缩写", "有", "存在", "与 no 连用，表示没有时间限制"],
    no: ["限定词", "没有", "无", "指不设申请期限"],
    time: ["n.", "时间", "次数", "提出申请所受的时间限制"],
    more: ["adv.", "更多", "超过", "商品售价超过规定金额"],
    but: ["conj.", "但是", "而", "连接价格区间的上下限"],
    using: ["v.", "使用", "借助", "通过 PayPal 付款"],
    paypal: ["专有名词", "贝宝", "PayPal 支付平台", "文中提供争议处理服务的支付平台"],
    "paypal's": ["专有名词所有格", "贝宝的", "PayPal 平台的", "指平台设置的在线纠纷处理中心"],
    online: ["adj.", "在线的", "联网的", "指可通过互联网使用的纠纷处理中心"],
    must: ["情态动词", "必须", "一定", "要求在规定期限内提出争议"],
    paying: ["v.", "支付", "付费", "指支付商品货款"],
    something: ["pron.", "某物", "某事", "你订购的商品"],
    ordered: ["v.", "订购", "命令", "下单购买了商品"],
    arrived: ["v.", "到达", "出现", "订购的商品送到"],
    contact: ["v.", "联系", "接触", "主动联络卖家或银行"],
    seller: ["n.", "卖家", "销售者", "负责把商品送到的商家"],
    "seller's": ["n. 所有格", "卖方的", "销售者的", "商家一方的"],
    find: ["v.", "找到", "查明", "查明包裹在哪里"],
    legal: ["adj.", "法律上的", "合法的", "法律规定的"],
    responsibility: ["n.", "责任", "职责", "卖家确保送达商品的法定义务"],
    item: ["n.", "物品", "条目", "买家订购的商品"],
    delivered: ["v.", "递送", "发表", "把商品送到约定地点"],
    chase: ["v.", "追赶", "催促", "向快递公司追查包裹下落"],
    delivery: ["n.", "递送", "分娩", "商品配送"],
    company: ["n.", "公司", "陪伴", "提供配送或信用卡服务的公司"],
    happened: ["v.", "发生", "碰巧", "包裹出了什么情况"],
    location: ["n.", "地点", "位置", "约定的收货地点"],
    agreed: ["v.", "同意", "约定", "双方商定了收货地点"],
    left: ["v.", "离开", "留下", "把包裹留在邻居那里"],
    neighbour: ["n.", "邻居", "邻近的人", "替买家收件的邻居"],
    consent: ["n.", "同意", "许可", "买家允许把包裹交给邻居"],
    sort: ["v.", "分类", "整理", "与 out 连用，指解决配送问题"],
    issue: ["n.", "问题", "议题", "未按约定送货的问题"],
    legally: ["adv.", "依法", "合法地", "依据消费者权益法规"],
    entitled: ["adj.", "有权的", "自认享有特权的", "依法有权获得补发或退款"],
    replacement: ["n.", "替代品", "更换", "商家补发的商品"],
    refund: ["n.", "退款", "返还款", "退还给买家的货款"],
    receive: ["v.", "收到", "接待", "收到所购商品"],
    within: ["prep.", "在…之内", "不超过", "在规定的天数内"],
    refuses: ["v.", "拒绝", "不肯", "商家拒绝退款"],
    complaint: ["n.", "投诉", "抱怨", "向商家提出的书面投诉"],
    writing: ["n.", "写作", "文字", "in writing 指以书面形式"],
    trade: ["n.", "贸易", "行业", "卖家所属的行业"],
    association: ["n.", "协会", "关联", "商家所属的行业协会"],
    website: ["n.", "网站", "站点", "可查询协会信息的网站"],
    bank: ["n.", "银行", "岸边", "处理付款和退款的银行"],
    payment: ["n.", "支付", "款项", "购买商品时的付款"],
    provider: ["n.", "供应者", "服务商", "支付服务提供方"],
    depends: ["v.", "依赖", "取决于", "退款途径取决于付款方式"],
    paid: ["v.", "支付", "付清", "支付了货款"],
    debit: ["n.", "借记", "扣款", "debit card 指借记卡"],
    card: ["n.", "卡片", "银行卡", "付款用的银行卡"],
    chargeback: ["n.", "拒付", "交易撤款", "通过银行追回已付货款的机制"],
    scheme: ["n.", "方案", "阴谋", "银行的交易撤款机制"],
    account: ["n.", "账户", "叙述", "收取退款的银行账户"],
    staff: ["n.", "员工", "全体职员", "银行工作人员"],
    supervisor: ["n.", "主管", "监督人", "处理退款问题的银行主管"],
    manager: ["n.", "经理", "管理人", "银行经理"],
    credit: ["n.", "信用", "贷方", "credit card 指信用卡"],
    limit: ["n.", "限制", "界限", "申请退款的期限"],
    section: ["n.", "部分", "条款", "法律中的第 75 条"],
    claim: ["n.", "索赔", "主张", "按第 75 条提出的索赔"],
    resolution: ["n.", "解决", "决议", "处理交易争议"],
    centre: ["n.", "中心", "机构", "处理支付纠纷的线上中心"],
    report: ["v.", "报告", "举报", "向支付平台反映争议"],
    dispute: ["n.", "争议", "纠纷", "买卖双方的交易纠纷"],
  },
  {
    rice: ["n.", "稻米", "米饭", "用电饭锅烹煮的大米"],
    cooker: ["n.", "炊具", "炉灶", "rice cooker 指电饭锅"],
    cookers: ["n.", "炊具", "炉灶", "不同型号的电饭锅"],
    pot: ["n.", "锅", "罐", "电饭锅的内胆"],
    stainless: ["adj.", "不锈的", "无污点的", "stainless steel 指不锈钢"],
    steel: ["n.", "钢", "坚强", "外壳或内胆所用的钢材"],
    exterior: ["n.", "外部", "外表", "电饭锅的外壳"],
    separate: ["adj.", "单独的", "分开的", "和锅身分离的"],
    glass: ["n.", "玻璃", "玻璃杯", "制作锅盖的玻璃"],
    lid: ["n.", "盖子", "眼睑", "电饭锅的锅盖"],
    handle: ["n.", "把手", "柄", "提起锅盖或锅身的把手"],
    handles: ["n.", "把手", "柄", "锅身两侧的把手"],
    cool: ["adj.", "凉的", "冷静的", "使用时不烫手"],
    tends: ["v.", "往往会", "照料", "煮糙米时容易出现某种情况"],
    spit: ["v.", "吐出", "喷溅", "煮糙米时向外溅水"],
    traps: ["n.", "陷阱", "收集器", "容易积垢的缝隙"],
    rim: ["n.", "边缘", "轮辋", "锅盖边缘"],
    dishwasher: ["n.", "洗碗机", "洗碗工", "用于清洗内胆和锅盖的机器"],
    secure: ["adj.", "安全的", "牢固的", "锁紧后可稳固提起锅身的"],
    interior: ["adj.", "内部的", "内地的", "电饭锅内部的"],
    adjust: ["v.", "调整", "适应", "自动调节温度"],
    capacity: ["n.", "容量", "能力", "内胆可容纳的体积"],
    "non-stick": ["adj.", "不粘的", "防粘的", "内胆表面不粘饭的"],
    overflows: ["v.", "溢出", "充满", "煮饭时水溢出锅外"],
    manually: ["adv.", "手动地", "用手工", "需由用户手动选择保温模式"],
    tricky: ["adj.", "棘手的", "狡猾的", "把手不好握的"],
    grip: ["v.", "握紧", "吸引", "抓牢锅身把手"],
    nuisance: ["n.", "麻烦事", "讨厌的人", "没有把手带来的不便"],
  },
  {
    safety: ["n.", "安全", "安全性", "屋顶作业安全"],
    working: ["v.", "工作", "运转", "在屋顶进行作业"],
    roof: ["n.", "屋顶", "顶部", "高处施工的屋顶"],
    roofs: ["n.", "屋顶", "顶部", "进行高处作业的屋顶"],
    fall: ["n.", "跌落", "下降", "从高处坠落"],
    falls: ["n.", "跌落", "下降", "高处坠落事故"],
    height: ["n.", "高度", "顶点", "作业所在的高处"],
    serious: ["adj.", "严重的", "认真的", "会导致重伤的"],
    hazard: ["n.", "危险", "隐患", "屋顶作业中的坠落风险"],
    hazards: ["n.", "危险", "隐患", "开工前需识别的危险因素"],
    associated: ["adj.", "有关联的", "联合的", "与屋顶作业相关的"],
    preventing: ["v.", "防止", "阻止", "预防坠落事故"],
    priority: ["n.", "优先事项", "优先权", "安全监管部门的首要任务"],
    investigations: ["n.", "调查", "研究", "对高处坠落事故的调查"],
    ladders: ["n.", "梯子", "晋升阶梯", "高处作业用的梯子"],
    residential: ["adj.", "住宅的", "寄宿的", "住宅建设工地的"],
    construction: ["n.", "建筑", "构造", "建筑施工行业"],
    sector: ["n.", "领域", "扇区", "建筑行业"],
    assessment: ["n.", "评估", "考核", "开工前的风险评估"],
    potential: ["adj.", "潜在的", "可能的", "可能发生的危险"],
    precautions: ["n.", "预防措施", "防范", "防止高处坠落的措施"],
    implemented: ["v.", "实施", "执行", "落实安全作业制度"],
    periodically: ["adv.", "定期地", "间歇地", "定期重新排查风险"],
    eliminate: ["v.", "消除", "淘汰", "彻底消除坠落风险"],
    scaffolding: ["n.", "脚手架", "支撑结构", "用作临边防护的脚手架"],
    practicable: ["adj.", "可行的", "切实可用的", "现场条件允许实施的"],
    temporary: ["adj.", "暂时的", "临时的", "临时搭设的作业平台"],
    minimise: ["v.", "使最小化", "淡化", "尽量降低受伤概率"],
    likelihood: ["n.", "可能性", "概率", "坠落后受伤的可能性"],
    maintenance: ["n.", "维护", "赡养费", "短时间的屋顶维修"],
    inspection: ["n.", "检查", "视察", "定期检查梯子是否安全"],
  },
  {
    maternity: ["n.", "母亲身份", "生育", "与怀孕生育有关的"],
    allowance: ["n.", "津贴", "限额", "发给符合条件女性的生育津贴"],
    working: ["adj.", "就业的", "运转中的", "有工作经历的"],
    women: ["n.", "女性", "妇女", "可申请生育津贴的女性"],
    claim: ["v.", "申领", "声称", "申请领取生育津贴"],
    pregnant: ["adj.", "怀孕的", "意味深长的", "已怀孕达到规定周数的"],
    payments: ["n.", "付款", "款项", "按周发放的津贴"],
    due: ["adj.", "预期的", "到期的", "指宝宝预计出生的时间"],
    amount: ["n.", "数量", "金额", "可领取的津贴金额"],
    eligibility: ["n.", "资格", "合格性", "申领生育津贴的资格"],
    average: ["adj.", "平均的", "普通的", "按周平均计算的"],
    earnings: ["n.", "收入", "收益", "申请人的劳动收入"],
    employed: ["adj.", "受雇的", "在职的", "有雇主的"],
    "self-employed": ["adj.", "自雇的", "个体经营的", "为自己经营业务的"],
    insurance: ["n.", "保险", "保障", "英国国民保险"],
    voluntary: ["adj.", "自愿的", "志愿的", "自愿缴纳保险费的"],
    qualify: ["v.", "符合条件", "取得资格", "符合领取津贴的条件"],
    unemployed: ["adj.", "失业的", "闲置的", "暂时没有工作的"],
    spouse: ["n.", "配偶", "伴侣", "申请人的丈夫或妻子"],
    payslip: ["n.", "工资单", "薪资明细", "用于证明收入的工资单"],
    exemption: ["n.", "豁免", "免除", "低收入缴费豁免"],
    proof: ["n.", "证据", "证明", "证明收入或预产期的材料"],
    circumstances: ["n.", "情况", "境况", "可能影响津贴金额的个人情况"],
  },
  {
    california: ["专有名词", "加利福尼亚州", "加州", "美国西部发生淘金热的州"],
    gold: ["n.", "黄金", "金色", "淘金者在加州开采的黄金"],
    rush: ["n.", "冲刺", "热潮", "Gold Rush 指淘金热"],
    discovery: ["n.", "发现", "发现物", "在加州发现黄金"],
    valley: ["n.", "山谷", "流域", "萨克拉门托河谷"],
    sparked: ["v.", "引发", "冒火花", "引发了淘金热"],
    arguably: ["adv.", "可以说", "有理由认为", "表示作者对历史重要性的判断"],
    significant: ["adj.", "重要的", "显著的", "对美国历史影响深远的"],
    shape: ["v.", "塑造", "使成形", "影响美国历史进程"],
    carpenter: ["n.", "木匠", "木工", "发现金片的木匠"],
    flakes: ["n.", "薄片", "碎屑", "河中细小的金片"],
    sawmill: ["n.", "锯木厂", "锯木机", "马歇尔参与修建的水力锯木厂"],
    deposits: ["n.", "沉积物", "存款", "地下的矿藏"],
    territory: ["n.", "领土", "领域", "当时的加利福尼亚地区"],
    descent: ["n.", "下降", "血统", "西班牙或墨西哥血统"],
    disbelief: ["n.", "怀疑", "不相信", "不相信发现金矿的消息"],
    frenzy: ["n.", "狂热", "疯狂", "城里掀起的淘金狂潮"],
    miners: ["n.", "矿工", "采矿者", "前来淘金的人"],
    migrants: ["n.", "移民", "迁徙者", "涌入加州的外来淘金者"],
    skeptical: ["adj.", "怀疑的", "持保留态度的", "不轻信发现金矿的报道"],
    mortgaged: ["v.", "抵押", "以…作担保", "抵押财产筹措旅费"],
    arduous: ["adj.", "艰苦的", "费力的", "前往加州的旅程十分艰辛"],
    pursuit: ["n.", "追求", "追赶", "对财富的追求"],
    shoulder: ["v.", "承担", "用肩扛", "承担经营农场或生意的责任"],
    accommodate: ["v.", "容纳", "满足", "满足淘金者的生活需求"],
    bustling: ["adj.", "繁忙的", "热闹的", "经济活动繁荣的"],
    metropolis: ["n.", "大都市", "中心城市", "成为边疆中心的旧金山"],
    panning: ["n.", "淘洗", "摇摄", "用浅盘淘金"],
    gravel: ["n.", "砾石", "砂砾", "含金的河床砂砾"],
    swirl: ["v.", "旋转", "搅动", "转动浅盘中的水和砂砾"],
    nuggets: ["n.", "小块", "精华", "沉在盘底的天然金块"],
    rocker: ["n.", "摇椅", "摇动装置", "摇动筛洗金矿砂的淘金槽"],
    agitate: ["v.", "搅动", "使焦虑", "摇动箱子使砂水混合物翻动"],
    sieve: ["n.", "筛子", "滤网", "拦截大石块的筛网"],
    particles: ["n.", "微粒", "粒子", "细小的黄金颗粒"],
    flour: ["n.", "面粉", "粉末", "极细的金粉"],
    mercury: ["n.", "汞", "水银", "用来吸附细金粒的水银"],
    facility: ["n.", "设施", "能力", "水银吸附细金粒的能力"],
    vaporized: ["v.", "汽化", "蒸发", "水银受热变成蒸气"],
    hydraulic: ["adj.", "液压的", "水力的", "用高压水流采矿的"],
    landscape: ["n.", "景观", "局面", "被水力采矿破坏的地貌"],
    peak: ["n.", "顶峰", "高峰", "黄金开采量的最高点"],
    take: ["n.", "收入", "拍摄镜头", "全年采得的黄金总值"],
    settlement: ["n.", "定居", "和解", "人们继续迁入加州定居"],
  },
];


const test2Polished = [
  {
    storage:["n.","\u50a8\u5b58","\u4ed3\u50a8","Harvey's Storage \u63d0\u4f9b\u7684\u81ea\u52a9\u4ed3\u50a8\u670d\u52a1"],
    "safe and secure":["adj.","\u5b89\u5168\u53ef\u9760\u7684","\u7a33\u59a5\u7684","\u9002\u5408\u5b58\u653e\u7269\u54c1\u7684\u73af\u5883"],
    units:["n.","\u50a8\u7269\u5355\u5143","\u4ed3\u4f4d","\u5ba2\u6237\u79df\u7528\u7684\u50a8\u7269\u7a7a\u95f4"],
    tailored:["adj.","\u91cf\u8eab\u5b9a\u5236\u7684","\u6309\u9700\u8c03\u6574\u7684","\u6839\u636e\u5ba2\u6237\u5177\u4f53\u9700\u6c42\u63d0\u4f9b\u7684\u65b9\u6848"],
    included:["adj.","\u5305\u542b\u7684","\u5df2\u5305\u62ec\u7684","\u9501\u548c\u94a5\u5319\u5df2\u8ba1\u5165\u4ef7\u683c"],
    "24-hour access":["n.","\u5168\u5929\u51fa\u5165","24 \u5c0f\u65f6\u901a\u884c","\u5ba2\u6237\u53ef\u4ee5\u968f\u65f6\u8fdb\u5165\u4ed3\u5e93"],
    "self-storage":["n.","\u81ea\u52a9\u4ed3\u50a8","\u4e2a\u4eba\u50a8\u7269","\u4e2a\u4eba\u6216\u5bb6\u5ead\u79df\u7528\u50a8\u7269\u7a7a\u95f4"],
  },
  {
    exhibits:["n.","\u5c55\u54c1","\u5c55\u89c8\u54c1","\u535a\u7269\u9986\u9648\u5217\u7684\u7269\u54c1"],
    archive:["n.","\u6863\u6848","\u6863\u6848\u8d44\u6599","\u535a\u7269\u9986\u6536\u85cf\u7684\u5386\u53f2\u7167\u7247"],
    pioneer:["n.","\u5148\u9a71","\u5f00\u521b\u8005","\u793e\u4f1a\u6539\u9769\u9886\u57df\u7684\u5148\u9a71\u4eba\u7269"],
    conservation:["n.","\u4fdd\u62a4","\u4fdd\u80b2","\u4e0e\u73af\u5883\u548c\u81ea\u7136\u4fdd\u62a4\u76f8\u5173\u7684\u8bae\u9898"],
    "guided tour":["n.","\u5bfc\u89c8\u53c2\u89c2","\u6709\u5411\u5bfc\u7684\u6e38\u89c8","\u8bbf\u5ba2\u53c2\u52a0\u7684\u535a\u7269\u9986\u8bb2\u89e3\u6e38\u89c8"],
    rebuilt:["v.","\u91cd\u5efa","\u91cd\u65b0\u5efa\u9020","\u706b\u707e\u540e\u57ce\u9547\u5927\u90e8\u5206\u88ab\u91cd\u5efa"],
    reproductions:["n.","\u590d\u5236\u54c1","\u590d\u672c","\u6839\u636e\u5386\u53f2\u8d44\u6599\u5236\u4f5c\u7684\u590d\u5236\u4ef6"],
  },
  {
    plumbers:["n.","\u7ba1\u9053\u5de5","\u6c34\u7ba1\u5de5","\u6587\u7ae0\u8ba8\u8bba\u7684\u7ba1\u9053\u5de5\u804c\u4e1a"],
    biohazard:["n.","\u751f\u7269\u5371\u5bb3","\u751f\u7269\u5371\u9669","\u6765\u81ea\u751f\u7269\u6750\u6599\u7684\u5de5\u4f5c\u98ce\u9669"],
    sewage:["n.","\u6c61\u6c34","\u4e0b\u6c34\u9053\u6c61\u7269","\u53ef\u80fd\u4f20\u64ad\u75be\u75c5\u7684\u751f\u7269\u5371\u5bb3"],
    contaminants:["n.","\u6c61\u67d3\u7269","\u6709\u5bb3\u7269\u8d28","\u7a7a\u6c14\u4e2d\u53ef\u80fd\u9020\u6210\u4f24\u5bb3\u7684\u7269\u8d28"],
    drowning:["n.","\u6eba\u6c34","\u6df9\u6eba","\u6c34\u6e90\u672a\u5207\u65ad\u65f6\u7684\u6f5c\u5728\u5371\u9669"],
    precautions:["n.","\u9884\u9632\u63aa\u65bd","\u9632\u62a4\u63aa\u65bd","\u907f\u514d\u75be\u75c5\u548c\u4f24\u5bb3\u7684\u63aa\u65bd"],
    electricity:["n.","\u7535","\u7535\u529b","\u7ba1\u9053\u5de5\u4f5c\u4e2d\u7684\u9690\u85cf\u5371\u9669"],
    qualified:["adj.","\u5408\u683c\u7684","\u6709\u8d44\u8d28\u7684","\u6709\u8d44\u8d28\u7684\u7535\u5de5"],
  },
  {
    "flexible working":["n.","\u7075\u6d3b\u5de5\u4f5c","\u5f39\u6027\u5de5\u4f5c","\u5141\u8bb8\u5458\u5de5\u7075\u6d3b\u5b89\u6392\u5de5\u4f5c\u7684\u65b9\u5f0f"],
    trust:["n.","\u4fe1\u4efb","\u4fe1\u8d56","\u7075\u6d3b\u5de5\u4f5c\u7684\u5173\u952e\u539f\u5219"],
    objectives:["n.","\u76ee\u6807","\u5de5\u4f5c\u76ee\u6807","\u7075\u6d3b\u5de5\u4f5c\u5b89\u6392\u4e2d\u7684\u660e\u786e\u76ee\u6807"],
    output:["n.","\u4ea7\u51fa","\u5de5\u4f5c\u6210\u679c","\u7528\u6765\u8bc4\u4f30\u5458\u5de5\u8868\u73b0\u7684\u7ed3\u679c"],
    progress:["n.","\u8fdb\u5c55","\u8fdb\u5ea6","\u6bcf\u65e5\u5de5\u4f5c\u5b8c\u6210\u7684\u60c5\u51b5"],
    collaboration:["n.","\u534f\u4f5c","\u5408\u4f5c","\u8fdc\u7a0b\u5458\u5de5\u4e4b\u95f4\u7684\u5408\u4f5c\u65b9\u5f0f"],
    productive:["adj.","\u9ad8\u6548\u7684","\u6709\u751f\u4ea7\u529b\u7684","\u5728\u5bb6\u5de5\u4f5c\u65f6\u4fdd\u6301\u7684\u6548\u7387"],
    distraction:["n.","\u5e72\u6270","\u5206\u5fc3\u56e0\u7d20","\u6765\u81ea\u540c\u4e8b\u7684\u5f71\u54cd"],
    recruitment:["n.","\u62db\u8058","\u62db\u52df","\u516c\u53f8\u5438\u5f15\u4eba\u624d\u7684\u6d3b\u52a8"],
    retention:["n.","\u7559\u4efb","\u5458\u5de5\u4fdd\u7559","\u516c\u53f8\u7559\u4f4f\u5458\u5de5\u7684\u80fd\u529b"],
  },
  {
    "turtle eggs":["n.","\u6d77\u9f9f\u86cb","\u9f9f\u5375","\u6587\u7ae0\u8ba8\u8bba\u7684\u4fdd\u62a4\u5bf9\u8c61"],
    conservationists:["n.","\u81ea\u7136\u4fdd\u62a4\u4eba\u58eb","\u4fdd\u80b2\u4eba\u5458","\u52aa\u529b\u4fdd\u62a4\u6d77\u9f9f\u7684\u4eba\u5458"],
    "law enforcement":["n.","\u6267\u6cd5\u90e8\u95e8","\u6267\u6cd5\u4eba\u5458","\u6253\u51fb\u91ce\u751f\u52a8\u7269\u8d70\u79c1\u7684\u673a\u6784"],
    "wildlife trafficking":["n.","\u91ce\u751f\u52a8\u7269\u8d70\u79c1","\u91ce\u751f\u52a8\u7269\u8d29\u8fd0","\u975e\u6cd5\u4ea4\u6613\u91ce\u751f\u52a8\u7269\u7684\u6d3b\u52a8"],
    poachers:["n.","\u5077\u730e\u8005","\u76d7\u730e\u8005","\u975e\u6cd5\u6316\u53d6\u6d77\u9f9f\u86cb\u7684\u4eba"],
    "black market":["n.","\u9ed1\u5e02","\u975e\u6cd5\u5e02\u573a","\u975e\u6cd5\u51fa\u552e\u6d77\u9f9f\u86cb\u7684\u5e02\u573a"],
    threatened:["adj.","\u53d7\u5a01\u80c1\u7684","\u6fd2\u5371\u7684","IUCN \u7ea2\u8272\u540d\u5f55\u5217\u51fa\u7684\u72b6\u6001"],
    "data deficient":["adj.","\u6570\u636e\u4e0d\u8db3\u7684","\u8d44\u6599\u7f3a\u4e4f\u7684","flatback turtle \u7684\u540d\u5f55\u72b6\u6001"],
    frenzied:["adj.","\u75af\u72c2\u7684","\u72c2\u70ed\u7684","\u5927\u89c4\u6a21\u4ea7\u5375\u671f\u95f4\u52a0\u5267\u7684\u5077\u730e"],
    texture:["n.","\u8d28\u5730","\u7eb9\u7406","\u6d77\u9f9f\u86cb\u5916\u58f3\u9700\u8981\u4eff\u9020\u7684\u89e6\u611f"],
    flexible:["adj.","\u67d4\u97e7\u7684","\u6709\u5f39\u6027\u7684","\u6d77\u9f9f\u86cb\u5916\u58f3\u7684\u7279\u6027"],
    transmitter:["n.","\u53d1\u5c04\u5668","\u4fe1\u53f7\u53d1\u5c04\u88c5\u7f6e","\u5b89\u88c5\u5728\u5851\u6599\u7403\u5185\u7684 GPS \u90e8\u4ef6"],
    silicone:["n.","\u7845\u80f6","\u7845\u916e","\u7528\u4e8e\u5c01\u95ed\u5047\u86cb\u5916\u58f3\u7684\u6750\u6599"],
    crackdowns:["n.","\u4e25\u5389\u6253\u51fb","\u9547\u538b\u884c\u52a8","\u6267\u6cd5\u90e8\u95e8\u6253\u51fb\u975e\u6cd5\u9500\u552e"],
  },
];

const test2Coverage = [
  {
    "harvey's storage":["n.","公司","Harvey 的仓储服务","文章标题中的仓储公司名称"],
    "harvey's":["n.","哈维的","属于哈维的","文章标题中的仓储公司名称"],
    "client":["n.","客户","委托人","使用储物服务的客户"],
    "clients":["n.","客户们","顾客","正在整理或装修房产的储物服务客户"],
    "lorries":["n.","卡车","货车","停在储物单元外的货车"],
    "de-cluttering":["v.","整理杂物","清理杂乱","客户整理家中物品而使用储物服务"],
    "cluttering":["v.","使杂乱","堆满杂物","de-cluttering 中表示清理杂物"],
    "decorated":["adj.","装饰的","装修的","客户房产正在装修"],
    "no-nonsense":["adj.","直截了当的","不含糊的","定价简单透明且没有隐藏费用"],
    "nonsense":["n.","胡说","无意义的话","no-nonsense pricing 中表示不含糊的定价"],
    "competitive":["adj.","有竞争力的","价格合理的","储物单元费率具有竞争力"],
    "no-nonsense competitive pricing":["n.","透明且有竞争力的定价","实惠的定价","学生储物服务没有隐藏费用的定价"],
    "organising":["v.","组织","安排","客户负责安排运输"],
    van:["n.","厢式货车","面包车","可推荐的当地货车和司机租赁公司"],
    vehicle:["n.","车辆","交通工具","题目中开车到储物单元旁的车辆"],
    "heavy-duty locks and keys":["n.","重型锁和钥匙","坚固的锁具","公司随储物单元提供的锁和钥匙"],
    "share a storage unit":["v.","共享储物单元","共用仓位","题目中关于与他人共用仓位的说法"],
    customer:["n.","\u5ba2\u6237","\u6d88\u8d39\u8005","\u4f7f\u7528\u4ed3\u50a8\u670d\u52a1\u7684\u4eba"],
    "storage unit":["n.","\u50a8\u7269\u5355\u5143","\u4ed3\u4f4d","\u5ba2\u6237\u79df\u7528\u7684\u72ec\u7acb\u50a8\u5b58\u7a7a\u95f4"],
    "drop items":["v.","\u653e\u4e0b\u7269\u54c1","\u6295\u653e\u7269\u54c1","\u5c06\u7269\u54c1\u9001\u5230\u6216\u653e\u5165\u4ed3\u4f4d"],
    affordable:["adj.","\u8d1f\u62c5\u5f97\u8d77\u7684","\u4ef7\u683c\u5408\u7406\u7684","\u9002\u5408\u5b66\u751f\u7684\u4ed3\u50a8\u4ef7\u683c"],
    "student storage":["n.","\u5b66\u751f\u50a8\u5b58","\u5b66\u751f\u4ed3\u50a8","\u5b66\u751f\u65c5\u884c\u6216\u56de\u5bb6\u65f6\u5b58\u653e\u7269\u54c1"],
  },
  {
    "horse-drawn fire engines":["n.","马拉消防车","马车式消防车","博物馆原建筑曾存放的消防设备"],
    "heroic achievement":["n.","英雄事迹","英勇成就","博物馆奖章所纪念的英勇行为"],
    museum:["n.","\u535a\u7269\u9986","\u535a\u7269\u9662","\u6587\u4e2d\u4ecb\u7ecd\u7684\u5730\u65b9\u535a\u7269\u9986"],
    agriculture:["n.","\u519c\u4e1a","\u519c\u4e1a\u751f\u4ea7","\u4e0e\u5730\u533a\u519c\u4e1a\u5386\u53f2\u76f8\u5173\u7684\u4e3b\u9898"],
    transport:["n.","\u4ea4\u901a","\u8fd0\u8f93","\u5730\u65b9\u4ea4\u901a\u53d1\u5c55\u7684\u5386\u53f2"],
    "outside":["adv.","\u5916\u90e8","\u6237\u5916","\u535a\u7269\u9986\u7684\u82b1\u56ed\u7b49\u6237\u5916\u533a\u57df"],
    original:["adj.","\u539f\u4f5c\u7684","\u539f\u59cb\u7684","\u53ef\u4ee5\u67e5\u770b\u4f5c\u5bb6\u624b\u7a3f\u7684\u539f\u4f5c"],
    environmental:["adj.","\u73af\u5883\u7684","\u73af\u5883\u4fdd\u62a4\u7684","\u4e0e\u81ea\u7136\u4fdd\u62a4\u6709\u5173\u7684\u8bae\u9898"],
    heroic:["adj.","\u82f1\u96c4\u7684","\u82f1\u52c7\u7684","\u9632\u6b62\u5217\u8f66\u4e8b\u6545\u7684\u82f1\u52c7\u884c\u4e3a"],
  },
  {
    "carbon-monoxide poisoning":["n.","一氧化碳中毒","一氧化碳造成的中毒","管道工员工接触一氧化碳后的伤害"],
    safety:["n.","\u5b89\u5168","\u5b89\u5168\u6027","\u7ba1\u9053\u5de5\u4f5c\u4e2d\u7684\u5b89\u5168\u8981\u6c42"],
    dangerous:["adj.","\u5371\u9669\u7684","\u5371\u9669\u6027\u9ad8\u7684","\u7ba1\u9053\u5de5\u4f5c\u53ef\u80fd\u5f88\u5371\u9669"],
    diseases:["n.","\u75be\u75c5","\u75c5\u75be","\u751f\u7269\u5371\u5bb3\u53ef\u4f20\u64ad\u7684\u75be\u75c5"],
    "protective clothing and equipment":["n.","\u9632\u62a4\u670d\u548c\u8bbe\u5907","\u9632\u62a4\u7528\u54c1","\u63a5\u89e6\u751f\u7269\u5371\u5bb3\u65f6\u5e94\u4f7f\u7528\u7684\u7528\u54c1"],
    poisoning:["n.","\u4e2d\u6bd2","\u6bd2\u5bb3","\u5458\u5de5\u63a5\u89e6\u4e00\u6c27\u5316\u78b3\u540e\u7684\u75c7\u72b6"],
    electrical:["adj.","\u7535\u7684","\u7535\u6c14\u7684","\u4e0e\u5de5\u4f5c\u5730\u70b9\u7535\u529b\u6709\u5173\u7684"],
  },
  {
    "careful management":["n.","\u8c28\u614e\u7ba1\u7406","\u7ec6\u81f4\u7ba1\u7406","\u5b9e\u65bd\u7075\u6d3b\u5de5\u4f5c\u6240\u9700\u7684\u7ba1\u7406"],
    implementing:["v.","\u5b9e\u65bd","\u843d\u5b9e","\u5f00\u59cb\u5b9e\u884c\u7075\u6d3b\u5de5\u4f5c"],
    "well-defined objectives":["n.","\u660e\u786e\u76ee\u6807","\u6e05\u6670\u7684\u76ee\u6807","\u5458\u5de5\u4ece\u4e00\u5f00\u59cb\u5c31\u5e94\u5f97\u5230\u7684\u76ee\u6807"],
    "end-of-the-day review":["n.","\u65e5\u7ec8\u590d\u76d8","\u6bcf\u65e5\u68c0\u67e5","\u521d\u671f\u68c0\u67e5\u5de5\u4f5c\u8fdb\u5c55\u7684\u5b89\u6392"],
    calendar:["n.","\u65e5\u5386","\u65e5\u7a0b\u8868","\u67e5\u770b\u540c\u4e8b\u4f4d\u7f6e\u7684\u5171\u4eab\u65e5\u5386"],
    "forms of collaboration":["n.","\u5404\u79cd\u534f\u4f5c\u5f62\u5f0f","\u5408\u4f5c\u65b9\u5f0f","\u8fdc\u7a0b\u5458\u5de5\u4e4b\u95f4\u7684\u5404\u79cd\u5408\u4f5c"],
    "more productive":["adj.","\u66f4\u9ad8\u6548\u7684","\u751f\u4ea7\u529b\u66f4\u9ad8\u7684","\u5728\u5bb6\u5de5\u4f5c\u53ef\u80fd\u66f4\u9ad8\u6548"],
  },
  {
    "paso pacifico's":["n.","帕索太平洋组织的","Paso Pacifico 的","文章中实施海龟假蛋项目的组织"],
    "flatback turtle":["n.","\u5e73\u80cc\u9f9f","\u5e73\u80cc\u6d77\u9f9f","\u6587\u4e2d\u8ba8\u8bba\u7684\u6d77\u9f9f\u7269\u79cd"],
    "additional threats":["n.","\u989d\u5916\u5a01\u80c1","\u65b0\u589e\u5a01\u80c1","\u6d77\u9f9f\u9762\u4e34\u7684\u5176\u4ed6\u98ce\u9669"],
    "intensive fishing":["n.","\u5bc6\u96c6\u6355\u635e","\u8fc7\u5ea6\u6355\u9c7c","\u6d77\u9f9f\u9762\u4e34\u7684\u5a01\u80c1\u4e4b\u4e00"],
    "climate change":["n.","\u6c14\u5019\u53d8\u5316","\u6c14\u5019\u53d8\u6696","\u6d77\u9f9f\u6816\u606f\u9762\u4e34\u7684\u73af\u5883\u5a01\u80c1"],
    "illegally taken":["adj.","\u88ab\u975e\u6cd5\u62ff\u8d70\u7684","\u88ab\u76d7\u53d6\u7684","\u6d77\u9f9f\u86cb\u88ab\u5077\u730e\u8005\u62ff\u8d70"],
    uncontrolled:["adj.","\u5931\u63a7\u7684","\u65e0\u6cd5\u63a7\u5236\u7684","\u5c3c\u52a0\u62c9\u74dc\u5077\u730e\u6d3b\u52a8\u7684\u72b6\u51b5"],
    unregulated:["adj.","\u65e0\u76d1\u7ba1\u7684","\u7f3a\u4e4f\u89c4\u7ba1\u7684","\u5077\u730e\u6d3b\u52a8\u7f3a\u4e4f\u6709\u6548\u7ba1\u7406"],
    "fake eggs":["n.","\u5047\u86cb","\u4eba\u9020\u9f9f\u86cb","\u542b\u6709 GPS \u8ffd\u8e2a\u88c5\u7f6e\u7684\u5047\u6d77\u9f9f\u86cb"],
    "gps tracking devices":["n.","GPS \u8ffd\u8e2a\u88c5\u7f6e","\u5b9a\u4f4d\u8bbe\u5907","\u7528\u6765\u8ffd\u8e2a\u88ab\u8d70\u8d70\u79c1\u6d77\u9f9f\u86cb\u7684\u88c5\u7f6e"],
    potential:["adj.","\u6f5c\u5728\u7684","\u53ef\u80fd\u7684","\u5047\u86cb\u53ef\u80fd\u63ed\u793a\u8d70\u79c1\u5e02\u573a"],
    waterproof:["adj.","\u9632\u6c34\u7684","\u4e0d\u6f0f\u6c34\u7684","\u7528\u7845\u80f6\u5c01\u95ed\u540e\u7684\u5916\u58f3"],
    "massive deployment":["n.","\u5927\u89c4\u6a21\u6295\u653e","\u5927\u91cf\u90e8\u7f72","\u5728\u5077\u730e\u8005\u5bdf\u89c9\u524d\u6295\u653e\u8bb8\u591a\u5047\u86cb"],
  },
];

const providerKey = (value) => wordKey(value)
  .replaceAll("â€™", "'")
  .replace(/[‘’‚‛′]/g, "'");

function buildProviderIndex(tables) {
  const index = new Map();
  for (const table of tables) {
    const entries = table instanceof Map ? table.entries() : Object.entries(table || {});
    for (const [name, row] of entries) {
      const key = providerKey(name);
      if (key && !index.has(key)) index.set(key, row);
    }
  }
  return index;
}

const commonIndex = buildProviderIndex([common]);
const test1Indexes = examples.map((table, passage) => buildProviderIndex([
  supplements[passage], test1Coverage[passage], table, common,
]));
const test2Indexes = additionalCoverage.map((table, passage) => buildProviderIndex([
  table, test2Polished[passage], test2Coverage[passage], common,
]));

// The later Cambridge books are sourced from the local review JSON archive.
// Keep one precompiled index per test/passage so lookup does not scan the
// complete bank on every selection. Context is attached only for Cambridge 15.
const expandedIndexes = Object.fromEntries(Object.entries(expandedVocabulary).map(([testKey, passages]) => [
  testKey,
  passages.map((entry) => ({
    index: buildProviderIndex([entry.terms, common]),
    context: entry.context || "",
  })),
]));
const lexicalIndexes = Object.fromEntries(Object.entries(lexicalVocabulary).map(([testKey, passages]) => [
  testKey,
  passages.map((entry) => ({
    index: buildProviderIndex([entry.terms]),
    context: entry.context || "",
  })),
]));
const mergedIndexes = Object.fromEntries(Object.keys(lexicalIndexes).map((testKey) => [
  testKey,
  lexicalIndexes[testKey].map((lexical, passage) => {
    const isTest2 = testKey === "cambridge-15-gt/test-2";
    const expanded = expandedIndexes[testKey]?.[passage];
    const base = (isTest2 ? test2Indexes : test1Indexes)[passage];
    return {
      index: buildProviderIndex([expanded?.index, base, lexical.index, common]),
      context: expanded?.context || lexical.context || "",
    };
  }),
]));

export const sampleProvider = {
  coverage: lexicalCoverage,
  supports: (testKey) => [
    "cambridge-15-gt/test-1", "cambridge-15-gt/test-2",
    ...Object.keys(expandedIndexes).filter((key) => !["cambridge-15-gt/test-1", "cambridge-15-gt/test-2"].includes(key)),
  ].includes(testKey) || Object.hasOwn(lexicalIndexes, testKey) ||
    /^cambridge-(18|19|20)-gt\/test-[1-4]$/.test(testKey),
  translate(text, { testKey, passage, block, source = "", start = 0 }) {
    const activeTestKey = testKey || "cambridge-15-gt/test-1";
    const rawText = String(text || "").trim();
    if (!/^[A-Za-z]+(?:['\u2019-][A-Za-z]+)*$/.test(rawText)) return null;
    const key = providerKey(rawText);
    if (lexicalProperNames.has(key)) return null;
    const isTest2 = activeTestKey === "cambridge-15-gt/test-2";
    const baseIndexes = (isTest2 ? test2Indexes : test1Indexes)[passage];
    const merged = mergedIndexes[activeTestKey]?.[passage];
    const expanded = expandedIndexes[activeTestKey]?.[passage] || null;
    const lexical = lexicalIndexes[activeTestKey]?.[passage] || null;
    const index = merged?.index || expanded?.index || lexical?.index || baseIndexes;
    if (!index) return null;
    // Proper names are excluded from the local lexical provider.
    const lookupKey = key;
    let row = index.get(lookupKey) || commonIndex.get(lookupKey);
    let expandedContext = merged?.context || expanded?.context || lexical?.context || "";
    if (!row || row[4] === "local-generated") return null;
    const after = source.slice(start + rawText.length);
    if (passage === 4 && key === "take" && block === "question")
      row = ["v.", "拿取", "承担", "与 on 连用指承担新的职责"];
    if (passage === 4 && key === "process" && block === "5")
      row = ["v.", "处理", "加工", "用摇床处理砂石"];
    if (passage === 4 && key === "dropped")
      row = block === "question" ? ["v.", "落下", "掉下", "金粒沉到箱底"] :
        ["v.", "下跌", "下降", "矿工的日薪大幅下降"];
    if (passage === 4 && key === "set" && /^ off/i.test(after))
      row = ["v.", "设置", "使开始", "与 off 搭配指引起狂热"];
    if (passage === 4 && key === "got" && block === "question")
      row = ["v.", "得到", "获得", "题目选项中指赚到钱"];
    if (passage === 1 && key === "clean" && block === "question")
      row = ["adj.", "干净的", "清洁的", "锅盖洗得很干净"];
    if (passage === 0 && key === "card" && source.includes("card telling"))
      row = ["n.", "卡片", "明信片", "题目中通知收件人的卡片"];
    if (passage === 0 && key === "using" && block === "question")
      row = ["v.", "使用", "运用", "使用银行交易撤款机制"];
    if (passage === 3 && key === "working" && block === "17")
      row = ["adj.", "工作的", "运转中的", "与 days 连用表示工作日"];
    if (passage === 3 && key === "working" && ["8", "9"].includes(block))
      row = ["v.", "工作", "运转", "从事有报酬的工作"];
    if (passage === 0 && key === "refund" && block === "4")
      row = ["v.", "退还", "偿付", "把货款退回到买家的账户"];
    if (passage === 3 && key === "claim" && ["16", "17"].includes(block))
      row = ["n.", "申请", "索赔", "生育津贴申请"];
    const lexicalRow = lexical?.index.get(lookupKey);
    const sourceTag = row[4] || (row === lexicalRow ? lexicalRow?.[4] : "verified-local");
    const [pos, first, second, context] = row;
    const resolvedContext = activeTestKey.startsWith("cambridge-15-gt/") ? (context || expandedContext) : "";
    const result = resolvedContext ?
      { pos, meanings: [first, second], context: resolvedContext } :
      { pos, meanings: [first, second] };
    if (sourceTag) result.source = sourceTag;
    return result;
  },
};
