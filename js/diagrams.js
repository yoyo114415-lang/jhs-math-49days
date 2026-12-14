/**
 * 清爽筆記本手繪感 SVG 數學示意圖產生器（純 SVG DOM 建構）
 */
(function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, text) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        node.setAttribute(k, String(v));
      }
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function createSvg(viewBox, ariaLabel) {
    return el('svg', {
      viewBox,
      role: 'img',
      'aria-label': ariaLabel,
      class: 'lesson-svg'
    });
  }

  function buildNumberLine() {
    const svg = createSvg('0 0 640 165', '數線距離與中點示意圖');

    // 主數線
    svg.appendChild(el('line', { x1: 35, y1: 95, x2: 605, y2: 95, stroke: '#1E2D3D', 'stroke-width': 2.2 }));
    svg.appendChild(el('polygon', { points: '605,90 618,95 605,100', fill: '#1E2D3D' }));
    svg.appendChild(el('text', { x: 605, y: 118, 'font-size': 12, fill: '#64748B', 'text-anchor': 'end' }, '正向 (+)'));

    // 刻度 -7 到 +6
    const startX = 65;
    const step = 40;
    for (let n = -7; n <= 6; n++) {
      const x = startX + (n + 7) * step;
      const isZero = n === 0;
      svg.appendChild(el('line', {
        x1: x, y1: isZero ? 85 : 89, x2: x, y2: isZero ? 105 : 101,
        stroke: isZero ? '#1E2D3D' : '#64748B',
        'stroke-width': isZero ? 2.4 : 1.4
      }));
      svg.appendChild(el('text', {
        x, y: 122, 'text-anchor': 'middle',
        'font-size': isZero ? 14 : 12,
        'font-weight': isZero ? '700' : '500',
        fill: isZero ? '#1E2D3D' : '#475569'
      }, String(n)));
    }

    // 標記 A(-6), 中點 M(-1), B(4)
    const xA = startX + (-6 + 7) * step; // 105
    const xM = startX + (-1 + 7) * step; // 305
    const xB = startX + (4 + 7) * step;  // 505

    // 距離弧線
    svg.appendChild(el('path', {
      d: `M ${xA} 84 Q ${(xA + xB) / 2} 18 ${xB} 84`,
      fill: 'none', stroke: '#2E7D5B', 'stroke-width': 2, 'stroke-dasharray': '5 4'
    }));
    svg.appendChild(el('rect', { x: 225, y: 24, width: 160, height: 26, rx: 6, fill: '#FEF3C7', stroke: '#D97706', 'stroke-width': 1 }));
    svg.appendChild(el('text', { x: 305, y: 42, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': '700', fill: '#92400E' }, '距離 |4 - (-6)| = 10'));

    // 點與標籤
    svg.appendChild(el('circle', { cx: xA, cy: 95, r: 6, fill: '#C84B31' }));
    svg.appendChild(el('text', { x: xA, y: 78, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': '700', fill: '#C84B31' }, 'A(-6)'));

    svg.appendChild(el('circle', { cx: xM, cy: 95, r: 6, fill: '#2E7D5B' }));
    svg.appendChild(el('text', { x: xM, y: 78, 'text-anchor': 'middle', 'font-size': 12.5, 'font-weight': '700', fill: '#2E7D5B' }, '中點 M(-1)'));

    svg.appendChild(el('circle', { cx: xB, cy: 95, r: 6, fill: '#2B5F82' }));
    svg.appendChild(el('text', { x: xB, y: 78, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': '700', fill: '#2B5F82' }, 'B(4)'));

    svg.appendChild(el('text', { x: 320, y: 152, 'text-anchor': 'middle', 'font-size': 12, fill: '#64748B' }, '← 越往左邊數值越小　｜　原點 0　｜　越往右邊數值越大 →'));
    return svg;
  }

  function buildExponentRule() {
    const svg = createSvg('0 0 640 165', '括號乘方與指數律對照圖');

    // 左卡：(-2)^4
    svg.appendChild(el('rect', { x: 24, y: 20, width: 280, height: 125, rx: 10, fill: '#ECFDF5', stroke: '#2E7D5B', 'stroke-width': 1.6 }));
    svg.appendChild(el('text', { x: 164, y: 48, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': '700', fill: '#1E2D3D' }, '有括號：(-2)⁴'));
    svg.appendChild(el('text', { x: 164, y: 80, 'text-anchor': 'middle', 'font-size': 13.5, fill: '#334155' }, '= (-2) × (-2) × (-2) × (-2)'));
    svg.appendChild(el('rect', { x: 114, y: 98, width: 100, height: 30, rx: 6, fill: '#2E7D5B' }));
    svg.appendChild(el('text', { x: 164, y: 118, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': '700', fill: '#FFFFFF' }, '= +16'));

    // 右卡：-2^4
    svg.appendChild(el('rect', { x: 336, y: 20, width: 280, height: 125, rx: 10, fill: '#FEF2F2', stroke: '#C84B31', 'stroke-width': 1.6 }));
    svg.appendChild(el('text', { x: 476, y: 48, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': '700', fill: '#1E2D3D' }, '無括號：-2⁴'));
    svg.appendChild(el('text', { x: 476, y: 80, 'text-anchor': 'middle', 'font-size': 13.5, fill: '#334155' }, '= - (2 × 2 × 2 × 2)'));
    svg.appendChild(el('rect', { x: 426, y: 98, width: 100, height: 30, rx: 6, fill: '#C84B31' }));
    svg.appendChild(el('text', { x: 476, y: 118, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': '700', fill: '#FFFFFF' }, '= -16'));

    // 中間 VS 標記
    svg.appendChild(el('circle', { cx: 320, cy: 82, r: 18, fill: '#FEF08A', stroke: '#CA8A04', 'stroke-width': 1.5 }));
    svg.appendChild(el('text', { x: 320, y: 87, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': '700', fill: '#854D0E' }, 'VS'));
    return svg;
  }

  function buildScientificScale() {
    const svg = createSvg('0 0 640 165', '小數點移動轉科學記號示意圖');

    // 上排：大數
    svg.appendChild(el('rect', { x: 24, y: 18, width: 592, height: 58, rx: 8, fill: '#F8FAFC', stroke: '#CBD5E1', 'stroke-width': 1.4 }));
    svg.appendChild(el('text', { x: 44, y: 52, 'font-size': 14, 'font-weight': '700', fill: '#2E7D5B' }, '大數向左移'));
    svg.appendChild(el('text', { x: 165, y: 53, 'font-size': 18, 'font-family': 'monospace', 'font-weight': '700', fill: '#1E2D3D' }, '3 5 0 0 0 .'));
    svg.appendChild(el('path', { d: 'M 278 36 Q 230 14 182 36', fill: 'none', stroke: '#2E7D5B', 'stroke-width': 2 }));
    svg.appendChild(el('polygon', { points: '182,36 190,30 189,40', fill: '#2E7D5B' }));
    svg.appendChild(el('text', { x: 230, y: 24, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': '700', fill: '#2E7D5B' }, '左移 4 位 (+4)'));
    svg.appendChild(el('text', { x: 345, y: 52, 'font-size': 16, 'font-weight': '700', fill: '#1E2D3D' }, '→   3.5 × 10⁴'));

    // 下排：小數
    svg.appendChild(el('rect', { x: 24, y: 90, width: 592, height: 58, rx: 8, fill: '#F8FAFC', stroke: '#CBD5E1', 'stroke-width': 1.4 }));
    svg.appendChild(el('text', { x: 44, y: 124, 'font-size': 14, 'font-weight': '700', fill: '#C84B31' }, '小數向右移'));
    svg.appendChild(el('text', { x: 155, y: 125, 'font-size': 18, 'font-family': 'monospace', 'font-weight': '700', fill: '#1E2D3D' }, '0 . 0 0 0 4 2'));
    svg.appendChild(el('path', { d: 'M 176 108 Q 225 86 274 108', fill: 'none', stroke: '#C84B31', 'stroke-width': 2 }));
    svg.appendChild(el('polygon', { points: '274,108 265,103 267,112', fill: '#C84B31' }));
    svg.appendChild(el('text', { x: 225, y: 96, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': '700', fill: '#C84B31' }, '右移 4 位 (-4)'));
    svg.appendChild(el('text', { x: 345, y: 124, 'font-size': 16, 'font-weight': '700', fill: '#1E2D3D' }, '→   4.2 × 10⁻⁴'));
    return svg;
  }

  function buildFactorTree() {
    const svg = createSvg('0 0 640 185', '72 的質因數分解樹狀圖');

    // 樹枝線條
    const lines = [
      [180, 34, 120, 76], [180, 34, 240, 76],
      [120, 76, 80, 122], [120, 76, 155, 122],
      [240, 76, 210, 122], [240, 76, 275, 122],
      [155, 122, 130, 162], [155, 122, 180, 162]
    ];
    lines.forEach(([x1, y1, x2, y2]) => {
      svg.appendChild(el('line', { x1, y1, x2, y2, stroke: '#94A3B8', 'stroke-width': 2 }));
    });

    function drawNode(x, y, label, isPrime) {
      svg.appendChild(el('circle', {
        cx: x, cy: y, r: 16,
        fill: isPrime ? '#DCFCE7' : '#FFFFFF',
        stroke: isPrime ? '#2E7D5B' : '#1E2D3D',
        'stroke-width': 2
      }));
      svg.appendChild(el('text', {
        x, y: y + 5, 'text-anchor': 'middle',
        'font-size': 14, 'font-weight': '700',
        fill: isPrime ? '#166534' : '#1E2D3D'
      }, label));
    }

    drawNode(180, 34, '72', false);
    drawNode(120, 76, '8', false);
    drawNode(240, 76, '9', false);
    drawNode(80, 122, '2', true);
    drawNode(155, 122, '4', false);
    drawNode(210, 122, '3', true);
    drawNode(275, 122, '3', true);
    drawNode(130, 162, '2', true);
    drawNode(180, 162, '2', true);

    // 右側結論筆記框
    svg.appendChild(el('rect', { x: 340, y: 36, width: 270, height: 112, rx: 10, fill: '#FFFBEB', stroke: '#D97706', 'stroke-width': 1.5, 'stroke-dasharray': '5 3' }));
    svg.appendChild(el('text', { x: 475, y: 66, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': '700', fill: '#92400E' }, '綠圈全部都是質因數！'));
    svg.appendChild(el('text', { x: 475, y: 98, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': '700', fill: '#1E2D3D' }, '72 = 2 × 2 × 2 × 3 × 3'));
    svg.appendChild(el('text', { x: 475, y: 128, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': '700', fill: '#2E7D5B' }, '標準分解式：72 = 2³ × 3²'));
    return svg;
  }

  function buildFractionBar() {
    const svg = createSvg('0 0 640 165', '分數通分視覺條示意圖');
    const barX = 130;
    const barW = 360;
    const cellW = barW / 12;

    svg.appendChild(el('text', { x: 115, y: 45, 'text-anchor': 'end', 'font-size': 14, 'font-weight': '700', fill: '#C84B31' }, '-2/3 = -8/12'));
    for (let i = 0; i < 12; i++) {
      svg.appendChild(el('rect', {
        x: barX + i * cellW, y: 24, width: cellW, height: 28,
        fill: i < 8 ? '#FECACA' : '#FFFFFF', stroke: '#94A3B8', 'stroke-width': 1
      }));
    }

    svg.appendChild(el('text', { x: 115, y: 92, 'text-anchor': 'end', 'font-size': 14, 'font-weight': '700', fill: '#2B5F82' }, '+1/4 = +3/12'));
    for (let i = 0; i < 12; i++) {
      svg.appendChild(el('rect', {
        x: barX + i * cellW, y: 71, width: cellW, height: 28,
        fill: i < 3 ? '#BFDBFE' : '#FFFFFF', stroke: '#94A3B8', 'stroke-width': 1
      }));
    }

    svg.appendChild(el('text', { x: 115, y: 140, 'text-anchor': 'end', 'font-size': 14, 'font-weight': '700', fill: '#2E7D5B' }, '抵銷後 = -5/12'));
    for (let i = 0; i < 12; i++) {
      svg.appendChild(el('rect', {
        x: barX + i * cellW, y: 119, width: cellW, height: 28,
        fill: i < 5 ? '#FCA5A5' : '#FFFFFF', stroke: '#64748B', 'stroke-width': 1
      }));
    }

    svg.appendChild(el('text', { x: 510, y: 88, 'font-size': 13, 'font-weight': '700', fill: '#475569' }, '先通成 12 格'));
    svg.appendChild(el('text', { x: 510, y: 108, 'font-size': 12.5, fill: '#64748B' }, '正負抵銷 3 格'));
    return svg;
  }

  function buildBalanceScale() {
    const svg = createSvg('0 0 640 165', '一元一次方程式等量公理天平圖');

    // 支點三角形
    svg.appendChild(el('polygon', { points: '320,92 292,145 348,145', fill: '#E2E8F0', stroke: '#475569', 'stroke-width': 2 }));
    svg.appendChild(el('line', { x1: 250, y1: 145, x2: 390, y2: 145, stroke: '#1E2D3D', 'stroke-width': 3 }));

    // 橫梁
    svg.appendChild(el('line', { x1: 110, y1: 92, x2: 530, y2: 92, stroke: '#1E2D3D', 'stroke-width': 4 }));

    // 左盤
    svg.appendChild(el('rect', { x: 95, y: 42, width: 170, height: 42, rx: 8, fill: '#EFF6FF', stroke: '#2B5F82', 'stroke-width': 2 }));
    svg.appendChild(el('text', { x: 180, y: 69, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': '700', fill: '#1E3A8A' }, '3x - 7'));

    // 右盤
    svg.appendChild(el('rect', { x: 375, y: 42, width: 170, height: 42, rx: 8, fill: '#ECFDF5', stroke: '#2E7D5B', 'stroke-width': 2 }));
    svg.appendChild(el('text', { x: 460, y: 69, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': '700', fill: '#166534' }, 'x + 5'));

    // 等號徽章
    svg.appendChild(el('circle', { cx: 320, cy: 63, r: 18, fill: '#FEF08A', stroke: '#CA8A04', 'stroke-width': 1.8 }));
    svg.appendChild(el('text', { x: 320, y: 70, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': '700', fill: '#854D0E' }, '='));

    svg.appendChild(el('text', { x: 320, y: 26, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': '700', fill: '#475569' }, '天平兩邊同時加減乘除同一個數（除數不為 0），平衡不變！'));
    return svg;
  }

  function buildWeek1Summary() {
    const svg = createSvg('0 0 640 130', '第一冊六大單元檢核地圖');
    const labels = ['D1 數線', 'D2 四則指數', 'D3 科學記號', 'D4 因倍數', 'D5 分數', 'D6 方程式', 'D7 過關!'];
    svg.appendChild(el('line', { x1: 48, y1: 62, x2: 592, y2: 62, stroke: '#CBD5E1', 'stroke-width': 3 }));

    labels.forEach((lbl, idx) => {
      const x = 48 + idx * 90.6;
      const isLast = idx === labels.length - 1;
      svg.appendChild(el('circle', {
        cx: x, cy: 62, r: isLast ? 22 : 16,
        fill: isLast ? '#2E7D5B' : '#FFFBEB',
        stroke: isLast ? '#166534' : '#D97706',
        'stroke-width': 2.2
      }));
      svg.appendChild(el('text', {
        x, y: 67, 'text-anchor': 'middle',
        'font-size': isLast ? 13 : 12,
        'font-weight': '700',
        fill: isLast ? '#FFFFFF' : '#92400E'
      }, isLast ? 'PASS' : `D${idx + 1}`));
      svg.appendChild(el('text', {
        x, y: 105, 'text-anchor': 'middle',
        'font-size': 11.5, 'font-weight': '600', fill: '#334155'
      }, lbl.replace(/^D\d+\s*/, '')));
    });
    return svg;
  }

  const BUILDERS = {
    'number-line': buildNumberLine,
    'exponent-rule': buildExponentRule,
    'scientific-scale': buildScientificScale,
    'factor-tree': buildFactorTree,
    'fraction-bar': buildFractionBar,
    'balance-scale': buildBalanceScale,
    'week1-summary': buildWeek1Summary
  };

  window.MathDiagrams = {
    render(diagramId) {
      const fn = BUILDERS[diagramId];
      return fn ? fn() : null;
    }
  };
})();
