/**
 * 本機學習紀錄儲存層（方案 A：localStorage + JSON 備份匯出／匯入）
 * 完全向下相容既有 version: 1 備份檔，支援：
 * - 每日測驗進度與隨機抽題快照（progress）
 * - 自動錯題紀錄（mistakes）
 * - 會考非選擇題作答與 0~3 分自評（nonChoice）
 * - 個人筆記便利貼（notes）
 * - 彈性 49 天開跑日期（startDate）
 */
(function () {
  const STORAGE_KEY = 'jhs_math_49days_reviewed_v1';
  const MAX_NOTE_LENGTH = 2000;
  const MAX_NONCHOICE_LENGTH = 3000;
  const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

  function getTodayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function isValidIsoDate(str) {
    if (typeof str !== 'string' || !DATE_REGEX.test(str)) return false;
    const [y, m, d] = str.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }

  function createEmptyState() {
    return {
      version: 1,
      startDate: getTodayIso(),
      updatedAt: new Date().toISOString(),
      progress: {},
      mistakes: {},
      nonChoice: {},
      notes: {},
      studyDates: []
    };
  }

  function sanitizeAttemptItems(rawItems) {
    if (!Array.isArray(rawItems)) return null;
    const clean = [];
    for (const it of rawItems) {
      if (!it || typeof it !== 'object') return null;
      if (typeof it.qId !== 'string' || it.qId.length > 40) return null;
      if (!Array.isArray(it.optionOrder) || it.optionOrder.length !== 4) return null;
      const orderSet = new Set(it.optionOrder);
      if (orderSet.size !== 4 || ![0, 1, 2, 3].every((n) => orderSet.has(n))) return null;
      const chosenSlot = Number.isInteger(it.chosenSlot) && it.chosenSlot >= -1 && it.chosenSlot <= 3
        ? it.chosenSlot
        : -1;
      clean.push({
        qId: it.qId,
        optionOrder: it.optionOrder.slice(),
        chosenSlot
      });
    }
    return clean.length > 0 ? clean : null;
  }

  function sanitizeState(raw) {
    const base = createEmptyState();
    if (!raw || typeof raw !== 'object') return base;

    if (isValidIsoDate(raw.startDate)) {
      base.startDate = raw.startDate;
    }

    if (raw.progress && typeof raw.progress === 'object') {
      for (const [dayKey, item] of Object.entries(raw.progress)) {
        const dayNum = Number(dayKey);
        if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 49) continue;
        if (!item || typeof item !== 'object') continue;
        const cleanItems = sanitizeAttemptItems(item.lastAttemptItems);
        const rec = {
          passed: Boolean(item.passed),
          bestScore: Math.max(0, Number(item.bestScore) || 0),
          total: Math.max(1, Number(item.total) || 5),
          lastScore: Math.max(0, Number(item.lastScore) || 0),
          lastAnswers: Array.isArray(item.lastAnswers)
            ? item.lastAnswers.map((v) => (Number.isInteger(v) ? v : -1))
            : [],
          completedAt: typeof item.completedAt === 'string' ? item.completedAt : ''
        };
        if (cleanItems) {
          rec.lastAttemptItems = cleanItems;
        }
        base.progress[String(dayNum)] = rec;
      }
    }

    if (raw.mistakes && typeof raw.mistakes === 'object') {
      for (const [qId, item] of Object.entries(raw.mistakes)) {
        if (typeof qId !== 'string' || qId.length > 40) continue;
        if (!item || typeof item !== 'object') continue;
        const dayNum = Number(item.day);
        if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 49) continue;
        base.mistakes[qId] = {
          day: dayNum,
          wrongCount: Math.max(1, Number(item.wrongCount) || 1),
          resolved: Boolean(item.resolved),
          lastWrongAt: typeof item.lastWrongAt === 'string' ? item.lastWrongAt : ''
        };
      }
    }

    if (raw.nonChoice && typeof raw.nonChoice === 'object') {
      for (const [ncId, item] of Object.entries(raw.nonChoice)) {
        if (typeof ncId !== 'string' || ncId.length > 40) continue;
        if (!item || typeof item !== 'object') continue;
        const rawScore = item.selfScore;
        const validScore = Number.isInteger(rawScore) && rawScore >= 0 && rawScore <= 3 ? rawScore : null;
        base.nonChoice[ncId] = {
          answerText: typeof item.answerText === 'string' ? item.answerText.slice(0, MAX_NONCHOICE_LENGTH) : '',
          selfScore: validScore,
          updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : ''
        };
      }
    }

    if (raw.notes && typeof raw.notes === 'object') {
      for (const [dayKey, text] of Object.entries(raw.notes)) {
        const dayNum = Number(dayKey);
        if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > 49) continue;
        if (typeof text !== 'string') continue;
        base.notes[String(dayNum)] = text.slice(0, MAX_NOTE_LENGTH);
      }
    }

    if (Array.isArray(raw.studyDates)) {
      const uniqueDates = new Set(
        raw.studyDates.filter((d) => isValidIsoDate(d))
      );
      base.studyDates = Array.from(uniqueDates).sort();
    }

    if (typeof raw.updatedAt === 'string') {
      base.updatedAt = raw.updatedAt;
    }

    return base;
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createEmptyState();
        saveState(fresh);
        return fresh;
      }
      return sanitizeState(JSON.parse(raw));
    } catch (_err) {
      return createEmptyState();
    }
  }

  function saveState(state) {
    const clean = sanitizeState(state);
    clean.updatedAt = new Date().toISOString();
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function setStartDate(isoDate) {
    if (!isValidIsoDate(isoDate)) return loadState();
    const state = loadState();
    state.startDate = isoDate;
    saveState(state);
    return state;
  }

  function recordQuizAttempt(day, score, total, passScore, attemptItems, wrongQuestionIds) {
    const state = loadState();
    const key = String(day);
    const prev = state.progress[key];
    const nowIso = new Date().toISOString();
    const passedNow = score >= passScore;

    const cleanItems = sanitizeAttemptItems(attemptItems);
    const flatAnswers = cleanItems
      ? cleanItems.map((it) => (it.chosenSlot >= 0 ? it.optionOrder[it.chosenSlot] : -1))
      : [];

    state.progress[key] = {
      passed: Boolean((prev && prev.passed) || passedNow),
      bestScore: Math.max(prev ? prev.bestScore : 0, score),
      lastScore: score,
      total: total,
      lastAnswers: flatAnswers,
      lastAttemptItems: cleanItems || undefined,
      completedAt: nowIso
    };

    // 自動收錄錯題（以原始 question.id 紀錄）
    wrongQuestionIds.forEach((qId) => {
      const existing = state.mistakes[qId];
      state.mistakes[qId] = {
        day: day,
        wrongCount: existing ? existing.wrongCount + 1 : 1,
        resolved: false,
        lastWrongAt: nowIso
      };
    });

    const todayIso = getTodayIso();
    if (!state.studyDates.includes(todayIso)) {
      state.studyDates.push(todayIso);
      state.studyDates.sort();
    }

    saveState(state);
    return state;
  }

  function resolveMistake(qId, resolved) {
    const state = loadState();
    if (state.mistakes[qId]) {
      state.mistakes[qId].resolved = Boolean(resolved);
      saveState(state);
    }
    return state;
  }

  function saveNonChoice(ncId, patch) {
    const state = loadState();
    const prev = state.nonChoice[ncId] || { answerText: '', selfScore: null, updatedAt: '' };
    const next = {
      answerText: typeof patch.answerText === 'string'
        ? patch.answerText.slice(0, MAX_NONCHOICE_LENGTH)
        : prev.answerText,
      selfScore: patch.selfScore !== undefined
        ? (Number.isInteger(patch.selfScore) && patch.selfScore >= 0 && patch.selfScore <= 3 ? patch.selfScore : null)
        : prev.selfScore,
      updatedAt: new Date().toISOString()
    };
    state.nonChoice[ncId] = next;

    const todayIso = getTodayIso();
    if (!state.studyDates.includes(todayIso)) {
      state.studyDates.push(todayIso);
      state.studyDates.sort();
    }

    saveState(state);
    return state;
  }

  function saveNote(day, text) {
    const state = loadState();
    const trimmed = typeof text === 'string' ? text.slice(0, MAX_NOTE_LENGTH) : '';
    if (trimmed.trim() === '') {
      delete state.notes[String(day)];
    } else {
      state.notes[String(day)] = trimmed;
    }
    saveState(state);
    return state;
  }

  function exportJson() {
    const state = loadState();
    return JSON.stringify(state, null, 2);
  }

  function importJson(jsonText) {
    if (typeof jsonText !== 'string' || jsonText.length > 300000) {
      throw new Error('備份檔案格式過大或無效。');
    }
    const parsed = JSON.parse(jsonText);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      throw new Error('備份檔版本不相符，請確認檔案是由本複習網站匯出。');
    }
    const clean = sanitizeState(parsed);
    saveState(clean);
    return clean;
  }

  function resetAll() {
    const fresh = createEmptyState();
    saveState(fresh);
    return fresh;
  }

  window.MathStorage = {
    loadState,
    saveState,
    setStartDate,
    recordQuizAttempt,
    resolveMistake,
    saveNonChoice,
    saveNote,
    exportJson,
    importJson,
    resetAll,
    getTodayIso,
    isValidIsoDate
  };
})();
