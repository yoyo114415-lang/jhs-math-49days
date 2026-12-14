/**
 * 數海筆記｜國中數學 49 天會考 A 精熟複習手帳主程式
 * 全程採用安全 DOM 操作（零 innerHTML），支援：
 * - 彈性 49 天開跑日期動態排程與智慧「今日任務」導向
 * - 階梯隨機抽題（8 抽 5）與選項洗牌防背答案機制
 * - Day 7 會考非選擇題實戰（作答存檔、雙段提示、詳解與 0~3 分自評）
 * - 錯題筆記本「真訂正閉環」（點選→送出→答對才解鎖消題）
 * - 週檢核倒數計時器與隨手公式速查側邊抽屜
 */
(function () {
  const DATA = window.MATH_APP_DATA;
  const Storage = window.MathStorage;
  const Render = window.MathRender;
  const Diagrams = window.MathDiagrams;

  const OPTION_LETTERS = ['A', 'B', 'C', 'D'];
  const WEEKDAY_NAMES = ['日', '一', '二', '三', '四', '五', '六'];

  // 建立題目快速索引（供隨機抽題與錯題筆記本對應原始 question.id）
  const QUESTION_INDEX = {};
  Object.values(DATA.LESSONS).forEach((lesson) => {
    lesson.questions.forEach((q) => {
      QUESTION_INDEX[q.id] = { day: lesson.day, question: q };
    });
  });

  function clearNode(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function makeEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function shuffleArray(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function getLevelClass(label) {
    if (!label) return 'level-core';
    if (label.includes('基礎')) return 'level-basic';
    if (label.includes('A') || label.includes('突破')) return 'level-a';
    if (label.includes('素養') || label.includes('精熟')) return 'level-lit';
    return 'level-core';
  }

  /* ========================================================================
     彈性 49 天日期動態計算與智慧「今日任務」
     ======================================================================== */
  function parseLocalIso(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function formatDateParts(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return {
      iso: `${y}-${m}-${d}`,
      shortDate: `${m}/${d}`,
      fullSlash: `${y}/${m}/${d}`,
      weekday: WEEKDAY_NAMES[dateObj.getDay()]
    };
  }

  function getScheduleForDay(day) {
    const startIso = appState.storage.startDate || Storage.getTodayIso();
    const base = parseLocalIso(startIso);
    const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + (day - 1));
    return formatDateParts(dt);
  }

  function getWeekDateRange(week) {
    const startDay = (week - 1) * 7 + 1;
    const endDay = Math.min(49, week * 7);
    const s = getScheduleForDay(startDay);
    const e = getScheduleForDay(endDay);
    return `${s.shortDate} – ${e.shortDate}`;
  }

  function getDateBasedPlanDay() {
    const start = parseLocalIso(appState.storage.startDate || Storage.getTodayIso());
    const today = parseLocalIso(Storage.getTodayIso());
    const diffDays = Math.floor((today.getTime() - start.getTime()) / 86400000) + 1;
    if (diffDays < 1) return 1;
    if (diffDays > 49) return 49;
    return diffDays;
  }

  function findSmartTodayDay() {
    // 優先導向第 1 週已開放單元中，第一個尚未「精熟過關」的 Day
    for (let d = 1; d <= 7; d++) {
      if (!DATA.LESSONS[d]) continue;
      const rec = appState.storage.progress[String(d)];
      if (!rec || !rec.passed) {
        return d;
      }
    }
    // 若第 1 週全數過關，依彈性開跑日期計算今日對應 Day
    return getDateBasedPlanDay();
  }

  function getPlanByDay(day) {
    return DATA.PLAN.find((p) => p.day === day) || DATA.PLAN[0];
  }

  /* ========================================================================
     應用程式狀態與計時器管理
     ======================================================================== */
  const initialStorage = Storage.loadState();

  const appState = {
    view: 'dashboard', // 'dashboard' | 'lesson' | 'mistakes' | 'formulas'
    selectedWeek: 1,
    selectedDay: 1,
    mistakeFilter: 'active', // 'active' | 'all'
    formulaBookFilter: 0,
    formulaKeyword: '',
    drawerBook: 1,
    // day -> { items: [{ qId, optionOrder, chosenSlot }], submitted: boolean }
    quizDraft: {},
    // qId -> { optionOrder: number[], selectedSlot: number, checked: boolean, warn: string }
    mistakeDraft: {},
    // ncId -> { revealedHints: number, showSolution: boolean }
    ncUi: {},
    storage: initialStorage
  };

  appState.selectedDay = findSmartTodayDay();
  appState.selectedWeek = getPlanByDay(appState.selectedDay).week;

  // 週檢核倒數計時器狀態（獨立於 DOM 重繪之外，避免每跳一秒干擾學生輸入）
  const timerState = {
    day: null,
    totalSeconds: 1500,
    remainingSeconds: 1500,
    running: false,
    intervalId: null
  };

  function stopTimerInterval() {
    if (timerState.intervalId !== null) {
      window.clearInterval(timerState.intervalId);
      timerState.intervalId = null;
    }
    timerState.running = false;
  }

  function formatMmSs(totalSec) {
    const safe = Math.max(0, totalSec);
    const m = String(Math.floor(safe / 60)).padStart(2, '0');
    const s = String(safe % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function syncTimerDom() {
    const bar = document.getElementById('lesson-timer-bar');
    const disp = document.getElementById('lesson-timer-display');
    const status = document.getElementById('lesson-timer-status');
    const toggleBtn = document.getElementById('lesson-timer-toggle');
    if (!bar || !disp || !status || !toggleBtn) return;

    disp.textContent = formatMmSs(timerState.remainingSeconds);
    const isDone = timerState.remainingSeconds === 0;
    bar.classList.toggle('is-running', timerState.running);
    bar.classList.toggle('is-done', isDone);

    if (isDone) {
      toggleBtn.textContent = '已結束';
      toggleBtn.disabled = true;
      status.textContent = `⏰ ${Math.round(timerState.totalSeconds / 60)} 分鐘模擬時間到！可繼續安心作答，完成後再交卷批改。`;
    } else {
      toggleBtn.disabled = false;
      toggleBtn.textContent = timerState.running ? '⏸ 暫停計時' : '▶ 開始計時';
      status.textContent = timerState.running
        ? '計時中…建議先穩拿前 6 題，再專注攻克後段精熟題！'
        : `模擬週檢核倒數計時（預設 ${Math.round(timerState.totalSeconds / 60)} 分鐘，時間到不強制交卷）`;
    }
  }

  function ensureTimerForDay(day, minutes) {
    const totalSec = (minutes || 25) * 60;
    if (timerState.day !== day) {
      stopTimerInterval();
      timerState.day = day;
      timerState.totalSeconds = totalSec;
      timerState.remainingSeconds = totalSec;
    }
  }

  function toggleTimer() {
    if (timerState.remainingSeconds <= 0) return;
    if (timerState.running) {
      stopTimerInterval();
      syncTimerDom();
      return;
    }
    timerState.running = true;
    syncTimerDom();
    timerState.intervalId = window.setInterval(() => {
      if (timerState.remainingSeconds > 0) {
        timerState.remainingSeconds -= 1;
      }
      if (timerState.remainingSeconds <= 0) {
        stopTimerInterval();
      }
      syncTimerDom();
    }, 1000);
  }

  function resetTimer() {
    stopTimerInterval();
    timerState.remainingSeconds = timerState.totalSeconds;
    syncTimerDom();
  }

  /* ========================================================================
     防背答案機制：階梯隨機抽題 ＋ 選項洗牌
     ======================================================================== */
  function pickQuestionsByLadder(lesson, plan) {
    const pool = lesson.questions;
    if (plan.isReviewDay || pool.length <= 5) {
      return pool.slice();
    }

    const tierBasic = pool.filter((q) => q.level && q.level.includes('基礎'));
    const tierMid = pool.filter((q) => q.level && q.level.includes('進階'));
    const tierAdv = pool.filter((q) => q.level && (q.level.includes('精熟') || q.level.includes('A')));

    const basicRank = (q) => (q.level.includes('暖身') ? 0 : 1);
    const advRank = (q) => (q.level.includes('素養') ? 0 : 1);

    const chosenBasic = shuffleArray(tierBasic).slice(0, 2).sort((a, b) => basicRank(a) - basicRank(b));
    const chosenMid = shuffleArray(tierMid).slice(0, 1);
    const chosenAdv = shuffleArray(tierAdv).slice(0, 2).sort((a, b) => advRank(a) - advRank(b));

    const picked = [...chosenBasic, ...chosenMid, ...chosenAdv];
    const pickedIds = new Set(picked.map((q) => q.id));

    // 保底補足 5 題（防範未來擴充題庫層級分布不同）
    if (picked.length < 5) {
      const rest = shuffleArray(pool.filter((q) => !pickedIds.has(q.id)));
      while (picked.length < 5 && rest.length > 0) {
        picked.push(rest.shift());
      }
    }

    return picked.slice(0, 5);
  }

  function createRandomizedQuizSession(day, lesson) {
    const plan = getPlanByDay(day);
    const chosenQuestions = pickQuestionsByLadder(lesson, plan);
    return {
      items: chosenQuestions.map((q) => ({
        qId: q.id,
        optionOrder: shuffleArray([0, 1, 2, 3]),
        chosenSlot: -1
      })),
      submitted: false
    };
  }

  function getOrInitQuizDraft(day, lesson) {
    if (!appState.quizDraft[day]) {
      const saved = appState.storage.progress[String(day)];
      const canRestore =
        saved &&
        Array.isArray(saved.lastAttemptItems) &&
        saved.lastAttemptItems.length > 0 &&
        saved.lastAttemptItems.every((it) => Boolean(QUESTION_INDEX[it.qId]));

      if (canRestore) {
        appState.quizDraft[day] = {
          items: saved.lastAttemptItems.map((it) => ({
            qId: it.qId,
            optionOrder: it.optionOrder.slice(),
            chosenSlot: it.chosenSlot
          })),
          submitted: true
        };
      } else {
        appState.quizDraft[day] = createRandomizedQuizSession(day, lesson);
      }
    }
    return appState.quizDraft[day];
  }

  /* ========================================================================
     頂部導覽與徽章更新
     ======================================================================== */
  function getActiveMistakesCount() {
    return Object.entries(appState.storage.mistakes).filter(
      ([qId, m]) => !m.resolved && QUESTION_INDEX[qId]
    ).length;
  }

  function updateHeaderBadges() {
    const mistakeBadge = document.getElementById('mistake-count-badge');
    const activeCount = getActiveMistakesCount();
    mistakeBadge.textContent = String(activeCount);
    mistakeBadge.classList.toggle('zero', activeCount === 0);

    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === appState.view);
    });

    const d1 = getScheduleForDay(1);
    const d49 = getScheduleForDay(49);
    const headerRange = document.getElementById('header-date-range');
    if (headerRange) {
      headerRange.textContent = `108 課綱會考 A 精熟目標 ・ ${d1.fullSlash} – ${d49.fullSlash}`;
    }

    const smartDay = findSmartTodayDay();
    const todayBtn = document.getElementById('jump-today-btn');
    todayBtn.textContent = `今日任務：Day ${smartDay}`;
  }

  function navigateTo(view, options) {
    // 離開目前複習頁或切換不同天時暫停計時器，避免背景資源外洩
    const nextDay = options && typeof options.day === 'number' ? options.day : appState.selectedDay;
    if (view !== 'lesson' || nextDay !== appState.selectedDay) {
      stopTimerInterval();
    }

    appState.view = view;
    if (options && typeof options.day === 'number') {
      appState.selectedDay = options.day;
      appState.selectedWeek = getPlanByDay(options.day).week;
    }
    if (options && typeof options.week === 'number') {
      appState.selectedWeek = options.week;
    }
    renderApp();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ========================================================================
     檢視 1：學習地圖（49 天總覽）
     ======================================================================== */
  function renderDashboard(sheet) {
    const progressEntries = Object.values(appState.storage.progress);
    const passedTotal = progressEntries.filter((p) => p.passed).length;
    const week1Passed = [1, 2, 3, 4, 5, 6, 7].filter(
      (d) => appState.storage.progress[String(d)] && appState.storage.progress[String(d)].passed
    ).length;
    const activeMistakes = getActiveMistakesCount();
    const studyDaysCount = appState.storage.studyDates.length;
    const smartDay = findSmartTodayDay();
    const todayIso = Storage.getTodayIso();
    const d1 = getScheduleForDay(1);
    const d49 = getScheduleForDay(49);

    // 頂部導言與彈性開跑日期設定
    const hero = makeEl('div', 'hero-banner');
    const heroLeft = makeEl('div');
    heroLeft.appendChild(
      makeEl('div', 'hero-eyebrow', `${d1.fullSlash} – ${d49.fullSlash} ｜ 共 49 天（7 週）`)
    );
    const h1 = makeEl('h2', 'hero-title');
    h1.appendChild(document.createTextNode('國中三年數學'));
    h1.appendChild(makeEl('span', 'highlight-underline', '會考 A 精熟複習地圖'));
    heroLeft.appendChild(h1);
    heroLeft.appendChild(
      makeEl(
        'p',
        'hero-desc',
        '採「由簡入深、基礎到精熟」階梯設計：每單元觀念從基礎打底一路講到會考 A 破題，小測採階梯隨機抽題與選項洗牌防背答案，進度與錯題本自動保存在本機瀏覽器中。'
      )
    );

    // 學習地圖頂部快捷「設定 49 天開跑日期」
    const dateBar = makeEl('div', 'inline-date-bar');
    dateBar.appendChild(makeEl('span', null, '📅 開跑日（Day 1）：'));
    const dateInput = makeEl('input', 'date-input');
    dateInput.type = 'date';
    dateInput.value = appState.storage.startDate;
    dateInput.setAttribute('aria-label', '設定 49 天開跑日期');
    dateInput.addEventListener('change', () => {
      if (Storage.isValidIsoDate(dateInput.value)) {
        appState.storage = Storage.setStartDate(dateInput.value);
        renderApp();
      }
    });
    dateBar.appendChild(dateInput);
    dateBar.appendChild(makeEl('span', null, '（自動重算 49 天日程）'));
    heroLeft.appendChild(dateBar);

    const heroActions = makeEl('div', 'header-actions');
    const startBtn = makeEl('button', 'btn btn-sage', `前往 Day ${smartDay} 複習 →`);
    startBtn.type = 'button';
    startBtn.addEventListener('click', () => navigateTo('lesson', { day: smartDay }));
    heroActions.appendChild(startBtn);

    hero.appendChild(heroLeft);
    hero.appendChild(heroActions);
    sheet.appendChild(hero);

    // 4 格統計卡
    const statsGrid = makeEl('div', 'stats-grid');

    const stat1 = makeEl('div', 'stat-card');
    stat1.appendChild(makeEl('div', 'stat-label', '49 天總過關進度'));
    stat1.appendChild(makeEl('div', 'stat-value', `${passedTotal} / 49`));
    const track1 = makeEl('div', 'progress-track');
    const fill1 = makeEl('div', 'progress-fill');
    fill1.style.width = `${Math.round((passedTotal / 49) * 100)}%`;
    track1.appendChild(fill1);
    stat1.appendChild(track1);

    const stat2 = makeEl('div', 'stat-card');
    stat2.appendChild(makeEl('div', 'stat-label', '第 1 週（第一冊）完成度'));
    stat2.appendChild(makeEl('div', 'stat-value', `${week1Passed} / 7`));
    stat2.appendChild(makeEl('div', 'stat-sub', '含 58 題隨機題庫＋2 題非選'));

    const stat3 = makeEl('div', 'stat-card');
    stat3.appendChild(makeEl('div', 'stat-label', '待訂正錯題'));
    stat3.appendChild(makeEl('div', 'stat-value', `${activeMistakes} 題`));
    stat3.appendChild(makeEl('div', 'stat-sub', activeMistakes === 0 ? '目前沒有待訂正題目' : '答對重測才能消除錯題'));

    const stat4 = makeEl('div', 'stat-card');
    stat4.appendChild(makeEl('div', 'stat-label', '已打卡學習天數'));
    stat4.appendChild(makeEl('div', 'stat-value', `${studyDaysCount} 天`));
    stat4.appendChild(makeEl('div', 'stat-sub', '紀錄自動保存在本機瀏覽器'));

    statsGrid.append(stat1, stat2, stat3, stat4);
    sheet.appendChild(statsGrid);

    // 7 週書籤切換列
    const pills = makeEl('div', 'week-pills');
    DATA.WEEKS.forEach((wk) => {
      const btn = makeEl('button', `week-pill${wk.week === appState.selectedWeek ? ' active' : ''}`);
      btn.type = 'button';
      btn.appendChild(document.createTextNode(`第 ${wk.week} 週｜${wk.book.replace(/（.*）/, '')}`));
      const hasContent = DATA.PLAN.some((p) => p.week === wk.week && DATA.LESSONS[p.day]);
      const tag = makeEl('span', 'pill-ready', hasContent ? '● 已開放' : '○ 框架');
      btn.appendChild(tag);
      btn.addEventListener('click', () => {
        appState.selectedWeek = wk.week;
        renderApp();
      });
      pills.appendChild(btn);
    });
    sheet.appendChild(pills);

    // 當週介紹橫幅（日期區間動態計算）
    const currentWeek = DATA.WEEKS.find((w) => w.week === appState.selectedWeek) || DATA.WEEKS[0];
    const weekBanner = makeEl('div', 'week-header-card');
    weekBanner.style.setProperty('--week-accent', currentWeek.accent);
    const wbLeft = makeEl('div');
    wbLeft.appendChild(
      makeEl('h3', 'week-header-title', `第 ${currentWeek.week} 週：${currentWeek.book} — ${currentWeek.title}`)
    );
    wbLeft.appendChild(
      makeEl('p', 'week-header-meta', `${getWeekDateRange(currentWeek.week)} ｜ ${currentWeek.summary}`)
    );
    weekBanner.appendChild(wbLeft);

    const weekDays = DATA.PLAN.filter((p) => p.week === currentWeek.week);
    const weekPassedCount = weekDays.filter(
      (p) => appState.storage.progress[String(p.day)] && appState.storage.progress[String(p.day)].passed
    ).length;
    weekBanner.appendChild(
      makeEl('span', 'meta-tag', `本週過關 ${weekPassedCount} / ${weekDays.length}`)
    );
    sheet.appendChild(weekBanner);

    // 當週 7 天任務卡片
    const grid = makeEl('div', 'days-grid');
    weekDays.forEach((item) => {
      const lesson = DATA.LESSONS[item.day];
      const rec = appState.storage.progress[String(item.day)];
      const isPassed = Boolean(rec && rec.passed);
      const sched = getScheduleForDay(item.day);
      const isHighlight = item.day === smartDay || sched.iso === todayIso;

      let cardClass = 'day-card';
      if (isHighlight) cardClass += ' is-today';
      if (isPassed) cardClass += ' is-passed';
      if (!lesson) cardClass += ' is-upcoming';

      const card = makeEl('button', cardClass);
      card.type = 'button';

      const top = makeEl('div', 'day-card-top');
      top.appendChild(makeEl('span', 'day-code', `DAY ${String(item.day).padStart(2, '0')}`));
      const marker = item.day === smartDay ? '・建議進度' : sched.iso === todayIso ? '・今日' : '';
      top.appendChild(makeEl('span', 'day-date', `${sched.shortDate}（${sched.weekday}）${marker}`));

      const mid = makeEl('div');
      mid.appendChild(makeEl('h4', 'day-title', item.title));
      mid.appendChild(makeEl('p', 'day-goal', item.goal));

      const footer = makeEl('div', 'day-card-footer');
      if (isPassed) {
        footer.appendChild(makeEl('span', 'status-chip passed', '✓ 精熟過關'));
        footer.appendChild(makeEl('span', 'day-date', `最高 ${rec.bestScore} / ${rec.total} 題`));
      } else if (lesson) {
        footer.appendChild(
          makeEl('span', `status-chip ${item.isReviewDay ? 'review' : 'ready'}`, item.isReviewDay ? '會考 A 週檢核' : '精熟挑戰')
        );
        footer.appendChild(
          makeEl('span', 'day-date', rec ? `上次 ${rec.lastScore}/${rec.total} 題` : `約 ${lesson.estimatedMinutes} 分鐘`)
        );
      } else {
        footer.appendChild(makeEl('span', 'status-chip pending', '待填入題庫'));
        footer.appendChild(makeEl('span', 'day-date', '檢視規劃目標'));
      }

      card.append(top, mid, footer);
      card.addEventListener('click', () => navigateTo('lesson', { day: item.day }));
      grid.appendChild(card);
    });

    sheet.appendChild(grid);
  }

  /* ========================================================================
     檢視 2：每日複習頁（觀念卡 + 範例 + 計時器 + 階梯隨機測驗 + 非選 + 筆記）
     ======================================================================== */
  function renderLesson(sheet) {
    const plan = getPlanByDay(appState.selectedDay);
    const lesson = DATA.LESSONS[plan.day];
    const rec = appState.storage.progress[String(plan.day)];
    const isPassed = Boolean(rec && rec.passed);
    const sched = getScheduleForDay(plan.day);

    // 頂部單元切換列 + 「📖 公式速查」抽屜按鈕
    const topbar = makeEl('div', 'lesson-topbar');
    const backBtn = makeEl('button', 'btn', '← 回到 49 天學習地圖');
    backBtn.type = 'button';
    backBtn.addEventListener('click', () => navigateTo('dashboard', { week: plan.week }));

    const navBtns = makeEl('div', 'header-actions');

    const formulaDrawerBtn = makeEl('button', 'btn', '📖 公式速查');
    formulaDrawerBtn.type = 'button';
    formulaDrawerBtn.addEventListener('click', () => {
      const defaultBook = plan.week >= 1 && plan.week <= 6 ? plan.week : 1;
      openFormulaDrawer(defaultBook);
    });

    const prevBtn = makeEl('button', 'btn', '‹ 上一天');
    prevBtn.type = 'button';
    prevBtn.disabled = plan.day <= 1;
    prevBtn.addEventListener('click', () => navigateTo('lesson', { day: plan.day - 1 }));

    const nextBtn = makeEl('button', 'btn', '下一天 ›');
    nextBtn.type = 'button';
    nextBtn.disabled = plan.day >= 49;
    nextBtn.addEventListener('click', () => navigateTo('lesson', { day: plan.day + 1 }));

    navBtns.append(formulaDrawerBtn, prevBtn, nextBtn);
    topbar.append(backBtn, navBtns);
    sheet.appendChild(topbar);

    // 標題與過關印章
    const header = makeEl('div', 'lesson-header');
    const hLeft = makeEl('div');
    const metaRow = makeEl('div', 'lesson-meta-row');
    metaRow.appendChild(makeEl('span', 'meta-tag', `DAY ${String(plan.day).padStart(2, '0')}`));
    metaRow.appendChild(makeEl('span', 'meta-tag', `${sched.iso}（週${sched.weekday}）`));
    metaRow.appendChild(makeEl('span', 'meta-tag', plan.book));
    if (lesson) {
      metaRow.appendChild(makeEl('span', 'meta-tag', `建議 ${lesson.estimatedMinutes} 分鐘`));
    }
    hLeft.appendChild(metaRow);
    hLeft.appendChild(makeEl('h2', 'lesson-title', plan.title));

    const goalBox = makeEl('div', 'lesson-goal-box');
    goalBox.appendChild(makeEl('strong', null, '會考 A 精熟目標：'));
    goalBox.appendChild(document.createTextNode(plan.goal));
    hLeft.appendChild(goalBox);

    header.appendChild(hLeft);

    if (isPassed) {
      const stamp = makeEl('div', 'pass-stamp');
      stamp.appendChild(document.createTextNode('精熟過關'));
      stamp.appendChild(makeEl('small', null, `BEST ${rec.bestScore}/${rec.total}`));
      header.appendChild(stamp);
    }
    sheet.appendChild(header);

    // 第 2–7 週尚未填入題庫之預告頁
    if (!lesson) {
      const box = makeEl('div', 'upcoming-box');
      box.appendChild(makeEl('h3', null, `Day ${plan.day} 單元框架已就緒`));
      box.appendChild(
        makeEl(
          'p',
          null,
          '此單元屬於第 2～7 週擴充範圍。待確認第 1 週（Day 1 – Day 7）的介面風格、筆記深度與會考 A 題目難度後，即可批次補齊本單元的觀念卡、SVG 圖解與會考 A 精熟小測！'
        )
      );
      const actionRow = makeEl('div', 'header-actions');
      actionRow.style.justifyContent = 'center';

      const goW1 = makeEl('button', 'btn btn-primary', '先試用第 1 週完整內容');
      goW1.type = 'button';
      goW1.addEventListener('click', () => navigateTo('lesson', { day: 1 }));

      const goFormula = makeEl('button', 'btn', '先看六冊公式速查表');
      goFormula.type = 'button';
      goFormula.addEventListener('click', () => navigateTo('formulas'));

      actionRow.append(goW1, goFormula);
      box.appendChild(actionRow);
      sheet.appendChild(box);

      renderPersonalNoteSection(sheet, plan.day);
      return;
    }

    // Step 1：核心觀念筆記 + SVG 示意圖 + 紅筆易錯提醒
    const sec1 = makeEl('section', 'section-block');
    const hSec1 = makeEl('h3', 'section-heading');
    hSec1.appendChild(makeEl('span', 'section-step', 'STEP 1'));
    hSec1.appendChild(document.createTextNode('核心觀念筆記'));
    sec1.appendChild(hSec1);

    if (lesson.diagramId) {
      const svgNode = Diagrams.render(lesson.diagramId);
      if (svgNode) {
        const diagBox = makeEl('div', 'diagram-box');
        diagBox.appendChild(svgNode);
        sec1.appendChild(diagBox);
      }
    }

    const conceptList = makeEl('div', 'concept-list');
    lesson.concepts.forEach((c) => {
      const tierCls = c.tier
        ? c.tier.includes('基礎')
          ? ' tier-basic'
          : c.tier.includes('突破')
            ? ' tier-adv'
            : ' tier-core'
        : '';
      const card = makeEl('article', `concept-card${tierCls}`);
      const head = makeEl('div', 'concept-card-head');
      if (c.tier) {
        const badge = makeEl('span', `level-tag ${getLevelClass(c.tier)}`, c.tier);
        badge.style.marginTop = '0';
        head.appendChild(badge);
      }
      head.appendChild(Render.createRichElement('h4', c.heading));
      card.appendChild(head);
      card.appendChild(Render.createRichElement('p', c.body));
      if (c.formula) {
        const fBox = makeEl('div', 'concept-formula');
        Render.appendRichText(fBox, c.formula);
        card.appendChild(fBox);
      }
      conceptList.appendChild(card);
    });
    sec1.appendChild(conceptList);

    if (lesson.pitfalls && lesson.pitfalls.length > 0) {
      const pitfall = makeEl('aside', 'pitfall-note');
      pitfall.appendChild(makeEl('div', 'pitfall-title', '✎ 紅筆易錯提醒'));
      const ul = makeEl('ul');
      lesson.pitfalls.forEach((pText) => {
        ul.appendChild(Render.createRichElement('li', pText));
      });
      pitfall.appendChild(ul);
      sec1.appendChild(pitfall);
    }
    sheet.appendChild(sec1);

    // Step 2：範例帶練
    if (lesson.examples && lesson.examples.length > 0) {
      const sec2 = makeEl('section', 'section-block');
      const hSec2 = makeEl('h3', 'section-heading');
      hSec2.appendChild(makeEl('span', 'section-step', 'STEP 2'));
      hSec2.appendChild(document.createTextNode('範例帶練（先心算再展開對答案）'));
      sec2.appendChild(hSec2);

      const exList = makeEl('div', 'example-list');
      lesson.examples.forEach((ex, idx) => {
        const card = makeEl('div', 'example-card');
        if (ex.tier) {
          const exBadge = makeEl('span', `level-tag ${getLevelClass(ex.tier)}`, ex.tier);
          exBadge.style.marginTop = '0';
          exBadge.style.marginBottom = '8px';
          exBadge.style.display = 'inline-block';
          card.appendChild(exBadge);
        }
        card.appendChild(Render.createRichElement('p', `例題 ${idx + 1}：${ex.prompt}`, 'example-q'));

        const toggleBtn = makeEl('button', 'btn', '展開解題步驟');
        toggleBtn.type = 'button';

        const solBox = makeEl('div', 'example-solution hidden');
        const ol = makeEl('ol');
        ex.steps.forEach((st) => {
          ol.appendChild(Render.createRichElement('li', st));
        });
        solBox.appendChild(ol);
        solBox.appendChild(Render.createRichElement('div', `答：${ex.answer}`, 'example-answer'));

        toggleBtn.addEventListener('click', () => {
          const isHidden = solBox.classList.toggle('hidden');
          toggleBtn.textContent = isHidden ? '展開解題步驟' : '收合解題步驟';
        });

        card.append(toggleBtn, solBox);
        exList.appendChild(card);
      });
      sec2.appendChild(exList);
      sheet.appendChild(sec2);
    }

    // Step 3：階梯隨機抽題＋洗牌選項小測（週檢核日附加倒數計時器）
    const draft = getOrInitQuizDraft(plan.day, lesson);
    const quizCount = draft.items.length;

    const sec3 = makeEl('section', 'section-block');
    const hSec3 = makeEl('h3', 'section-heading');
    hSec3.appendChild(makeEl('span', 'section-step', 'STEP 3'));
    hSec3.appendChild(
      document.createTextNode(
        `階梯式檢核小測（由簡到難共 ${quizCount} 題，答對 ${lesson.passScore} 題精熟過關）`
      )
    );
    sec3.appendChild(hSec3);

    const shuffleHint = plan.isReviewDay
      ? '本回固定呈現 10 題完整週檢核，每次重測皆自動打亂 A/B/C/D 選項順序，防止背答案。'
      : `已從本單元 ${lesson.questions.length} 題題庫依「基礎 → 進階 → 會考 A」階梯隨機抽出 ${quizCount} 題並打亂選項順序，重測會抽出新題組！`;
    sec3.appendChild(makeEl('p', 'quiz-shuffle-note', shuffleHint));

    // 週檢核日倒數計時器
    if (plan.isReviewDay) {
      ensureTimerForDay(plan.day, lesson.timerMinutes || 25);
      const timerBar = makeEl('div', 'timer-bar');
      timerBar.id = 'lesson-timer-bar';

      const tLeft = makeEl('div', 'timer-left');
      const tDisp = makeEl('span', 'timer-display', formatMmSs(timerState.remainingSeconds));
      tDisp.id = 'lesson-timer-display';
      const tStatus = makeEl('span', 'timer-status-text');
      tStatus.id = 'lesson-timer-status';
      tLeft.append(tDisp, tStatus);

      const tActions = makeEl('div', 'header-actions');
      const toggleBtn = makeEl('button', 'btn btn-primary', '▶ 開始計時');
      toggleBtn.type = 'button';
      toggleBtn.id = 'lesson-timer-toggle';
      toggleBtn.addEventListener('click', toggleTimer);

      const resetBtn = makeEl('button', 'btn', `↺ 重設 ${lesson.timerMinutes || 25}:00`);
      resetBtn.type = 'button';
      resetBtn.addEventListener('click', resetTimer);

      tActions.append(toggleBtn, resetBtn);
      timerBar.append(tLeft, tActions);
      sec3.appendChild(timerBar);
    }

    const quizContainer = makeEl('div', 'quiz-container');

    draft.items.forEach((item, qIdx) => {
      const entry = QUESTION_INDEX[item.qId];
      if (!entry) return;
      const q = entry.question;
      const correctSlot = item.optionOrder.indexOf(q.answerIndex);
      const isCorrect = draft.submitted && item.chosenSlot === correctSlot;
      const isWrong = draft.submitted && item.chosenSlot !== correctSlot;

      const card = makeEl('div', `quiz-card${isCorrect ? ' correct' : ''}${isWrong ? ' wrong' : ''}`);
      const qHeader = makeEl('div', 'quiz-q-header');
      qHeader.appendChild(makeEl('span', 'quiz-num', `Q${qIdx + 1}`));
      if (q.level) {
        qHeader.appendChild(makeEl('span', `level-tag ${getLevelClass(q.level)}`, q.level));
      }
      qHeader.appendChild(Render.createRichElement('div', q.prompt, 'quiz-prompt'));
      card.appendChild(qHeader);

      const optGrid = makeEl('div', 'options-grid');
      item.optionOrder.forEach((origOptIdx, slotIdx) => {
        const optText = q.options[origOptIdx];
        let optClass = 'option-btn';
        if (!draft.submitted && item.chosenSlot === slotIdx) {
          optClass += ' selected';
        } else if (draft.submitted) {
          if (slotIdx === correctSlot) optClass += ' opt-correct';
          else if (item.chosenSlot === slotIdx) optClass += ' opt-wrong';
        }

        const optBtn = makeEl('button', optClass);
        optBtn.type = 'button';
        optBtn.disabled = draft.submitted;
        optBtn.appendChild(makeEl('span', 'option-letter', OPTION_LETTERS[slotIdx]));
        const labelSpan = makeEl('span');
        Render.appendRichText(labelSpan, optText);
        optBtn.appendChild(labelSpan);

        optBtn.addEventListener('click', () => {
          item.chosenSlot = slotIdx;
          renderApp();
        });
        optGrid.appendChild(optBtn);
      });
      card.appendChild(optGrid);

      if (draft.submitted) {
        const expBox = makeEl('div', `explanation-box ${isCorrect ? 'correct' : 'wrong'}`);
        const prefix = isCorrect
          ? '✓ 答對了！解析：'
          : `✗ 正確答案為 (${OPTION_LETTERS[correctSlot]})，已自動加入錯題筆記本。解析：`;
        Render.appendRichText(expBox, prefix + q.explanation);
        card.appendChild(expBox);
      }

      quizContainer.appendChild(card);
    });
    sec3.appendChild(quizContainer);

    // 測驗提交與結果操作列
    const actionsBar = makeEl('div', 'quiz-actions-bar');
    const summaryEl = makeEl('div', 'quiz-result-summary');
    const btnGroup = makeEl('div', 'header-actions');

    if (!draft.submitted) {
      const answeredCount = draft.items.filter((it) => it.chosenSlot >= 0).length;
      summaryEl.textContent = `目前已作答 ${answeredCount} / ${quizCount} 題`;

      const submitBtn = makeEl('button', 'btn btn-sage', '交卷批改並儲存紀錄');
      submitBtn.type = 'button';
      submitBtn.addEventListener('click', () => {
        const unanswered = draft.items.filter((it) => it.chosenSlot < 0).length;
        if (unanswered > 0) {
          summaryEl.textContent = `還有 ${unanswered} 題尚未選擇答案，請全部作答完畢再交卷！`;
          summaryEl.style.color = '#C84B31';
          return;
        }
        let score = 0;
        const wrongIds = [];
        draft.items.forEach((it) => {
          const q = QUESTION_INDEX[it.qId].question;
          const origChosen = it.optionOrder[it.chosenSlot];
          if (origChosen === q.answerIndex) {
            score += 1;
          } else {
            wrongIds.push(q.id);
          }
        });
        draft.submitted = true;
        if (plan.isReviewDay && timerState.running) {
          stopTimerInterval();
        }
        appState.storage = Storage.recordQuizAttempt(
          plan.day,
          score,
          quizCount,
          lesson.passScore,
          draft.items,
          wrongIds
        );
        renderApp();
      });
      btnGroup.appendChild(submitBtn);
    } else {
      let score = 0;
      draft.items.forEach((it) => {
        const q = QUESTION_INDEX[it.qId].question;
        if (it.chosenSlot >= 0 && it.optionOrder[it.chosenSlot] === q.answerIndex) {
          score += 1;
        }
      });
      const passedNow = score >= lesson.passScore;
      const basicNow = score >= Math.ceil(quizCount * 0.6);
      if (score === quizCount) {
        summaryEl.textContent = `滿分制霸（${score} / ${quizCount} 題）！從基礎到會考 A 挑戰全數通關！`;
        summaryEl.style.color = '#2E7D5B';
      } else if (passedNow) {
        summaryEl.textContent = `精熟過關（${score} / ${quizCount} 題）！已穩拿基礎並攻克進階精熟題！`;
        summaryEl.style.color = '#2E7D5B';
      } else if (basicNow) {
        summaryEl.textContent = `基礎已穩固（${score} / ${quizCount} 題）！看懂後段精熟題解析再挑戰一次就能拿「精熟過關」章！`;
        summaryEl.style.color = '#B45309';
      } else {
        summaryEl.textContent = `本次答對 ${score} / ${quizCount} 題，建議先回上方「基礎打底」觀念與解析補強，再重測一次！`;
        summaryEl.style.color = '#C84B31';
      }

      const retryLabel = plan.isReviewDay ? '重新作答一次（重洗選項）' : '重新作答一次（隨機抽新題）';
      const retryBtn = makeEl('button', 'btn', retryLabel);
      retryBtn.type = 'button';
      retryBtn.addEventListener('click', () => {
        appState.quizDraft[plan.day] = createRandomizedQuizSession(plan.day, lesson);
        renderApp();
      });
      btnGroup.appendChild(retryBtn);

      if (plan.day < 49 && DATA.LESSONS[plan.day + 1]) {
        const nextDayBtn = makeEl('button', 'btn btn-primary', `繼續 Day ${plan.day + 1} →`);
        nextDayBtn.type = 'button';
        nextDayBtn.addEventListener('click', () => navigateTo('lesson', { day: plan.day + 1 }));
        btnGroup.appendChild(nextDayBtn);
      }
    }

    actionsBar.append(summaryEl, btnGroup);
    sec3.appendChild(actionsBar);
    sheet.appendChild(sec3);

    // Step 3B：會考非選擇題實戰（若有 nonChoiceQuestions，如 Day 7）
    if (Array.isArray(lesson.nonChoiceQuestions) && lesson.nonChoiceQuestions.length > 0) {
      renderNonChoiceSection(sheet, lesson.nonChoiceQuestions);
    }

    // Step 4：個人學習筆記
    renderPersonalNoteSection(sheet, plan.day);

    // 同步計時器初始畫面狀態
    if (plan.isReviewDay) {
      syncTimerDom();
    }
  }

  /* ========================================================================
     STEP 3B：會考非選擇題實戰演練模組
     ======================================================================== */
  function renderNonChoiceSection(sheet, nonChoiceList) {
    const sec = makeEl('section', 'section-block');
    const hSec = makeEl('h3', 'section-heading');
    hSec.appendChild(makeEl('span', 'section-step', 'STEP 3B'));
    hSec.appendChild(document.createTextNode('會考非選擇題實戰（寫出列式與理由，對照 0～3 分規準自評）'));
    sec.appendChild(hSec);

    const listEl = makeEl('div', 'nonchoice-list');

    nonChoiceList.forEach((nc) => {
      const saved = appState.storage.nonChoice[nc.id] || { answerText: '', selfScore: null };
      if (!appState.ncUi[nc.id]) {
        appState.ncUi[nc.id] = { revealedHints: 0, showSolution: false };
      }
      const ui = appState.ncUi[nc.id];

      const card = makeEl('article', 'nonchoice-card');

      // 標題與自評分數徽章
      const head = makeEl('div', 'nonchoice-head');
      head.appendChild(makeEl('h4', 'nonchoice-title', nc.title));
      const scoreBadge = makeEl(
        'span',
        `status-chip ${saved.selfScore !== null ? 'passed' : 'review'}`,
        saved.selfScore !== null ? `會考自評：${saved.selfScore} / 3 分` : '尚未自評（滿分 3 分）'
      );
      head.appendChild(scoreBadge);
      card.appendChild(head);

      // 情境與雙子題題幹（支援多段落與 KaTeX）
      const promptBox = makeEl('div', 'nonchoice-prompt');
      nc.prompt.split('\n').forEach((line) => {
        if (line.trim() === '') return;
        promptBox.appendChild(Render.createRichElement('p', line));
      });
      card.appendChild(promptBox);

      // 學生手寫解題輸入區（自動儲存至 localStorage）
      const textarea = makeEl('textarea', 'nonchoice-textarea');
      textarea.placeholder = '請在此寫下你的算式、推論步驟與最後結論（輸入後會自動儲存在本機瀏覽器）…';
      textarea.value = saved.answerText || '';
      const saveStatus = makeEl('div', 'note-status', saved.answerText ? '✓ 已自動儲存於本機瀏覽器' : '作答內容將自動保存在此瀏覽器中。');

      let saveTimer = null;
      textarea.addEventListener('input', () => {
        saveStatus.textContent = '儲存中…';
        window.clearTimeout(saveTimer);
        saveTimer = window.setTimeout(() => {
          appState.storage = Storage.saveNonChoice(nc.id, { answerText: textarea.value });
          saveStatus.textContent = '✓ 已自動儲存於本機瀏覽器';
        }, 350);
      });
      card.append(textarea, saveStatus);

      // 提示與標準詳解控制按鈕列
      const tools = makeEl('div', 'nonchoice-tools');
      const totalHints = nc.hints.length;
      const hintBtn = makeEl(
        'button',
        'btn',
        ui.revealedHints < totalHints
          ? `💡 展開思考提示 (${ui.revealedHints}/${totalHints})`
          : '💡 收合所有提示'
      );
      hintBtn.type = 'button';
      hintBtn.addEventListener('click', () => {
        // 先立即同步未存的文字避免重繪遺失
        appState.storage = Storage.saveNonChoice(nc.id, { answerText: textarea.value });
        ui.revealedHints = ui.revealedHints < totalHints ? ui.revealedHints + 1 : 0;
        renderApp();
      });

      const solBtn = makeEl(
        'button',
        `btn ${ui.showSolution ? 'btn-primary' : ''}`,
        ui.showSolution ? '收合標準詳解與評分規準' : '📄 展開標準詳解與會考評分規準'
      );
      solBtn.type = 'button';
      solBtn.addEventListener('click', () => {
        appState.storage = Storage.saveNonChoice(nc.id, { answerText: textarea.value });
        ui.showSolution = !ui.showSolution;
        renderApp();
      });

      tools.append(hintBtn, solBtn);
      card.appendChild(tools);

      // 已展開的階段性提示
      for (let i = 0; i < ui.revealedHints; i++) {
        const hBox = makeEl('div', 'hint-box');
        Render.appendRichText(hBox, nc.hints[i]);
        card.appendChild(hBox);
      }

      // 標準詳解 ＋ 會考 0~3 分評分規準與自評按鈕
      if (ui.showSolution) {
        const solBox = makeEl('div', 'model-solution-box');
        solBox.appendChild(makeEl('h5', null, '✓ 參考標準詳解'));
        nc.modelSolution.forEach((stepLine) => {
          solBox.appendChild(Render.createRichElement('p', stepLine));
        });
        card.appendChild(solBox);

        const rubricBox = makeEl('div', 'rubric-box');
        rubricBox.appendChild(makeEl('h5', null, '會考非選擇題評分規準（0 ～ 3 分）'));
        const rList = makeEl('div', 'rubric-list');
        nc.rubric.forEach((r) => {
          const row = makeEl('div', 'rubric-row');
          row.appendChild(makeEl('span', 'rubric-score-badge', `${r.score} 分`));
          const descEl = makeEl('span');
          Render.appendRichText(descEl, r.desc);
          row.appendChild(descEl);
          rList.appendChild(row);
        });
        rubricBox.appendChild(rList);

        const selfBar = makeEl('div', 'self-score-bar');
        selfBar.appendChild(makeEl('strong', null, '對照規準自評分數：'));
        [3, 2, 1, 0].forEach((pts) => {
          const pill = makeEl('button', `score-pill${saved.selfScore === pts ? ' active' : ''}`, `${pts} 分`);
          pill.type = 'button';
          pill.addEventListener('click', () => {
            appState.storage = Storage.saveNonChoice(nc.id, {
              answerText: textarea.value,
              selfScore: pts
            });
            renderApp();
          });
          selfBar.appendChild(pill);
        });
        rubricBox.appendChild(selfBar);
        card.appendChild(rubricBox);
      }

      listEl.appendChild(card);
    });

    sec.appendChild(listEl);
    sheet.appendChild(sec);
  }

  function renderPersonalNoteSection(sheet, day) {
    const sec4 = makeEl('section', 'section-block');
    const hSec4 = makeEl('h3', 'section-heading');
    hSec4.appendChild(makeEl('span', 'section-step', 'NOTE'));
    hSec4.appendChild(document.createTextNode('我的複習便利貼（自動存檔於本機）'));
    sec4.appendChild(hSec4);

    const textarea = makeEl('textarea', 'personal-note-area');
    textarea.placeholder = '記下今天哪一個步驟最常算錯、或想提醒自己的公式口訣…';
    textarea.value = appState.storage.notes[String(day)] || '';
    const status = makeEl('div', 'note-status', '輸入後會自動保存在此瀏覽器中。');

    let timer = null;
    textarea.addEventListener('input', () => {
      status.textContent = '儲存中…';
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        appState.storage = Storage.saveNote(day, textarea.value);
        status.textContent = '✓ 已自動儲存於本機瀏覽器';
      }, 350);
    });

    sec4.append(textarea, status);
    sheet.appendChild(sec4);
  }

  /* ========================================================================
     檢視 3：錯題筆記本（「真訂正閉環」：洗牌→點選→送出→答對才解鎖消題）
     ======================================================================== */
  function getOrInitMistakeDraft(qId) {
    if (!appState.mistakeDraft[qId]) {
      appState.mistakeDraft[qId] = {
        optionOrder: shuffleArray([0, 1, 2, 3]),
        selectedSlot: -1,
        checked: false,
        warn: ''
      };
    }
    return appState.mistakeDraft[qId];
  }

  function renderMistakes(sheet) {
    const header = makeEl('div', 'hero-banner');
    const left = makeEl('div');
    left.appendChild(makeEl('div', 'hero-eyebrow', '自動收錄答錯題目 ｜ 真訂正閉環機制'));
    const h2 = makeEl('h2', 'hero-title');
    h2.appendChild(makeEl('span', 'highlight-underline', '錯題筆記本'));
    left.appendChild(h2);
    left.appendChild(
      makeEl(
        'p',
        'hero-desc',
        '錯題選項已自動重新洗牌！請先點選選項、按下「送出訂正答案」，唯有實際重新答對後才會解鎖「標記為已訂正」按鈕，確保真正弄懂不背答案。'
      )
    );

    const filterGroup = makeEl('div', 'header-actions');
    const activeBtn = makeEl('button', `btn${appState.mistakeFilter === 'active' ? ' btn-primary' : ''}`, '待訂正題目');
    activeBtn.type = 'button';
    activeBtn.addEventListener('click', () => {
      appState.mistakeFilter = 'active';
      renderApp();
    });

    const allBtn = makeEl('button', `btn${appState.mistakeFilter === 'all' ? ' btn-primary' : ''}`, '全部紀錄（含已訂正）');
    allBtn.type = 'button';
    allBtn.addEventListener('click', () => {
      appState.mistakeFilter = 'all';
      renderApp();
    });

    filterGroup.append(activeBtn, allBtn);
    header.append(left, filterGroup);
    sheet.appendChild(header);

    const entries = Object.entries(appState.storage.mistakes)
      .filter(([qId, m]) => QUESTION_INDEX[qId] && (appState.mistakeFilter === 'all' || !m.resolved))
      .sort((a, b) => a[1].day - b[1].day);

    if (entries.length === 0) {
      const empty = makeEl('div', 'empty-state');
      empty.appendChild(
        makeEl('h3', null, appState.mistakeFilter === 'active' ? '目前沒有待訂正的錯題！' : '尚無錯題紀錄')
      );
      empty.appendChild(
        makeEl('p', null, '到「49 天學習地圖」練習每日小測，若有答錯的題目系統就會自動整理到這裡。')
      );
      sheet.appendChild(empty);
      return;
    }

    const list = makeEl('div', 'quiz-container');
    entries.forEach(([qId, meta]) => {
      const { day, question } = QUESTION_INDEX[qId];
      const plan = getPlanByDay(day);
      const draft = getOrInitMistakeDraft(qId);
      const correctSlot = draft.optionOrder.indexOf(question.answerIndex);
      const isRight = draft.checked && draft.selectedSlot === correctSlot;
      const isWrong = draft.checked && draft.selectedSlot !== correctSlot;

      const card = makeEl('div', `quiz-card${isRight ? ' correct' : ''}${isWrong ? ' wrong' : ''}`);

      const topRow = makeEl('div', 'day-card-top');
      const leftMeta = makeEl('div', 'lesson-meta-row');
      leftMeta.style.marginBottom = '0';
      leftMeta.appendChild(makeEl('span', 'meta-tag', `DAY ${day}｜${plan.title}`));
      if (question.level) {
        leftMeta.appendChild(makeEl('span', `level-tag ${getLevelClass(question.level)}`, question.level));
      }
      leftMeta.appendChild(makeEl('span', 'meta-tag', `曾錯 ${meta.wrongCount} 次`));
      if (meta.resolved) {
        leftMeta.appendChild(makeEl('span', 'status-chip passed', '✓ 已訂正'));
      }

      const goLessonBtn = makeEl('button', 'btn btn-ghost', '回原單元複習 ↗');
      goLessonBtn.type = 'button';
      goLessonBtn.addEventListener('click', () => navigateTo('lesson', { day }));

      topRow.append(leftMeta, goLessonBtn);
      card.appendChild(topRow);

      card.appendChild(Render.createRichElement('div', question.prompt, 'quiz-prompt'));

      const optGrid = makeEl('div', 'options-grid');
      optGrid.style.marginTop = '12px';
      draft.optionOrder.forEach((origOptIdx, slotIdx) => {
        const optText = question.options[origOptIdx];
        let cls = 'option-btn';
        if (!draft.checked && draft.selectedSlot === slotIdx) {
          cls += ' selected';
        } else if (draft.checked) {
          if (slotIdx === correctSlot) cls += ' opt-correct';
          else if (draft.selectedSlot === slotIdx) cls += ' opt-wrong';
        }
        const optBtn = makeEl('button', cls);
        optBtn.type = 'button';
        optBtn.disabled = draft.checked;
        optBtn.appendChild(makeEl('span', 'option-letter', OPTION_LETTERS[slotIdx]));
        const txt = makeEl('span');
        Render.appendRichText(txt, optText);
        optBtn.appendChild(txt);

        optBtn.addEventListener('click', () => {
          draft.selectedSlot = slotIdx;
          draft.warn = '';
          renderApp();
        });
        optGrid.appendChild(optBtn);
      });
      card.appendChild(optGrid);

      if (draft.warn) {
        const warnEl = makeEl('div', 'explanation-box wrong', draft.warn);
        card.appendChild(warnEl);
      }

      if (draft.checked) {
        const expBox = makeEl('div', `explanation-box ${isRight ? 'correct' : 'wrong'}`);
        const prefix = isRight
          ? '✓ 訂正成功！已解鎖消題按鈕。解析：'
          : `✗ 這次還是有點卡關，正確答案為 (${OPTION_LETTERS[correctSlot]})，請看懂解析後再挑戰一次！解析：`;
        Render.appendRichText(expBox, prefix + question.explanation);
        card.appendChild(expBox);
      }

      const footer = makeEl('div', 'header-actions');
      footer.style.marginTop = '12px';

      if (!draft.checked) {
        const checkBtn = makeEl('button', 'btn btn-primary', '送出訂正答案');
        checkBtn.type = 'button';
        checkBtn.addEventListener('click', () => {
          if (draft.selectedSlot < 0) {
            draft.warn = '請先點選一個選項，再點擊「送出訂正答案」！';
            renderApp();
            return;
          }
          draft.checked = true;
          draft.warn = '';
          renderApp();
        });
        footer.appendChild(checkBtn);
      } else if (isRight) {
        // 唯有重新作答並答對後，才解鎖「確認已精熟並標記為已訂正」
        if (!meta.resolved) {
          const resolveBtn = makeEl('button', 'btn btn-sage', '✓ 確認已精熟並標記為已訂正');
          resolveBtn.type = 'button';
          resolveBtn.addEventListener('click', () => {
            appState.storage = Storage.resolveMistake(qId, true);
            delete appState.mistakeDraft[qId];
            renderApp();
          });
          footer.appendChild(resolveBtn);
        }
        const practiceAgainBtn = makeEl('button', 'btn', '重洗選項再練一次');
        practiceAgainBtn.type = 'button';
        practiceAgainBtn.addEventListener('click', () => {
          delete appState.mistakeDraft[qId];
          renderApp();
        });
        footer.appendChild(practiceAgainBtn);
      } else {
        // 答錯：不給消題按鈕，只能看解析後「再挑戰一次」（並重洗選項）
        const retryBtn = makeEl('button', 'btn btn-primary', '↺ 再挑戰一次（重洗選項）');
        retryBtn.type = 'button';
        retryBtn.addEventListener('click', () => {
          delete appState.mistakeDraft[qId];
          renderApp();
        });
        footer.appendChild(retryBtn);
      }

      if (meta.resolved) {
        const reopenBtn = makeEl('button', 'btn', '移回待訂正');
        reopenBtn.type = 'button';
        reopenBtn.addEventListener('click', () => {
          appState.storage = Storage.resolveMistake(qId, false);
          delete appState.mistakeDraft[qId];
          renderApp();
        });
        footer.appendChild(reopenBtn);
      }

      card.appendChild(footer);
      list.appendChild(card);
    });

    sheet.appendChild(list);
  }

  /* ========================================================================
     檢視 4：六冊公式速查表
     ======================================================================== */
  function renderFormulas(sheet) {
    const header = makeEl('div', 'hero-banner');
    const left = makeEl('div');
    left.appendChild(makeEl('div', 'hero-eyebrow', '台灣 108 課綱六冊精華'));
    const h2 = makeEl('h2', 'hero-title');
    h2.appendChild(makeEl('span', 'highlight-underline', '國中數學公式速查表'));
    left.appendChild(h2);
    left.appendChild(
      makeEl('p', 'hero-desc', '完整收錄國一至國三六冊最常考的核心公式與前提條件，複習卡關時隨時點開對照。')
    );
    header.appendChild(left);
    sheet.appendChild(header);

    const filterBar = makeEl('div', 'filter-bar');
    const bookPills = makeEl('div', 'week-pills');
    bookPills.style.marginBottom = '0';

    const bookTabs = [{ id: 0, label: '全部六冊' }].concat(
      DATA.FORMULAS.map((f) => ({ id: f.book, label: f.bookLabel.replace(/（.*）/, '') }))
    );

    bookTabs.forEach((tab) => {
      const btn = makeEl('button', `week-pill${appState.formulaBookFilter === tab.id ? ' active' : ''}`, tab.label);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        appState.formulaBookFilter = tab.id;
        renderApp();
      });
      bookPills.appendChild(btn);
    });

    const search = makeEl('input', 'search-input');
    search.type = 'search';
    search.placeholder = '搜尋關鍵字（例如：畢氏、圓周角、科學記號）';
    search.value = appState.formulaKeyword;
    search.addEventListener('input', (e) => {
      appState.formulaKeyword = e.target.value;
      renderFormulaCards(gridContainer);
    });

    filterBar.append(bookPills, search);
    sheet.appendChild(filterBar);

    const gridContainer = makeEl('div');
    renderFormulaCards(gridContainer);
    sheet.appendChild(gridContainer);
  }

  function buildFormulaCardNode(bookLabel, item) {
    const card = makeEl('article', 'formula-card');
    card.appendChild(makeEl('div', 'formula-card-book', bookLabel));
    card.appendChild(Render.createRichElement('h4', item.title));
    const mathBox = makeEl('div', 'formula-card-math');
    Render.appendRichText(mathBox, item.formula);
    card.appendChild(mathBox);
    card.appendChild(Render.createRichElement('p', item.note, 'formula-card-note'));
    return card;
  }

  function renderFormulaCards(container) {
    clearNode(container);
    const kw = appState.formulaKeyword.trim().toLowerCase();
    const cards = [];

    DATA.FORMULAS.forEach((group) => {
      if (appState.formulaBookFilter !== 0 && group.book !== appState.formulaBookFilter) return;
      group.items.forEach((item) => {
        const hay = `${group.bookLabel} ${item.title} ${item.note}`.toLowerCase();
        if (kw && !hay.includes(kw)) return;
        cards.push({ bookLabel: group.bookLabel, item });
      });
    });

    if (cards.length === 0) {
      const empty = makeEl('div', 'empty-state');
      empty.appendChild(makeEl('h3', null, '找不到符合條件的公式'));
      empty.appendChild(makeEl('p', null, '請嘗試清除搜尋字詞或切換至「全部六冊」。'));
      container.appendChild(empty);
      return;
    }

    const grid = makeEl('div', 'formula-grid');
    cards.forEach(({ bookLabel, item }) => {
      grid.appendChild(buildFormulaCardNode(bookLabel, item));
    });
    container.appendChild(grid);
  }

  /* ========================================================================
     隨手公式速查側邊抽屜（不跳離複習頁、不遺失作答進度）
     ======================================================================== */
  function renderFormulaDrawerContent() {
    const tabsMount = document.getElementById('drawer-book-tabs');
    const bodyMount = document.getElementById('drawer-formula-list');
    clearNode(tabsMount);
    clearNode(bodyMount);

    DATA.FORMULAS.forEach((group) => {
      const btn = makeEl(
        'button',
        `week-pill${appState.drawerBook === group.book ? ' active' : ''}`,
        group.bookLabel.replace(/（.*）/, '')
      );
      btn.type = 'button';
      btn.addEventListener('click', () => {
        appState.drawerBook = group.book;
        renderFormulaDrawerContent();
      });
      tabsMount.appendChild(btn);
    });

    const activeGroup = DATA.FORMULAS.find((g) => g.book === appState.drawerBook) || DATA.FORMULAS[0];
    activeGroup.items.forEach((item) => {
      bodyMount.appendChild(buildFormulaCardNode(activeGroup.bookLabel, item));
    });
  }

  function openFormulaDrawer(bookId) {
    appState.drawerBook = bookId >= 1 && bookId <= 6 ? bookId : 1;
    renderFormulaDrawerContent();
    const backdrop = document.getElementById('formula-drawer-backdrop');
    backdrop.classList.remove('hidden');
  }

  function closeFormulaDrawer() {
    const backdrop = document.getElementById('formula-drawer-backdrop');
    backdrop.classList.add('hidden');
  }

  function setupFormulaDrawer() {
    const backdrop = document.getElementById('formula-drawer-backdrop');
    const closeBtn = document.getElementById('close-drawer-btn');
    closeBtn.addEventListener('click', closeFormulaDrawer);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeFormulaDrawer();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !backdrop.classList.contains('hidden')) {
        closeFormulaDrawer();
      }
    });
  }

  /* ========================================================================
     本機紀錄與備份視窗（含開跑日期設定、匯出／匯入／重設）
     ======================================================================== */
  function setupBackupModal() {
    const modal = document.getElementById('backup-modal');
    const openBtn = document.getElementById('open-backup-btn');
    const closeBtn = document.getElementById('close-backup-btn');
    const startDateInput = document.getElementById('modal-start-date');
    const saveDateBtn = document.getElementById('save-start-date-btn');
    const exportBtn = document.getElementById('export-backup-btn');
    const importBtn = document.getElementById('import-backup-btn');
    const fileInput = document.getElementById('import-file-input');
    const resetBtn = document.getElementById('reset-progress-btn');
    const feedback = document.getElementById('backup-feedback');

    function showFeedback(message, ok) {
      feedback.textContent = message;
      feedback.className = `modal-feedback show ${ok ? 'ok' : 'err'}`;
    }

    openBtn.addEventListener('click', () => {
      feedback.className = 'modal-feedback';
      startDateInput.value = appState.storage.startDate;
      modal.classList.remove('hidden');
    });

    closeBtn.addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.add('hidden');
    });

    saveDateBtn.addEventListener('click', () => {
      if (!Storage.isValidIsoDate(startDateInput.value)) {
        showFeedback('請選擇有效的日期格式！', false);
        return;
      }
      appState.storage = Storage.setStartDate(startDateInput.value);
      renderApp();
      showFeedback(`✓ 已將 Day 1 開跑日設為 ${startDateInput.value}，49 天日期與星期已全部更新！`, true);
    });

    exportBtn.addEventListener('click', () => {
      const json = Storage.exportJson();
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `國中數學49天進度備份_${Storage.getTodayIso()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showFeedback('✓ 已下載進度備份檔！換裝置時可點「匯入備份檔」還原紀錄。', true);
    });

    importBtn.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          appState.storage = Storage.importJson(String(reader.result || ''));
          appState.quizDraft = {};
          appState.mistakeDraft = {};
          startDateInput.value = appState.storage.startDate;
          renderApp();
          showFeedback('✓ 進度備份已成功還原！', true);
        } catch (err) {
          showFeedback(`匯入失敗：${err.message}`, false);
        } finally {
          fileInput.value = '';
        }
      };
      reader.readAsText(file, 'utf-8');
    });

    resetBtn.addEventListener('click', () => {
      if (window.confirm('確定要清除此瀏覽器中所有的答題紀錄、非選作答、錯題本與個人筆記嗎？此動作無法復原。')) {
        appState.storage = Storage.resetAll();
        appState.quizDraft = {};
        appState.mistakeDraft = {};
        appState.ncUi = {};
        startDateInput.value = appState.storage.startDate;
        renderApp();
        showFeedback('已清除所有本機紀錄，可以重新開始挑戰！', true);
      }
    });
  }

  /* ========================================================================
     主渲染入口與初始化
     ======================================================================== */
  function renderApp() {
    updateHeaderBadges();
    const mount = document.getElementById('app-content');
    clearNode(mount);

    const sheet = makeEl('main', 'notebook-sheet');
    if (appState.view === 'dashboard') {
      renderDashboard(sheet);
    } else if (appState.view === 'lesson') {
      renderLesson(sheet);
    } else if (appState.view === 'mistakes') {
      renderMistakes(sheet);
    } else if (appState.view === 'formulas') {
      renderFormulas(sheet);
    }
    mount.appendChild(sheet);
  }

  function init() {
    document.querySelectorAll('.nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigateTo(btn.dataset.view);
      });
    });

    const brandHome = document.getElementById('brand-home');
    brandHome.addEventListener('click', () => navigateTo('dashboard'));
    brandHome.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        navigateTo('dashboard');
      }
    });

    document.getElementById('jump-today-btn').addEventListener('click', () => {
      navigateTo('lesson', { day: findSmartTodayDay() });
    });

    setupFormulaDrawer();
    setupBackupModal();
    renderApp();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
