export const SITE = {
  name: '2027节点推荐',
  engMark: 'JIEDIAN LAB · 2027',
  domain: '2027jiediantuijian.mom',
  url: 'https://2027jiediantuijian.mom',
  tagline: '节点线路拓扑 · 地域延迟结构 · 20家核心机场实盘选型平台',
  description:
    '2027节点推荐专注机场品牌推荐、20家现役机场固定榜单、IEPL/IPLC 专线节点拓扑、地域延迟分析与客户端协议调度方案，帮助跨境办公与研发用户稳妥选型。',
  telegramHandle: '@swbl1100',
  telegramUrl: 'https://t.me/swbl1100',
  disclosureText: '含推广链接，通过链接注册可能为本站带来佣金',
  copyrightYear: '2027',
} as const;

export interface NavSubItem {
  label: string;
  href: string;
  desc: string;
}

export interface NavGroup {
  id: string;
  label: string;
  href: string;
  summary: string;
  children: NavSubItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    id: 'home',
    label: '首页',
    href: '/',
    summary: '2027机场推荐主推总览、拓扑视图与快速筛选入口',
    children: [],
  },
  {
    id: 'rankings',
    label: '机场推荐榜',
    href: '/jichang-bangdan/',
    summary: '20家锁定顺位总榜、1v1 横向对比与排序声明',
    children: [
      { label: '2027 核心机场总榜 (1–20名)', href: '/jichang-bangdan/', desc: '固定 Top3 + 第4–6/10–20持久化序列' },
      { label: '品牌 1v1 横向对照台', href: '/duizhao-tai/', desc: '同屏对比两家品牌的专线、协议、优惠码与档位' },
      { label: '评测口径与排名声明', href: '/fangfa-yanzheng/', desc: '区分商业推荐排位与客观实测数据边界' },
    ],
  },
  {
    id: 'huanqiuti',
    label: '环球梯一号',
    href: '/huanqiuti-zhuanqu/',
    summary: '永久第1名主推品牌、10档现售 SSOT 与 HQ66 指南',
    children: [
      { label: '环球梯核心专刊 (#1)', href: '/huanqiuti-zhuanqu/', desc: '月付¥19起、学生¥96/年及4档不限时包全表' },
      { label: '环球梯独立品牌档案', href: '/jichang-minglu/huanqiuti/', desc: '10条专属问答、优惠码 HQ66 与兼容客户端建议' },
    ],
  },
  {
    id: 'brands',
    label: '20家机场库',
    href: '/jichang-minglu/',
    summary: '现役20家独立档案、78档参考套餐与历史23家隔离',
    children: [
      { label: '20家核心机场索引', href: '/jichang-minglu/', desc: '按固定席位、专线架构、协议与优惠码快速检索' },
      { label: '#2 大佬云档案', href: '/jichang-minglu/dalaoyun/', desc: '7档月付/年付/买断方案与优惠码 dly88' },
      { label: '#3 云界线档案', href: '/jichang-minglu/yunjixiexian/', desc: '精简双档 ¥22/150GB 与优惠码 yjx888' },
      { label: '#5 闪电鼠档案', href: '/jichang-minglu/shandianshu/', desc: '新版推广码 iDcKeUkn 与优惠码 sds88' },
    ],
  },
  {
    id: 'clusters',
    label: '节点与线路',
    href: '/jiedian-zhuanti/',
    summary: '四大节点专题支柱与 200 篇原创内容分批规划目录',
    children: [
      { label: '专题一：地域节点拓扑', href: '/jiedian-zhuanti/diyu-jiedian/', desc: '港/日/新/美/欧节点 ASN、绕路排查与 AI 分流' },
      { label: '专题二：专线与中转架构', href: '/jiedian-zhuanti/xianlu-jiagou/', desc: 'IEPL/IPLC/BGP 原理、国内入口与晚高峰拥塞诊断' },
      { label: '专题三：协议与客户端调度', href: '/jiedian-zhuanti/xieyi-kehuduan/', desc: 'VLESS/Trojan/Hysteria2 与 Mihomo/sing-box 策略' },
      { label: '专题四：实盘选型与避坑', href: '/jiedian-zhuanti/taocan-bikeng/', desc: '主备组合、防跑路月付原则与买断盈亏测算' },
      { label: '200 篇内容规划总目', href: '/jiedian-wenzhang/', desc: '20+20+100+60 四批次选题台账与内链路径' },
    ],
  },
  {
    id: 'tools',
    label: '算价与工具',
    href: '/suanjia-gongju/',
    summary: '单GB算价器、问答百科中心与全站全文检索',
    children: [
      { label: '单GB与倍率算价器', href: '/suanjia-gongju/', desc: '考虑节点倍率、重置周期与年付均摊的真实算价' },
      { label: '全站问答百科中心', href: '/wenda-ku/', desc: '汇总全站 2,210 条独立 FAQ 检索视图' },
      { label: '站内全文检索', href: '/chaxun/', desc: '基于 Pagefind WebAssembly 的本地高速检索' },
    ],
  },
];

export interface ClusterMeta {
  slug: 'diyu-jiedian' | 'xianlu-jiagou' | 'xieyi-kehuduan' | 'taocan-bikeng';
  code: string;
  name: string;
  shortDesc: string;
  focusAngles: string[];
  targetIntent: string;
  editorialNotes: string[];
}

export const CLUSTERS: ClusterMeta[] = [
  {
    slug: 'diyu-jiedian',
    code: 'NODE-01',
    name: '地域节点拓扑与跨境落地选型',
    shortDesc: '深入拆解香港、日本、新加坡、北美、欧洲及冷门地区节点的 ASN 特征、物理绕路风险、流媒体与 AI 风控隔离方案。',
    focusAngles: ['港/日/新/美节点对比', '原生IP与广播IP辨析', 'AI会话静态锁区', '科研与跨境独立站IP隔离'],
    targetIntent: '帮助用户依据业务所属地理位置挑选低绕路、低风控落地节点。',
    editorialNotes: [
      '地理物理距离往往决定网络往返的下限：华南用户连往香港机房通常比跨太平洋连往美西具备几十毫秒以上的先天低时延优势，处理网页检索与实时命令回显应优先采用近端节点。',
      '面向欧美开发控制台、外贸店铺后台与严苛人工智能交互端口时，重点不在于盲目追求最低延迟，而是锁定单一地域落地出口避免会话过程中途跨国跳区引起安全风控校验。',
      '冷门国家或特定区域落地节点在部分流媒体版权解锁中带有高倍率消耗系数，因此日常大文件同步或常规浏览务必要借助规则分流列表予以剥离隔离。',
    ],
  },
  {
    slug: 'xianlu-jiagou',
    code: 'NODE-02',
    name: '专线骨干与中转架构解析',
    shortDesc: '梳理 IEPL、IPLC、BGP 多线与直连路径的底层传输结构，结合国内三网入口（粤/沪/京）定位晚高峰丢包与抖动成因。',
    focusAngles: ['IEPL vs IPLC vs BGP', '三网骨干拥塞定位', 'MTU/BBR/QoS原理', '海缆故障异网逃生'],
    targetIntent: '厘清宣传术语与物理链路差异，看懂影响晚高峰速率的关键变量。',
    editorialNotes: [
      '评价一条跨海通道的成色，不能只盯住结尾落地机房所在城市，国内第一跳入网城市与当地家庭宽带运营商的跨省互联质量往往决定了晚间拥堵期的真实丢包水位。',
      '商用私有以太网或租用专线在穿越国际出口拥堵段时具有物理通道隔离特性，而多线边界路由入口则能灵活贴合移动、联通、电信三网的动态路由优选，两者各有擅长。',
      '面对高并发长肥管道数据传输时，单线程吞吐效率不仅受限标称总带宽，还直接受到链路抖动方差、拥塞控制算法以及分片长度调优的影响。',
    ],
  },
  {
    slug: 'xieyi-kehuduan',
    code: 'NODE-03',
    name: '协议栈与客户端节点调度',
    shortDesc: '聚焦 VLESS、Trojan、Hysteria2 握手特性及 Clash Verge Rev、v2rayN、Shadowrocket、Stash、sing-box 与 OpenWrt 分流工程。',
    focusAngles: ['Mihomo策略组树', 'TUN vs 系统代理', 'Fake-IP防DNS泄漏', '移动端5G切网保活'],
    targetIntent: '指导用户在各操作系统下正确导入 20 家核心品牌订阅并防止漏流偷跑。',
    editorialNotes: [
      '选对开源内核只是第一步，合理编排节点分组才是确保稳定顺畅的核心：日常高频访问区宜手工选定低波动线路，而仅在特定节点彻底中断时触发备用降级逻辑。',
      '电脑终端命令行程序、容器引擎及商店独立桌面应用通常不主动读取系统代理环境变量，这类场景往往需要借助三层虚拟网卡模式才能将请求平稳送入跨境隧道。',
      '现代浏览器自带的加密域名解析选项偶尔会越过本地代理客户端抢先解析地址，排查规则失效或分流绕道故障时应当逐一核验浏览器与客户端的解析接管层级。',
    ],
  },
  {
    slug: 'taocan-bikeng',
    code: 'NODE-04',
    name: '品牌实盘档案与节点避坑决策',
    shortDesc: '基于 20 家核心机场 SSOT 与 78 档参考套餐，制定双机场异构组合、月/年/不限时盈亏测算、优惠码核验及反跑路安全边界。',
    focusAngles: ['20家1v1同档比对', '不限时包盈亏测算', '月付试水反跑路', '虚假测速图识别'],
    targetIntent: '把节点技术优势落脚到理性消费、成本核算与合规账号保护。',
    editorialNotes: [
      '再吸引人的年度打包低单价都不应越过首月实地检验这一防线：坚持先付最小月度门槛在自身固定用网场景验证两周早晚高峰稳态，比看任何第三方跑分截图都真实。',
      '构建“主力月付品牌叠加异构买断不限时备用包”双线防御矩阵，能够以极低固定成本在主用厂商遭遇海底光缆维护或网关临时割接时提供十秒内热备接管。',
      '核对价格务必紧盯各品牌结账页实时数字与计费重置规则，留意全年共用总额池与按自然月重置额度之间的本质差距，防范误购后在月底提前触顶断流。',
    ],
  },
];
