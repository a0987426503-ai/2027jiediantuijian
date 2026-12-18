# 2027节点推荐 — 导航体系、多级专题集群、URL 规划与关键词映射

## 一、导航与多级专题集群架构

全站采用 **6 个一级导航入口 + 4 大节点垂直专题集群 + 20 家独立品牌档案 + 200 篇节点知识文章（4 批次规划）+ 决策工具矩阵**，所有路由均避开 32 个历史博客已高频率占用的顶层路径：

| 一级导航 | 对应 URL | 下拉二级栏目 / 子路由 | 搜索意图定位 |
|---|---|---|---|
| **首页** | `/` | — | 综合“机场推荐 / 2027节点推荐”核心转化与总览 |
| **机场推荐榜** | `/jichang-bangdan/` | 20 家锁定总榜 (`/jichang-bangdan/`)、品牌 1v1 横向比较 (`/duizhao-tai/`)、评测方法与口径 (`/fangfa-yanzheng/`) | 机场排行榜、稳定机场推荐、专线机场对比决策 |
| **环球梯一号** | `/huanqiuti-zhuanqu/` | 环球梯 10 档现售 SSOT (`/huanqiuti-zhuanqu/`)、环球梯深度档案 (`/jichang-minglu/huanqiuti/`) | 环球梯官网/套餐/HQ66 优惠码与 #1 主推转化 |
| **20家机场库** | `/jichang-minglu/` | 20 家现役名录 (`/jichang-minglu/`)、单品牌详情 (`/jichang-minglu/<slug>/`) | 各机场品牌名称评测、套餐结构、推广链接与 FAQ |
| **节点与线路** | `/jiedian-zhuanti/` | 专题 1 地域节点 (`/jiedian-zhuanti/diyu-jiedian/`)、专题 2 专线架构 (`/jiedian-zhuanti/xianlu-jiagou/`)、专题 3 协议客户端 (`/jiedian-zhuanti/xieyi-kehuduan/`)、专题 4 实盘与避坑 (`/jiedian-zhuanti/taocan-bikeng/`)、200 篇总目录 (`/jiedian-wenzhang/`) | 香港/日本/新加坡/美国节点、IEPL/IPLC、VLESS/Trojan/Hysteria2、客户端节点调度 |
| **算价与工具** | `/suanjia-gongju/` | 单 GB 节点算价器 (`/suanjia-gongju/`)、问答百科中心 (`/wenda-ku/`)、站内全文检索 (`/chaxun/`) | 单 GB 成本折算、预算周期匹配、常见问题与全站检索 |

---

## 二、全站基础页面 URL 规划与索引策略

| 页面路径 | 页面类型 | Sitemap 收录 | Robots 策略 | 主承接关键词 |
|---|---|---|---|---|
| `/` | 首页 | 是 | `index, follow` | 2027节点推荐、机场推荐 2027 |
| `/jichang-bangdan/` | 排行榜总页 | 是 | `index, follow` | 2027机场排行榜、稳定高速机场排行 |
| `/huanqiuti-zhuanqu/` | #1 环球梯专刊 | 是 | `index, follow` | 环球梯套餐、环球梯优惠码 HQ66 |
| `/jichang-minglu/` | 20 家品牌索引 | 是 | `index, follow` | 机场大全、20家机场品牌名录 |
| `/jichang-minglu/[slug]/` (×20) | 独立品牌档案 | 是 | `index, follow` | `<品牌名> 机场评测、套餐与优惠码` |
| `/jiedian-zhuanti/` | 四大节点专题总览 | 是 | `index, follow` | 节点专题、机场节点线路导航 |
| `/jiedian-zhuanti/[cluster]/` (×4) | 专题集群首页 | 是 | `index, follow` | 地域节点 / IEPL 专线 / 协议兼容 / 选型避坑 |
| `/jiedian-wenzhang/` | 200 篇规划与文章目录 | 是 | `index, follow` | 节点选型指南、2027机场节点评测文库 |
| `/duizhao-tai/` | 品牌 1v1 横向比较台 | 是 | `index, follow` | 机场对比、品牌套餐横评工具 |
| `/suanjia-gongju/` | 单 GB 与周期算价器 | 是 | `index, follow` | 机场单GB成本计算、月付年付比价 |
| `/wenda-ku/` | 全站 FAQ 问答中心 | 是 | `index, follow` | 机场选购常见问题、节点使用问答 |
| `/fangfa-yanzheng/` | 评测方法与口径说明 | 是 | `index, follow` | 节点评测方法论、测试证据与排位口径 |
| `/tuiguang-shuoming/` | 商业推广与联盟披露 | 是 | `index, follow` | 机场推广关系披露、合作声明 |
| `/guanyu-women/` | 关于本站与联系 | 是 | `index, follow` | 2027节点推荐关于与 @swbl1100 联系 |
| `/mianze-yinsi/` | 免责与隐私政策 | 是 | `index, follow` | 网站免责声明、隐私条款 |
| `/chaxun/` | Pagefind 站内搜索 | **否** | `noindex, follow` | （站内功能页，排除出 Sitemap） |
| `/tiaozhuan/[slug]/` (×20) | 出站推广跳转网关 | **否** | `noindex, nofollow` | （统一承载 Aff 链接与合规披露） |
| `/404.html` | 404 错误页 | **否** | `noindex, nofollow` | （路由错误兜底） |

- **当前 TASK 01 基础可索引页面总计**：`1`（首页）+ `1`（榜单）+ `1`（环球梯专刊）+ `1`（名录）+ `20`（品牌档案）+ `1`（专题总览）+ `4`（四大专题）+ `1`（文章规划目录）+ `7`（对照台/算价/问答/方法/披露/关于/隐私）= **37 个基础可索引页面**（外加 20 个 `noindex` 跳转页 + `/chaxun/` + `/404.html` 共 59 个静态 HTML 页面；后续 4 个批次 200 篇文章全部交付后可索引页将扩展至 `237` 页）。
