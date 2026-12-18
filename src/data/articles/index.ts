import type { PublishedArticle } from '../../lib/articles';
import { article01 } from './01-huanqiuti-iepl-node-topology';
import { article02 } from './02-hk-vs-jp-vs-sg-node-latency-atlas';
import { article03 } from './03-dalaoyun-node-tier-and-iepl-dispatch';
import { article04 } from './04-yunjixiexian-minimal-node-strategy';
import { article05 } from './05-shandianshu-node-profile-and-new-channel';
import { article06 } from './06-liulianyun-high-traffic-node-planning';
import { article07 } from './07-shenxingjiasu-balanced-node-matrix';
import { article08 } from './08-shanyue-8rmb-probe-and-1tb-pool';
import { article09 } from './09-jilianyun-dual-protocol-trojan-vless';
import { article10 } from './10-guangsuyun-official-domain-and-200gb';
import { article11 } from './11-iepl-vs-iplc-vs-bgp-transit-anatomy';
import { article12 } from './12-ai-coding-and-llm-node-isolation';
import { article13 } from './13-vless-reality-vs-trojan-vs-hysteria2';
import { article14 } from './14-mihomo-urltest-fallback-loadbalance';
import { article15 } from './15-us-west-vs-us-east-node-routing';
import { article16 } from './16-streaming-4k-node-bandwidth-and-multiplier';
import { article17 } from './17-dual-airport-entry-heterogeneous-failover';
import { article18 } from './18-node-multiplier-math-and-true-gb-cost';
import { article19 } from './19-sing-box-ruleset-and-dns-leak-prevention';
import { article20 } from './20-mobile-5g-wifi-handoff-node-stability';
import { article21 } from './21-feiv-iepl-bgp-hybrid-node-analysis';
import { article22 } from './22-lingdongyun-custom-70gb-vs-150gb-onetime';
import { article23 } from './23-tiziyun-89rmb-annual-keepalive-guide';
import { article24 } from './24-sujie-90rmb-70gb-annual-value-audit';
import { article25 } from './25-bianyuanjiedian-iplc-vless-profile';
import { article26 } from './26-kuaili-annual-30-to-50gb-conservative-math';
import { article27 } from './27-muguangjiasu-300gb-40rmb-and-annual-pool';
import { article28 } from './28-guangnianti-18rmb-110gb-entry-benchmark';
import { article29 } from './29-yinxingren-109rmb-80gb-monthly-annual';
import { article30 } from './30-langwang-bgp-trojan-and-180gb-onetime';
import { article31 } from './31-kexinyun-rank20-and-persisted-lock-truth';
import { article32 } from './32-guangdong-vs-shanghai-vs-beijing-entry-corridor';
import { article33 } from './33-chinanet-163-vs-cn2-gia-vs-cmin2-cuii';
import { article34 } from './34-taiwan-and-korea-nodes-use-cases';
import { article35 } from './35-uk-de-nl-european-node-selection';
import { article36 } from './36-native-ip-vs-broadcast-ip-node-truth';
import { article37 } from './37-clash-verge-rev-mihomo-tun-vs-system-proxy';
import { article38 } from './38-shadowrocket-ios-node-rule-optimization';
import { article39 } from './39-openwrt-openclash-router-node-dispatch';
import { article40 } from './40-peak-hour-packet-loss-and-jitter-diagnosis';
import { TASK_02_03_ARTICLES } from './batch3';
import { TASK_02_04_ARTICLES } from './batch4';

export const TASK_02_01_ARTICLES: PublishedArticle[] = [
  article01,
  article02,
  article03,
  article04,
  article05,
  article06,
  article07,
  article08,
  article09,
  article10,
  article11,
  article12,
  article13,
  article14,
  article15,
  article16,
  article17,
  article18,
  article19,
  article20,
];

export const TASK_02_02_ARTICLES: PublishedArticle[] = [
  article21,
  article22,
  article23,
  article24,
  article25,
  article26,
  article27,
  article28,
  article29,
  article30,
  article31,
  article32,
  article33,
  article34,
  article35,
  article36,
  article37,
  article38,
  article39,
  article40,
];

export const ALL_PUBLISHED_ARTICLES: PublishedArticle[] = [
  ...TASK_02_01_ARTICLES,
  ...TASK_02_02_ARTICLES,
  ...TASK_02_03_ARTICLES,
  ...TASK_02_04_ARTICLES,
];
