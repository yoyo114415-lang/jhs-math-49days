/**
 * 國中三年數學 49 天「精熟達標（會考 A 目標）」複習總表（2026/12/14 – 2027/01/31）
 * 對應台灣 108 課綱國中數學六冊核心精熟與會考 A 鑑別題型
 */
window.MATH_APP_DATA = window.MATH_APP_DATA || {};

window.MATH_APP_DATA.WEEKS = [
  {
    week: 1,
    book: '第一冊（國一上）',
    title: '數與量、一元一次方程式（精熟進階）',
    dateRange: '12/14 – 12/20',
    accent: '#2E7D5B',
    summary: '精熟絕對值推理、指數底數轉換、科學記號運算、標準分解式應用、分數拆項與一元一次素養列式。'
  },
  {
    week: 2,
    book: '第二冊（國一下）',
    title: '聯立方程式、坐標、比例與不等式（精熟進階）',
    dateRange: '12/21 – 12/27',
    accent: '#2B5F82',
    summary: '掌握聯立多條件應用、直線圍成面積與參數判別、正反比變動推算、不等式整數解與統計分析。'
  },
  {
    week: 3,
    book: '第三冊（國二上）',
    title: '多項式、根式、畢氏定理與一元二次（精熟進階）',
    dateRange: '12/28 – 01/03',
    accent: '#9A6324',
    summary: '熟練乘法公式變形、根式估算與比較、立體展開畢氏定理、進階因式分解與一元二次根的判別應用。'
  },
  {
    week: 4,
    book: '第四冊（國二下）',
    title: '數列級數、函數、三角形與四邊形（精熟進階）',
    dateRange: '01/04 – 01/10',
    accent: '#6B4E71',
    summary: '打通規律圖形數列、函數圖形交點、摺紙全等角度追蹤、邊角不等關係與特殊四邊形面積分割。'
  },
  {
    week: 5,
    book: '第五冊（國三上）',
    title: '相似形、圓形、幾何證明與三心（精熟進階）',
    dateRange: '01/11 – 01/17',
    accent: '#B5483A',
    summary: '精通連比面積切割、相似三角形與三角比測量、圓切線與圓周角綜合推理、三心複合幾何題。'
  },
  {
    week: 6,
    book: '第六冊（國三下）',
    title: '二次函數、統計機率與立體圖形（精熟進階）',
    dateRange: '01/18 – 01/24',
    accent: '#2D6A6A',
    summary: '精熟拋物線對稱與區間極值、盒狀圖反推分布、條件計數機率與立體圖形截面／最短路徑。'
  },
  {
    week: 7,
    book: '跨冊總複習',
    title: '會考 A 跨冊整合、高鑑別模擬與精熟認證',
    dateRange: '01/25 – 01/31',
    accent: '#1E2D3D',
    summary: '針對會考選擇第 18～25 題與非選素養思維進行跨冊整合訓練，透過兩回精熟模擬穩拿會考 A！'
  }
];

window.MATH_APP_DATA.PLAN = [
  // 第 1 週：第一冊（國一上）
  { day: 1, week: 1, date: '2026-12-14', weekday: '一', book: '第一冊', title: '正負數、數線對稱與絕對值推理', goal: '熟練數線對折對稱、絕對值非負性與多點位置推理', isReviewDay: false },
  { day: 2, week: 1, date: '2026-12-15', weekday: '二', book: '第一冊', title: '整數巧算與指數律底數轉換', goal: '活用分配律逆用、底數轉換求指數與不同底數乘方比大小', isReviewDay: false },
  { day: 3, week: 1, date: '2026-12-16', weekday: '三', book: '第一冊', title: '科學記號運算與跨單位素養', goal: '精熟不同次方加減、位數與零個數判斷及奈米／億元單位換算', isReviewDay: false },
  { day: 4, week: 1, date: '2026-12-17', weekday: '四', book: '第一冊', title: '質因數分解、公因倍數與同餘應用', goal: '掌握標準分解式因倍數判別、同不足倍數題與 (a,b)[a,b]=ab 反推', isReviewDay: false },
  { day: 5, week: 1, date: '2026-12-18', weekday: '五', book: '第一冊', title: '分數精熟運算、比較與剩餘量素養', goal: '熟練負分數比大小、分配律與裂項相消技巧及分次剩餘量應用', isReviewDay: false },
  { day: 6, week: 1, date: '2026-12-19', weekday: '六', book: '第一冊', title: '一元一次方程式與會考素養列式', goal: '無誤解去分母括號題、同解參數反推、盈虧／折扣／往返速率題', isReviewDay: false },
  { day: 7, week: 1, date: '2026-12-20', weekday: '日', book: '第一冊', title: '第一冊精熟週檢核與錯題清空日', goal: '完成第一冊會考 A 級 10 題綜合測驗（答對 8 題以上精熟達標）', isReviewDay: true },

  // 第 2 週：第二冊（國一下）
  { day: 8, week: 2, date: '2026-12-21', weekday: '一', book: '第二冊', title: '二元一次聯立方程式（參數與特殊解）', goal: '熟練同解參數反推、對稱係數聯立與看錯係數還原題', isReviewDay: false },
  { day: 9, week: 2, date: '2026-12-22', weekday: '二', book: '第二冊', title: '二元一次聯立方程式（複合素養應用）', goal: '掌握溶液濃度、往返順逆流、收費分級與二位數互換問題', isReviewDay: false },
  { day: 10, week: 2, date: '2026-12-23', weekday: '三', book: '第二冊', title: '直角坐標、直線方程式與面積計算', goal: '求兩直線與坐標軸圍成三角形面積，並由象限判別係數正負', isReviewDay: false },
  { day: 11, week: 2, date: '2026-12-24', weekday: '四', book: '第二冊', title: '比例式、變數代換與正反比推理', goal: '熟練設參數 k 代換求值，以及正反比變動倍數推理', isReviewDay: false },
  { day: 12, week: 2, date: '2026-12-25', weekday: '五', book: '第二冊', title: '一元一次不等式與整數解反推', goal: '能由最大／最小整數解反推未知參數，並解費率比較素養題', isReviewDay: false },
  { day: 13, week: 2, date: '2026-12-26', weekday: '六', book: '第二冊', title: '統計資料反推、線對稱摺紙與三視圖', goal: '由中位數與平均數反推缺漏值，並由三視圖推算方塊最多／最少數', isReviewDay: false },
  { day: 14, week: 2, date: '2026-12-27', weekday: '日', book: '第二冊', title: '第二冊精熟週檢核與錯題清空日', goal: '完成第二冊會考 A 級 10 題綜合測驗（答對 8 題以上精熟達標）', isReviewDay: true },

  // 第 3 週：第三冊（國二上）
  { day: 15, week: 3, date: '2026-12-28', weekday: '一', book: '第三冊', title: '乘法公式變形與代數求值', goal: '活用 a²+b²=(a+b)²-2ab 等變形與連續平方差簡化計算', isReviewDay: false },
  { day: 16, week: 3, date: '2026-12-29', weekday: '二', book: '第三冊', title: '多項式除法原理與幾何面積結合', goal: '運用被除式＝除式×商式＋餘式反推未知多項式與圖形邊長', isReviewDay: false },
  { day: 17, week: 3, date: '2026-12-30', weekday: '三', book: '第三冊', title: '平方根估算、比較與有理化進階', goal: '精熟根式比大小、整數與小數部分拆解及分母共軛有理化', isReviewDay: false },
  { day: 18, week: 3, date: '2026-12-31', weekday: '四', book: '第三冊', title: '畢氏定理、摺疊幾何與最短路徑', goal: '解決直角三角形斜邊高、矩形摺疊與坐標幾何距離應用', isReviewDay: false },
  { day: 19, week: 3, date: '2027-01-01', weekday: '五', book: '第三冊', title: '因式分解分組與結構換元（元旦精選）', goal: '掌握分組提公因式、乘法公式與整體換元十字交乘', isReviewDay: false },
  { day: 20, week: 3, date: '2027-01-02', weekday: '六', book: '第三冊', title: '一元二次方程式判別式與應用檢驗', goal: '運用判別式求參數範圍、篩選合理應用解與判讀累積圖表', isReviewDay: false },
  { day: 21, week: 3, date: '2027-01-03', weekday: '日', book: '第三冊', title: '第三冊精熟週檢核與錯題清空日', goal: '完成第三冊會考 A 級 10 題綜合測驗（答對 8 題以上精熟達標）', isReviewDay: true },

  // 第 4 週：第四冊（國二下）
  { day: 22, week: 4, date: '2027-01-04', weekday: '一', book: '第四冊', title: '等差數列級數極值與圖形規律', goal: '處理等差級數最大／最小和、第幾項轉負與週期規律題', isReviewDay: false },
  { day: 23, week: 4, date: '2027-01-05', weekday: '二', book: '第四冊', title: '等比數列與線型函數圖形推理', goal: '結合指數處理等比問題，並由線型函數圖形反推交點與比例', isReviewDay: false },
  { day: 24, week: 4, date: '2027-01-06', weekday: '三', book: '第四冊', title: '多邊形角度追蹤與尺規作圖原理', goal: '精熟外角定理、星形／摺紙求角與尺規作圖等距性質應用', isReviewDay: false },
  { day: 25, week: 4, date: '2027-01-07', weekday: '四', book: '第四冊', title: '三角形全等構造與中垂／角平分應用', goal: '能在複合圖形中主動辨識全等三角形（如旋轉共頂點全等）', isReviewDay: false },
  { day: 26, week: 4, date: '2027-01-08', weekday: '五', book: '第四冊', title: '三角形邊角不等關係與平行線輔助線', goal: '善用過轉折點作平行線求角度，以及三角形三邊不等關係與大邊對大角推理', isReviewDay: false },
  { day: 27, week: 4, date: '2027-01-09', weekday: '六', book: '第四冊', title: '平行四邊形與特殊四邊形面積分割', goal: '精通對角線性質、梯形輔助線平移腰與同底等高面積轉換', isReviewDay: false },
  { day: 28, week: 4, date: '2027-01-10', weekday: '日', book: '第四冊', title: '第四冊精熟週檢核與錯題清空日', goal: '完成第四冊會考 A 級 10 題綜合測驗（答對 8 題以上精熟達標）', isReviewDay: true },

  // 第 5 週：第五冊（國三上）
  { day: 29, week: 5, date: '2027-01-11', weekday: '一', book: '第五冊', title: '連比應用與平行線截比例線段進階', goal: '活用連比化簡、梯形腰比例分割與共高三角形面積比', isReviewDay: false },
  { day: 30, week: 5, date: '2027-01-12', weekday: '二', book: '第五冊', title: '相似三角形複合模型與三角比測量', goal: '精熟 A 字型、8 字型、母子相似與直角三角形三角比實測題', isReviewDay: false },
  { day: 31, week: 5, date: '2027-01-13', weekday: '三', book: '第五冊', title: '圓弦心距、切線長與不規則扇形面積', goal: '結合畢氏定理求弦長半徑、切線長等式與弓形／重疊面積', isReviewDay: false },
  { day: 32, week: 5, date: '2027-01-14', weekday: '四', book: '第五冊', title: '圓心角、圓周角與圓內接四邊形綜合', goal: '靈活串聯弧度、半圓直角、對角互補與平行弦夾等弧推理', isReviewDay: false },
  { day: 33, week: 5, date: '2027-01-15', weekday: '五', book: '第五冊', title: '幾何與代數精熟推理證明', goal: '能獨立拆解會考非選等級的幾何相似／全等與數論推論', isReviewDay: false },
  { day: 34, week: 5, date: '2027-01-16', weekday: '六', book: '第五冊', title: '三角形外心、內心與重心複合應用', goal: '精熟直角三角形外心在斜邊中點、內心面積比與重心 2:1 結合相似', isReviewDay: false },
  { day: 35, week: 5, date: '2027-01-17', weekday: '日', book: '第五冊', title: '第五冊精熟週檢核與錯題清空日', goal: '完成第五冊會考 A 級 10 題綜合測驗（答對 8 題以上精熟達標）', isReviewDay: true },

  // 第 6 週：第六冊（國三下）
  { day: 36, week: 6, date: '2027-01-18', weekday: '一', book: '第六冊', title: '二次函數對稱性與交點幾何推理', goal: '活用對稱軸找對稱點坐標，並由與 x 軸交點推算距離與面積', isReviewDay: false },
  { day: 37, week: 6, date: '2027-01-19', weekday: '二', book: '第六冊', title: '二次函數平移與係數符號判別', goal: '由圖形象限與頂點位置反推二次函數平移量與係數關係', isReviewDay: false },
  { day: 38, week: 6, date: '2027-01-20', weekday: '三', book: '第六冊', title: '二次函數定區間極值與素養最佳化', goal: '以頂點式與對稱軸求極值（符合 108 課綱，不考一般式配方），精熟營收與圍籬最佳化', isReviewDay: false },
  { day: 39, week: 6, date: '2027-01-21', weekday: '四', book: '第六冊', title: '四分位數、盒狀圖與多組資料判讀', goal: '精準區分人數比例與數值大小，破解會考高頻盒狀圖陷阱題', isReviewDay: false },
  { day: 40, week: 6, date: '2027-01-22', weekday: '五', book: '第六冊', title: '機率與幾何／數論跨單元結合', goal: '結合不放回抽樣、點數乘積／因倍數條件計算精確機率', isReviewDay: false },
  { day: 41, week: 6, date: '2027-01-23', weekday: '六', book: '第六冊', title: '立體圖形展開、切割與表面最短路徑', goal: '計算圓錐展開扇形圓心角、複合柱體體積與柱面最短路徑', isReviewDay: false },
  { day: 42, week: 6, date: '2027-01-24', weekday: '日', book: '第六冊', title: '第六冊精熟週檢核與錯題清空日', goal: '完成第六冊會考 A 級 10 題綜合測驗（答對 8 題以上精熟達標）', isReviewDay: true },

  // 第 7 週：跨冊總複習
  { day: 43, week: 7, date: '2027-01-25', weekday: '一', book: '跨冊統整', title: '會考 A 跨冊專題（一）：數論、代數與函數', goal: '串聯指數、科學記號、方程式、線型與二次函數高鑑別題型', isReviewDay: false },
  { day: 44, week: 7, date: '2027-01-26', weekday: '二', book: '跨冊統整', title: '會考 A 跨冊專題（二）：幾何大整合', goal: '融合四邊形、相似形、圓形與三心，訓練輔助線直覺與面積比', isReviewDay: false },
  { day: 45, week: 7, date: '2027-01-27', weekday: '三', book: '跨冊統整', title: '會考 A 跨冊專題（三）：長文素養與非選思維', goal: '精練多條件生活素養閱讀題，建立拆解題意與檢驗合理性習慣', isReviewDay: false },
  { day: 46, week: 7, date: '2027-01-28', weekday: '四', book: '精熟模擬', title: '會考 A 級全冊模擬測驗（第一回）', goal: '限時 60 分鐘完成 25 題精熟模擬（目標答對 21 題以上，對標會考 A）', isReviewDay: true },
  { day: 47, week: 7, date: '2027-01-29', weekday: '五', book: '弱點回防', title: '模擬考錯題剖析與失分單元強化', goal: '針對第一回所有失分與卡關題型，回頭重練同架構變形題', isReviewDay: false },
  { day: 48, week: 7, date: '2027-01-30', weekday: '六', book: '精熟模擬', title: '會考 A 級全冊模擬測驗（第二回）', goal: '限時 60 分鐘完成 25 題精熟模擬（目標穩拿 22 題以上，衝刺 A+）', isReviewDay: true },
  { day: 49, week: 7, date: '2027-01-31', weekday: '日', book: '精熟認證', title: '總結與 49 天會考 A 精熟認證日', goal: '彙整個人高頻陷阱筆記，檢視 49 天精熟過關地圖，穩拿會考 A', isReviewDay: true }
];
