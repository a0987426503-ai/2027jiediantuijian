type PagefindCtor = new (opts: Record<string, unknown>) => unknown;

export function initPagefindSearch(): void {
  const container = document.getElementById('jd27-pagefind-mount');
  if (!container) return;

  let attempts = 0;
  const tryMount = (): void => {
    const ctor = (window as unknown as { PagefindUI?: PagefindCtor }).PagefindUI;
    if (typeof ctor === 'function') {
      new ctor({
        element: '#jd27-pagefind-mount',
        showSubResults: true,
        showImages: false,
        excerptLength: 24,
        translations: {
          placeholder: '输入机场名称、优惠码、专线（IEPL/IPLC）、协议或节点地区…',
          zero_results: '未匹配到相关档案，请换用更短关键词如“环球梯”“闪电鼠”“IEPL”。',
          many_results: '共检索到 [COUNT] 条站内匹配档案',
          one_result: '检索到 1 条匹配档案',
        },
      });
      return;
    }
    attempts += 1;
    if (attempts < 25) {
      window.setTimeout(tryMount, 100);
    }
  };

  tryMount();
}
