/**
 * 國中數學六冊核心公式與性質速查表（台灣 108 課綱嚴謹審校版）
 */
window.MATH_APP_DATA = window.MATH_APP_DATA || {};

window.MATH_APP_DATA.FORMULAS = [
  {
    book: 1,
    bookLabel: '第一冊（國一上）',
    items: [
      {
        title: '數線兩點距離與絕對值',
        formula: '$$\\overline{AB} = |a - b| = |b - a|$$',
        note: '絕對值代表該點到原點的距離，必大於或等於 0；負數的絕對值越大，其值反而越小。'
      },
      {
        title: '指數律（$a \\neq 0,\\ b \\neq 0$）',
        formula: '$$a^m \\times a^n = a^{m+n}, \\quad a^m \\div a^n = a^{m-n}, \\quad (a^m)^n = a^{m \\times n} \\\\ (a \\times b)^n = a^n \\times b^n, \\quad a^0 = 1, \\quad a^{-n} = \\frac{1}{a^n}\\ (a \\neq 0)$$',
        note: '注意區分 $(-2)^4 = 16$ 與 $-2^4 = -16$，有沒有括號差很大！負整數指數代表取倒數。'
      },
      {
        title: '科學記號表示法',
        formula: '$$a \\times 10^n \\quad (1 \\le a < 10,\\ n \\text{ 為整數})$$',
        note: '比大小先看次方 $n$，次方越大數越大；次方相同才比前面係數 $a$。'
      },
      {
        title: '最大公因數與最小公倍數',
        formula: '$$(a, b) \\times [a, b] = a \\times b \\quad (a, b \\text{ 為正整數})$$',
        note: '僅適用「兩正整數」（三個數不成立）！標準分解式法：最大公因數取「共同質因數的較小次方」；最小公倍數取「所有質因數的較大次方」。'
      }
    ]
  },
  {
    book: 2,
    bookLabel: '第二冊（國一下）',
    items: [
      {
        title: '直角坐標四象限符號',
        formula: '$$\\text{一}(+,+) \\quad \\text{二}(-,+) \\quad \\text{三}(-,-) \\quad \\text{四}(+,-)$$',
        note: '$x$ 軸上的點 $y=0$；$y$ 軸上的點 $x=0$；坐標軸上的點不屬於任何象限。'
      },
      {
        title: '比例式與正反比',
        formula: '$$a : b = c : d \\iff ad = bc \\ (b, d \\neq 0) \\\\ \\text{正比：} y = kx \\ (k \\neq 0), \\quad \\text{反比：} xy = k \\ (k \\neq 0)$$',
        note: '正比圖形是通過原點的直線（不含水平與鉛直線）；反比是兩變數乘積為固定非零常數。'
      },
      {
        title: '一元一次不等式變號規則',
        formula: '$$\\text{若 } a > b \\text{ 且 } c < 0 \\implies ac < bc,\\quad \\frac{a}{c} < \\frac{b}{c}$$',
        note: '兩邊同乘或同除「負數」時，不等號方向必須立刻反轉！'
      },
      {
        title: '集中趨勢統計量',
        formula: '$$\\text{平均數} = \\frac{\\text{總和}}{\\text{個數}}$$',
        note: '中位數必須先「由小到大排列」再取中間項；眾數是出現次數最多的數值。'
      }
    ]
  },
  {
    book: 3,
    bookLabel: '第三冊（國二上）',
    items: [
      {
        title: '三大乘法公式',
        formula: '$$(a+b)^2 = a^2 + 2ab + b^2 \\\\ (a-b)^2 = a^2 - 2ab + b^2 \\\\ (a+b)(a-b) = a^2 - b^2$$',
        note: '反向使用就是因式分解的乘法公式法。'
      },
      {
        title: '畢氏定理與兩點距離公式',
        formula: '$$a^2 + b^2 = c^2\\ (a, b \\text{ 為兩股，} c \\text{ 為斜邊}) \\\\ \\overline{AB} = \\sqrt{(x_1 - x_2)^2 + (y_1 - y_2)^2}$$',
        note: '常見整數畢氏數邊長比：3-4-5、5-12-13、7-24-25、8-15-17。'
      },
      {
        title: '特殊直角三角形邊長比',
        formula: '$$45^\\circ\\text{–}45^\\circ\\text{–}90^\\circ \\implies 1 : 1 : \\sqrt{2} \\\\ 30^\\circ\\text{–}60^\\circ\\text{–}90^\\circ \\implies 1 : \\sqrt{3} : 2$$',
        note: '記住「大角對大邊」：$30^\\circ$ 對 $1$、$60^\\circ$ 對 $\\sqrt{3}$、$90^\\circ$ 斜邊對 $2$。'
      },
      {
        title: '一元二次方程式公式解與判別式',
        formula: '$$ax^2 + bx + c = 0\\ (a \\neq 0) \\implies x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}, \\quad D = b^2 - 4ac$$',
        note: '$D > 0$ 兩相異實根；$D = 0$ 重根（兩相等實根）；$D < 0$ 無實數解。'
      }
    ]
  },
  {
    book: 4,
    bookLabel: '第四冊（國二下）',
    items: [
      {
        title: '等差數列與等差級數',
        formula: '$$a_n = a_1 + (n-1)d, \\quad S_n = \\frac{n(a_1 + a_n)}{2} = \\frac{n[2a_1 + (n-1)d]}{2}$$',
        note: '等差中項：若 $a, b, c$ 成等差，則 $b = \\frac{a+c}{2}$。'
      },
      {
        title: '等比數列一般項',
        formula: '$$a_n = a_1 \\cdot r^{n-1} \\quad (a_1 \\neq 0,\\ r \\neq 0)$$',
        note: '等比中項：若 $a, b, c$ 成等比，則 $b^2 = ac$（注意 $b = \\pm\\sqrt{ac}$ 有正負兩解）。'
      },
      {
        title: '多邊形內角和與外角和',
        formula: '$$\\text{內角和} = (n-2) \\times 180^\\circ, \\quad \\text{外角和} = 360^\\circ$$',
        note: '任意凸多邊形（$n \\ge 3$）的外角和恆為 360°。'
      },
      {
        title: '三角形全等判別性質',
        formula: '$$\\text{SSS、SAS、ASA、AAS、RHS}$$',
        note: '注意：SSA 與 AAA 不能保證三角形全等！'
      }
    ]
  },
  {
    book: 5,
    bookLabel: '第五冊（國三上）',
    items: [
      {
        title: '相似三角形與面積比',
        formula: '$$\\text{相似判別：AA、SAS、SSS} \\quad \\frac{\\text{面積}_1}{\\text{面積}_2} = \\left(\\frac{\\text{邊長}_1}{\\text{邊長}_2}\\right)^2$$',
        note: '對應高、對應中線、周長比等於邊長比；面積比等於邊長平方比。'
      },
      {
        title: '簡易三角比（直角三角形）',
        formula: '$$\\sin A = \\frac{\\text{對邊}}{\\text{斜邊}}, \\quad \\cos A = \\frac{\\text{鄰邊}}{\\text{斜邊}}, \\quad \\tan A = \\frac{\\text{對邊}}{\\text{鄰邊}}$$',
        note: '先認清斜邊（直角對邊），再對照基準銳角 $A$ 找對邊與鄰邊。'
      },
      {
        title: '圓心角、圓周角與圓內接四邊形',
        formula: '$$\\text{圓心角} = \\text{所對弧度}, \\quad \\text{圓周角} = \\frac{1}{2}\\text{所對弧度} \\\\ \\text{圓內接四邊形對角和} = 180^\\circ$$',
        note: '半圓所對的圓周角必為 90°；圓外一點到圓的兩條切線段等長。'
      },
      {
        title: '三角形三心核心性質',
        formula: '$$\\text{內心：}\\triangle ABC = \\frac{1}{2}rs \\\\ \\text{重心：頂點到重心} : \\text{重心到對邊中點} = 2 : 1$$',
        note: '內心公式中 $r$ 為內切圓半徑、$s$ 為三角形周長。外心是中垂線交點（到三頂點等距）；內心是角平分線交點（到三邊等距）；重心是中線交點（將三角形分成 6 等面積）。'
      }
    ]
  },
  {
    book: 6,
    bookLabel: '第六冊（國三下）',
    items: [
      {
        title: '二次函數頂點式',
        formula: '$$y = a(x - h)^2 + k \\quad (a \\neq 0)$$',
        note: '頂點 $(h, k)$、對稱軸 $x = h$；$a > 0$ 開口向上有最小值 $k$，$a < 0$ 開口向下有最大值 $k$。'
      },
      {
        title: '四分位數與四分位距',
        formula: '$$\\text{全距} = \\text{最大值} - \\text{最小值}, \\quad \\text{四分位距 } IQR = Q_3 - Q_1$$',
        note: '盒狀圖中間箱子涵蓋中間約 50% 的資料分布區間（若有重複數值，比例可能超過 50%），箱子越寬代表中間資料越分散。'
      },
      {
        title: '古典機率',
        formula: '$$P(A) = \\frac{\\text{事件 } A \\text{ 發生的結果數}}{\\text{所有等可能結果的總數}}$$',
        note: '機率必介於 $0 \\le P(A) \\le 1$ 之間；不可能事件為 0，必然事件為 1。'
      },
      {
        title: '直柱體體積與表面積',
        formula: '$$\\text{直柱體體積} = \\text{底面積} \\times \\text{高} \\\\ \\text{直柱體表面積} = 2 \\times \\text{底面積} + \\text{底面周長} \\times \\text{高}$$',
        note: '直圓柱側面展開圖為長方形，長為底圓周長 $2\\pi r$，寬為柱高 $h$。'
      },
      {
        title: '圓錐展開圖扇形圓心角',
        formula: '$$\\theta = 360^\\circ \\times \\frac{r}{R}$$',
        note: '其中 $r$ 為圓錐底面圓半徑，$R$ 為圓錐斜高（即側面展開扇形的半徑）；側面面積 $= \\pi r R$。'
      }
    ]
  }
];
