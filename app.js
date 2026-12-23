/**
 * Speak口說 — 核心應用程式邏輯
 * 包含：狀態管理、Web Speech API 跟讀與單字比對標色、Gemini API 角色扮演、
 * LocalStorage 學習紀錄與弱點複習本、JSON 備份與無痛清除快取機制。
 */

(() => {
  'use strict';

  const STORAGE_KEY_DATA = 'speak_pwa_data_v1';
  const STORAGE_KEY_API = 'speak_pwa_gemini_api_key';

  const SCENARIOS = (window.SPEAK_DATA && window.SPEAK_DATA.scenarios) || [];

  // 常見英文縮寫與數字對照表（讓語音辨識結果與標準句型自然相容）
  const CONTRACTION_MAP = {
    "i'm": ['i', 'am'],
    "i'd": ['i', 'would'],
    "i've": ['i', 'have'],
    "i'll": ['i', 'will'],
    "don't": ['do', 'not'],
    "doesn't": ['does', 'not'],
    "didn't": ['did', 'not'],
    "isn't": ['is', 'not'],
    "aren't": ['are', 'not'],
    "wasn't": ['was', 'not'],
    "weren't": ['were', 'not'],
    "can't": ['can', 'not'],
    cannot: ['can', 'not'],
    "won't": ['will', 'not'],
    "let's": ['let', 'us'],
    "it's": ['it', 'is'],
    "that's": ['that', 'is'],
    "what's": ['what', 'is'],
    "we're": ['we', 'are'],
    "you're": ['you', 'are'],
    "they're": ['they', 'are']
  };

  const NUMBER_MAP = {
    '1': 'one',
    '2': 'two',
    '3': 'three',
    '4': 'four',
    '5': 'five',
    '6': 'six',
    '7': 'seven',
    '8': 'eight',
    '9': 'nine',
    '10': 'ten'
  };

  // ==================== 預設與持久化狀態 ====================
  const defaultStore = () => ({
    theme: 'light',
    defaultSpeed: 0.85,
    geminiModel: 'gemini-2.5-flash',
    streak: {
      count: 0,
      lastPracticeDate: null
    },
    totalPracticed: 0,
    weakWords: {},
    savedCards: []
  });

  let store = loadStore();

  const runtime = {
    activeTab: 'shadow',
    // 跟讀狀態
    scenarioId: SCENARIOS[0] ? SCENARIOS[0].id : 'airport',
    sentenceIndex: 0,
    customChallenge: null, // { label, en, zh, tip, vocab, sourceCardId }
    currentSpeed: store.defaultSpeed || 0.85,
    lastEvaluation: null,
    isShadowRecording: false,
    shadowRecognition: null,
    // AI 角色扮演狀態
    rpScenarioId: 'restaurant',
    rpRoleId: 'rest-server',
    rpHistory: [], // { role: 'ai'|'user', ... }
    rpLoading: false,
    isRoleplayRecording: false,
    rpRecognition: null,
    // 弱點複習狀態
    reviewType: 'words', // 'words' | 'cards'
    reviewFilter: 'active', // 'active' | 'mastered'
    // 語音資源
    voices: [],
    toastTimer: null
  };

  // ==================== DOM 快取 ====================
  const $ = (id) => document.getElementById(id);

  const dom = {
    metaThemeColor: $('meta-theme-color'),
    streakCount: $('streak-count'),
    quickThemeBtn: $('quick-theme-btn'),
    quickThemeIcon: $('quick-theme-icon'),

    // 導覽與視圖
    navItems: Array.from(document.querySelectorAll('.nav-item')),
    views: {
      shadow: $('view-shadow'),
      roleplay: $('view-roleplay'),
      review: $('view-review'),
      settings: $('view-settings')
    },
    navReviewBadge: $('nav-review-badge'),

    // 跟讀頁
    scenarioStrip: $('shadow-scenario-strip'),
    challengeBanner: $('custom-challenge-banner'),
    challengeLabel: $('custom-challenge-label'),
    exitChallengeBtn: $('exit-challenge-btn'),
    scenarioPill: $('shadow-scenario-pill'),
    prevSentenceBtn: $('prev-sentence-btn'),
    nextSentenceMiniBtn: $('next-sentence-mini-btn'),
    shadowProgress: $('shadow-progress'),
    shadowSentence: $('shadow-sentence'),
    shadowZh: $('shadow-zh'),
    shadowTip: $('shadow-tip'),
    shadowVocab: $('shadow-vocab'),
    shadowResult: $('shadow-result'),
    shadowScoreBadge: $('shadow-score-badge'),
    shadowTapHint: $('shadow-tap-hint'),
    shadowTranscript: $('shadow-transcript'),
    shadowSpeedControl: $('shadow-speed-control'),
    playDemoBtn: $('play-demo-btn'),
    recordShadowBtn: $('record-shadow-btn'),
    recordShadowLabel: $('record-shadow-label'),
    retryShadowBtn: $('retry-shadow-btn'),
    nextSentenceBtn: $('next-sentence-btn'),
    manualShadowInput: $('manual-shadow-input'),
    manualShadowSubmit: $('manual-shadow-submit'),

    // AI 角色扮演頁
    rpScenarioSelect: $('rp-scenario-select'),
    rpRoleSelect: $('rp-role-select'),
    rpSettingDesc: $('rp-setting-desc'),
    rpResetBtn: $('rp-reset-btn'),
    rpApiKeyNotice: $('rp-apikey-notice'),
    gotoSettingsKeyBtn: $('goto-settings-key-btn'),
    rpDemoPreviewBtn: $('rp-demo-preview-btn'),
    chatMessages: $('chat-messages'),
    rpQuickHints: $('rp-quick-hints'),
    roleplayForm: $('roleplay-form'),
    roleplayMicBtn: $('roleplay-mic-btn'),
    roleplayMicIcon: $('roleplay-mic-icon'),
    roleplayInput: $('roleplay-input'),
    roleplaySendBtn: $('roleplay-send-btn'),

    // 弱點本頁
    statStreak: $('stat-streak'),
    statPracticed: $('stat-practiced'),
    statWeakTotal: $('stat-weak-total'),
    reviewTypeTabs: $('review-type-tabs'),
    reviewStatusFilter: $('review-status-filter'),
    countWeakWords: $('count-weak-words'),
    countSavedCards: $('count-saved-cards'),
    reviewList: $('review-list'),

    // 設定頁
    apiKeyStatus: $('api-key-status'),
    settingsApiKey: $('settings-api-key'),
    toggleKeyVisibilityBtn: $('toggle-key-visibility-btn'),
    settingsGeminiModel: $('settings-gemini-model'),
    saveApiKeyBtn: $('save-api-key-btn'),
    clearApiKeyBtn: $('clear-api-key-btn'),
    settingsThemeControl: $('settings-theme-control'),
    settingsSpeedControl: $('settings-speed-control'),
    exportJsonBtn: $('export-json-btn'),
    importJsonTriggerBtn: $('import-json-trigger-btn'),
    importJsonInput: $('import-json-input'),
    clearCacheBtn: $('clear-cache-btn'),

    toast: $('app-toast')
  };

  // ==================== 資料讀寫與 Streak ====================
  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_DATA);
      if (!raw) return defaultStore();
      const parsed = JSON.parse(raw);
      return {
        ...defaultStore(),
        ...parsed,
        streak: {
          ...defaultStore().streak,
          ...(parsed.streak || {})
        },
        weakWords: parsed.weakWords && typeof parsed.weakWords === 'object' ? parsed.weakWords : {},
        savedCards: Array.isArray(parsed.savedCards) ? parsed.savedCards : []
      };
    } catch {
      return defaultStore();
    }
  }

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(store));
    } catch {
      showToast('本機儲存空間不足，無法寫入紀錄');
    }
  }

  function getApiKey() {
    try {
      return (localStorage.getItem(STORAGE_KEY_API) || '').trim();
    } catch {
      return '';
    }
  }

  function setApiKey(value) {
    try {
      const cleaned = value.trim();
      if (cleaned) {
        localStorage.setItem(STORAGE_KEY_API, cleaned);
      } else {
        localStorage.removeItem(STORAGE_KEY_API);
      }
    } catch {
      showToast('無法儲存 API Key，請檢查瀏覽器儲存權限');
    }
  }

  function getLocalDateStr(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function recordDailyPractice() {
    const today = getLocalDateStr();
    const last = store.streak.lastPracticeDate;

    if (last !== today) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = getLocalDateStr(yesterday);

      if (last === yesterdayStr) {
        store.streak.count = (store.streak.count || 0) + 1;
      } else {
        store.streak.count = 1;
      }
      store.streak.lastPracticeDate = today;
    }

    store.totalPracticed = (store.totalPracticed || 0) + 1;
    saveStore();
    renderStatsAndBadges();
  }

  // ==================== 通用工具 ====================
  function showToast(message, duration = 2600) {
    if (!dom.toast) return;
    dom.toast.textContent = message;
    dom.toast.classList.remove('hidden');
    clearTimeout(runtime.toastTimer);
    runtime.toastTimer = setTimeout(() => {
      dom.toast.classList.add('hidden');
    }, duration);
  }

  function getScenarioById(id) {
    return SCENARIOS.find((s) => s.id === id) || SCENARIOS[0];
  }

  function getCurrentSentence() {
    if (runtime.customChallenge) {
      return runtime.customChallenge;
    }
    const scenario = getScenarioById(runtime.scenarioId);
    const list = scenario ? scenario.sentences : [];
    const safeIdx = Math.max(0, Math.min(runtime.sentenceIndex, list.length - 1));
    runtime.sentenceIndex = safeIdx;
    return list[safeIdx];
  }

  // ==================== 主題與語速 ====================
  function applyTheme(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    store.theme = resolved;
    document.documentElement.setAttribute('data-theme', resolved);
    if (dom.quickThemeIcon) {
      dom.quickThemeIcon.textContent = resolved === 'dark' ? '☀️' : '🌙';
    }
    if (dom.metaThemeColor) {
      dom.metaThemeColor.setAttribute('content', resolved === 'dark' ? '#0D1117' : '#4F46E5');
    }

    // 同步設定頁按鈕
    dom.settingsThemeControl.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeChoice === resolved);
    });
    saveStore();
  }

  function setSpeed(speed, saveAsDefault = false) {
    const valid = [0.7, 0.85, 1].includes(Number(speed)) ? Number(speed) : 0.85;
    runtime.currentSpeed = valid;

    dom.shadowSpeedControl.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.speed) === valid);
    });

    if (saveAsDefault) {
      store.defaultSpeed = valid;
      saveStore();
      dom.settingsSpeedControl.querySelectorAll('.seg-btn').forEach((btn) => {
        btn.classList.toggle('active', Number(btn.dataset.defaultSpeed) === valid);
      });
    }
  }

  // ==================== Web Speech API：發音示範 (TTS) ====================
  function initVoices() {
    if (!('speechSynthesis' in window)) return;
    const load = () => {
      runtime.voices = window.speechSynthesis.getVoices() || [];
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
  }

  function pickEnglishVoice() {
    if (!runtime.voices.length && 'speechSynthesis' in window) {
      runtime.voices = window.speechSynthesis.getVoices() || [];
    }
    return (
      runtime.voices.find((v) => /en[-_]US/i.test(v.lang) && /google|samantha|natural|alex/i.test(v.name)) ||
      runtime.voices.find((v) => /en[-_]US/i.test(v.lang)) ||
      runtime.voices.find((v) => /^en/i.test(v.lang)) ||
      null
    );
  }

  function speakText(text, rate = runtime.currentSpeed, onEnd = null) {
    if (!('speechSynthesis' in window)) {
      showToast('此瀏覽器不支援語音合成功能');
      return;
    }
    if (!text) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1;

    const voice = pickEnglishVoice();
    if (voice) utterance.voice = voice;

    if (typeof onEnd === 'function') {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }

    window.speechSynthesis.speak(utterance);
  }

  // ==================== 英文單字正規化與跟讀比對演算法 ====================
  function cleanWord(raw) {
    return raw
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[^a-z0-9'-]/g, '')
      .replace(/^['-]+|['-]+$/g, '');
  }

  function expandToUnits(rawToken) {
    const cleaned = cleanWord(rawToken);
    if (!cleaned) return [];
    if (CONTRACTION_MAP[cleaned]) return CONTRACTION_MAP[cleaned];
    if (NUMBER_MAP[cleaned]) return [NUMBER_MAP[cleaned]];
    if (cleaned.includes('-')) {
      return cleaned
        .split('-')
        .filter(Boolean)
        .flatMap((part) => (NUMBER_MAP[part] ? [NUMBER_MAP[part]] : [part]));
    }
    return [cleaned];
  }

  function tokenizeTranscript(transcript) {
    return transcript
      .trim()
      .split(/\s+/)
      .flatMap((tok) => expandToUnits(tok))
      .filter(Boolean);
  }

  /**
   * 逐字比對目標句與辨識文字：
   * 使用最長公共子序列（LCS）避免漏唸一個字導致後面整句變灰。
   */
  function evaluateShadowing(targetSentence, spokenTranscript) {
    const displayTokens = targetSentence.trim().split(/\s+/);
    const spokenUnits = tokenizeTranscript(spokenTranscript);

    // 展開目標單字成可比對單元，並記住每個單元屬於哪個顯示詞索引
    const targetUnits = [];
    displayTokens.forEach((raw, idx) => {
      const units = expandToUnits(raw);
      units.forEach((u) => targetUnits.push({ unit: u, tokenIndex: idx }));
    });

    // LCS 動態規劃
    const m = targetUnits.length;
    const n = spokenUnits.length;
    const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));

    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (targetUnits[i].unit === spokenUnits[j]) {
          dp[i][j] = dp[i + 1][j + 1] + 1;
        } else {
          dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
        }
      }
    }

    // 回溯找出所有配對成功的目標單元
    const matchedUnitIndices = new Set();
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (targetUnits[i].unit === spokenUnits[j]) {
        matchedUnitIndices.add(i);
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        i++;
      } else {
        j++;
      }
    }

    // 彙整回每個目標單字
    const results = displayTokens.map((raw, idx) => {
      const relatedUnitPositions = [];
      targetUnits.forEach((tu, pos) => {
        if (tu.tokenIndex === idx) relatedUnitPositions.push(pos);
      });
      const matched =
        relatedUnitPositions.length > 0 &&
        relatedUnitPositions.every((pos) => matchedUnitIndices.has(pos));

      return {
        raw,
        clean: cleanWord(raw),
        matched
      };
    });

    const matchedCount = results.filter((r) => r.matched).length;
    const score = results.length ? Math.round((matchedCount / results.length) * 100) : 0;

    return {
      score,
      transcript: spokenTranscript,
      tokens: results
    };
  }

  function recordWeakWordsFromEvaluation(evaluation, sentence) {
    const missed = evaluation.tokens.filter((t) => !t.matched && t.clean && t.clean.length >= 2);
    if (!missed.length) return;

    const now = Date.now();
    missed.forEach((item) => {
      const key = item.clean;
      const existing = store.weakWords[key];
      store.weakWords[key] = {
        word: key,
        displayWord: item.raw.replace(/[.,!?;:"()]/g, ''),
        count: existing ? existing.count + 1 : 1,
        sentenceId: sentence.id || null,
        sentenceEn: sentence.en,
        sentenceZh: sentence.zh || '',
        scenarioId: runtime.customChallenge ? 'custom' : runtime.scenarioId,
        lastMissedAt: now,
        mastered: false
      };
    });

    saveStore();
    renderStatsAndBadges();
  }

  // ==================== 1. 逐句跟讀頁渲染與互動 ====================
  function renderScenarioStrip() {
    dom.scenarioStrip.innerHTML = '';
    SCENARIOS.forEach((sc) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `scenario-chip${!runtime.customChallenge && sc.id === runtime.scenarioId ? ' active' : ''}`;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(!runtime.customChallenge && sc.id === runtime.scenarioId));
      btn.textContent = `${sc.icon} ${sc.shortTitle}`;
      btn.addEventListener('click', () => {
        stopShadowRecording();
        runtime.customChallenge = null;
        runtime.scenarioId = sc.id;
        runtime.sentenceIndex = 0;
        runtime.lastEvaluation = null;
        renderScenarioStrip();
        renderShadowCard();
      });
      dom.scenarioStrip.appendChild(btn);
    });
  }

  function renderShadowCard() {
    const sentence = getCurrentSentence();
    if (!sentence) return;

    if (runtime.customChallenge) {
      dom.challengeBanner.classList.remove('hidden');
      dom.challengeLabel.textContent = runtime.customChallenge.label || '正在重新挑戰弱點句';
      dom.scenarioPill.textContent = '🎯 弱點重新挑戰';
      dom.shadowProgress.textContent = '挑戰中';
      dom.prevSentenceBtn.disabled = true;
      dom.nextSentenceMiniBtn.disabled = true;
    } else {
      const scenario = getScenarioById(runtime.scenarioId);
      dom.challengeBanner.classList.add('hidden');
      dom.scenarioPill.textContent = `${scenario.icon} ${scenario.title}`;
      dom.shadowProgress.textContent = `${runtime.sentenceIndex + 1} / ${scenario.sentences.length}`;
      dom.prevSentenceBtn.disabled = false;
      dom.nextSentenceMiniBtn.disabled = false;
    }

    // 渲染目標句每個單字為可點擊發音元素
    dom.shadowSentence.innerHTML = '';
    const tokens = runtime.lastEvaluation
      ? runtime.lastEvaluation.tokens
      : sentence.en
          .trim()
          .split(/\s+/)
          .map((raw) => ({ raw, clean: cleanWord(raw), matched: null }));

    tokens.forEach((tok) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'word-token';
      if (tok.matched === true) btn.classList.add('word-correct');
      if (tok.matched === false) btn.classList.add('word-missed');
      btn.textContent = tok.raw;
      btn.title = tok.matched === false ? '點擊單獨聆聽這個單字的發音' : '點擊聽單字發音';

      btn.addEventListener('click', () => {
        const speakWord = tok.clean || tok.raw;
        btn.classList.add('word-speaking');
        speakText(speakWord, Math.min(runtime.currentSpeed, 0.85), () => {
          btn.classList.remove('word-speaking');
        });
        showToast(`示範單字：${tok.raw.replace(/[.,!?;:]/g, '')}`, 1500);
      });

      dom.shadowSentence.appendChild(btn);
    });

    dom.shadowZh.textContent = sentence.zh || '';
    dom.shadowTip.textContent = sentence.tip || '自然放慢語速、留意句尾語調與重音位置。';

    // 詞彙筆記
    dom.shadowVocab.innerHTML = '';
    const vocabList = sentence.vocab || [];
    dom.shadowVocab.classList.toggle('hidden', vocabList.length === 0);
    vocabList.forEach((v) => {
      const row = document.createElement('div');
      row.className = 'vocab-item';
      const term = document.createElement('span');
      term.className = 'vocab-term';
      term.textContent = v.term;
      const meaning = document.createElement('span');
      meaning.className = 'vocab-meaning';
      meaning.textContent = v.meaning;
      row.append(term, meaning);
      dom.shadowVocab.appendChild(row);
    });

    // 辨識結果回饋區
    if (runtime.lastEvaluation) {
      const { score, transcript, tokens: evalTokens } = runtime.lastEvaluation;
      const missedCount = evalTokens.filter((t) => !t.matched).length;
      dom.shadowResult.classList.remove('hidden');
      dom.shadowScoreBadge.textContent =
        score >= 85 ? `${score}% 很棒！達標` : `${score}% 再練一次`;
      dom.shadowScoreBadge.classList.toggle('needs-work', score < 85);
      dom.shadowTapHint.textContent =
        missedCount > 0
          ? `共 ${missedCount} 個灰色字，點擊可單獨聽發音`
          : '全句發音都辨識成功！';
      dom.shadowTranscript.textContent = transcript || '（未辨識到語音）';
    } else {
      dom.shadowResult.classList.add('hidden');
    }
  }

  function applyShadowEvaluation(spokenText) {
    const sentence = getCurrentSentence();
    if (!sentence || !spokenText.trim()) {
      showToast('沒有偵測到英文內容，請再試一次');
      return;
    }

    const evaluation = evaluateShadowing(sentence.en, spokenText.trim());
    runtime.lastEvaluation = evaluation;
    recordDailyPractice();
    recordWeakWordsFromEvaluation(evaluation, sentence);
    renderShadowCard();

    if (evaluation.score === 100) {
      showToast('太棒了！全部單字都唸對了 🎉');
    } else {
      showToast('比對完成！點灰色單字可聽示範，已自動收錄弱點本');
    }
  }

  function getSpeechRecognitionCtor() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function stopShadowRecording() {
    if (runtime.shadowRecognition) {
      try {
        runtime.shadowRecognition.stop();
      } catch {
        // ignore
      }
    }
    runtime.isShadowRecording = false;
    dom.recordShadowBtn.classList.remove('recording');
    dom.recordShadowLabel.textContent = '開始跟讀';
  }

  function toggleShadowRecording() {
    if (runtime.isShadowRecording) {
      stopShadowRecording();
      return;
    }

    const SpeechRec = getSpeechRecognitionCtor();
    if (!SpeechRec) {
      showToast('此瀏覽器不支援語音辨識，請改用 Chrome 或下方文字模擬比對', 3400);
      const details = $('manual-fallback-details');
      if (details) details.open = true;
      return;
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    let finalTranscript = '';
    let interimTranscript = '';

    recognition.onstart = () => {
      runtime.isShadowRecording = true;
      dom.recordShadowBtn.classList.add('recording');
      dom.recordShadowLabel.textContent = '聆聽中…點此停止';
    };

    recognition.onresult = (event) => {
      interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) {
          finalTranscript += `${res[0].transcript} `;
        } else {
          interimTranscript += res[0].transcript;
        }
      }
      const liveText = (finalTranscript + interimTranscript).trim();
      if (liveText) {
        dom.shadowResult.classList.remove('hidden');
        dom.shadowScoreBadge.textContent = '即時收音中…';
        dom.shadowScoreBadge.classList.add('needs-work');
        dom.shadowTranscript.textContent = liveText;
      }
    };

    recognition.onerror = (event) => {
      stopShadowRecording();
      if (event.error === 'not-allowed') {
        showToast('麥克風權限被拒，請在瀏覽器網址列允許麥克風存取', 3500);
      } else if (event.error === 'no-speech') {
        showToast('沒有聽到聲音，請靠近麥克風再試一次');
      } else {
        showToast(`語音辨識中斷（${event.error}），可再試一次`);
      }
    };

    recognition.onend = () => {
      const captured = (finalTranscript || interimTranscript).trim();
      runtime.isShadowRecording = false;
      runtime.shadowRecognition = null;
      dom.recordShadowBtn.classList.remove('recording');
      dom.recordShadowLabel.textContent = '開始跟讀';

      if (captured) {
        applyShadowEvaluation(captured);
      }
    };

    runtime.shadowRecognition = recognition;
    try {
      recognition.start();
    } catch {
      stopShadowRecording();
      showToast('無法啟動麥克風收音，請稍後再試');
    }
  }

  function stepSentence(delta) {
    stopShadowRecording();
    if (runtime.customChallenge) {
      runtime.customChallenge = null;
      renderScenarioStrip();
    }
    const scenario = getScenarioById(runtime.scenarioId);
    const total = scenario.sentences.length;
    runtime.sentenceIndex = (runtime.sentenceIndex + delta + total) % total;
    runtime.lastEvaluation = null;
    renderShadowCard();
  }

  // ==================== 2. AI 角色扮演頁（Gemini API） ====================
  function initRoleplaySelectors() {
    dom.rpScenarioSelect.innerHTML = '';
    SCENARIOS.forEach((sc) => {
      const opt = document.createElement('option');
      opt.value = sc.id;
      opt.textContent = `${sc.icon} ${sc.title}`;
      dom.rpScenarioSelect.appendChild(opt);
    });
    dom.rpScenarioSelect.value = runtime.rpScenarioId;
    populateRoleSelect();
  }

  function populateRoleSelect() {
    const sc = getScenarioById(runtime.rpScenarioId);
    dom.rpRoleSelect.innerHTML = '';
    sc.roles.forEach((r) => {
      const opt = document.createElement('option');
      opt.value = r.id;
      opt.textContent = r.aiRole;
      dom.rpRoleSelect.appendChild(opt);
    });
    if (!sc.roles.some((r) => r.id === runtime.rpRoleId)) {
      runtime.rpRoleId = sc.roles[0].id;
    }
    dom.rpRoleSelect.value = runtime.rpRoleId;
    resetRoleplayConversation();
  }

  function getActiveRole() {
    const sc = getScenarioById(runtime.rpScenarioId);
    return sc.roles.find((r) => r.id === runtime.rpRoleId) || sc.roles[0];
  }

  function resetRoleplayConversation() {
    const role = getActiveRole();
    dom.rpSettingDesc.textContent = `情境：${role.settingZh}`;
    runtime.rpHistory = [
      {
        id: `starter-${Date.now()}`,
        role: 'ai',
        replyEn: role.starterEn,
        replyZh: role.starterZh,
        showZh: false,
        coach: null
      }
    ];
    renderRoleplayHints(role.quickHints || []);
    renderRoleplayNotice();
    renderChatMessages();
  }

  function renderRoleplayNotice() {
    const hasKey = Boolean(getApiKey());
    dom.rpApiKeyNotice.classList.toggle('hidden', hasKey);
  }

  function renderRoleplayHints(hints) {
    dom.rpQuickHints.innerHTML = '';
    hints.forEach((hint) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hint-chip';
      btn.textContent = `💡 ${hint}`;
      btn.addEventListener('click', () => {
        dom.roleplayInput.value = hint;
        dom.roleplayInput.focus();
      });
      dom.rpQuickHints.appendChild(btn);
    });
  }

  function isCardSaved(nativeText) {
    return store.savedCards.some(
      (c) => c.native.trim().toLowerCase() === nativeText.trim().toLowerCase()
    );
  }

  function toggleSaveCoachCard(coach) {
    const idx = store.savedCards.findIndex(
      (c) => c.native.trim().toLowerCase() === coach.native.trim().toLowerCase()
    );
    if (idx >= 0) {
      store.savedCards.splice(idx, 1);
      saveStore();
      renderStatsAndBadges();
      showToast('已取消收藏此句型');
      return false;
    }

    store.savedCards.unshift({
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      original: coach.original || '',
      native: coach.native,
      issue: coach.issue || '母語者道地表達',
      tipZh: coach.tipZh || '',
      scenarioId: runtime.rpScenarioId,
      createdAt: Date.now(),
      mastered: false
    });
    saveStore();
    renderStatsAndBadges();
    showToast('已收藏到「弱點本 → 收藏優化句」✨');
    return true;
  }

  function renderChatMessages() {
    dom.chatMessages.innerHTML = '';
    const role = getActiveRole();

    runtime.rpHistory.forEach((msg) => {
      const turn = document.createElement('div');
      turn.className = `chat-turn ${msg.role}`;

      if (msg.role === 'user') {
        const bubble = document.createElement('div');
        bubble.className = 'bubble bubble-user';
        bubble.textContent = msg.text;
        turn.appendChild(bubble);
      } else {
        // (A) 【自然接話】
        const bubble = document.createElement('div');
        bubble.className = 'bubble bubble-ai';

        const tag = document.createElement('span');
        tag.className = 'bubble-tag';
        tag.textContent = `【自然接話】${role.aiRole}`;

        const enP = document.createElement('p');
        enP.className = 'bubble-en';
        enP.textContent = msg.replyEn;

        const zhP = document.createElement('p');
        zhP.className = `bubble-zh${msg.showZh ? '' : ' hidden'}`;
        zhP.textContent = msg.replyZh || '';

        const actions = document.createElement('div');
        actions.className = 'bubble-actions';

        const speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'chip-action';
        speakBtn.textContent = '🔊 朗讀';
        speakBtn.addEventListener('click', () => speakText(msg.replyEn, runtime.currentSpeed));

        actions.appendChild(speakBtn);

        if (msg.replyZh) {
          const zhBtn = document.createElement('button');
          zhBtn.type = 'button';
          zhBtn.className = 'chip-action';
          zhBtn.textContent = msg.showZh ? '隱藏翻譯' : '看中文翻譯';
          zhBtn.addEventListener('click', () => {
            msg.showZh = !msg.showZh;
            zhP.classList.toggle('hidden', !msg.showZh);
            zhBtn.textContent = msg.showZh ? '隱藏翻譯' : '看中文翻譯';
          });
          actions.appendChild(zhBtn);
        }

        bubble.append(tag, enP, zhP, actions);
        turn.appendChild(bubble);

        // (B) 【TOEIC 600 優化小卡】
        if (msg.coach && msg.coach.native) {
          const coachCard = document.createElement('div');
          coachCard.className = 'coach-card';

          const head = document.createElement('div');
          head.className = 'coach-head';

          const title = document.createElement('span');
          title.className = 'coach-title';
          title.textContent = '✨ TOEIC 600 優化小卡';

          const issue = document.createElement('span');
          issue.className = 'coach-issue';
          issue.textContent = msg.coach.issue || '更道地說法';

          head.append(title, issue);

          const compare = document.createElement('div');
          compare.className = 'coach-compare';

          if (msg.coach.original) {
            const orig = document.createElement('p');
            orig.className = 'coach-original';
            orig.textContent = msg.coach.original;
            compare.appendChild(orig);
          }

          const nativeP = document.createElement('p');
          nativeP.className = 'coach-native';
          nativeP.textContent = msg.coach.native;
          compare.appendChild(nativeP);

          const tip = document.createElement('p');
          tip.className = 'coach-tip';
          tip.textContent = msg.coach.tipZh || '';

          const cardActions = document.createElement('div');
          cardActions.className = 'bubble-actions';

          const listenNativeBtn = document.createElement('button');
          listenNativeBtn.type = 'button';
          listenNativeBtn.className = 'chip-action';
          listenNativeBtn.textContent = '🔊 聽道地說法';
          listenNativeBtn.addEventListener('click', () =>
            speakText(msg.coach.native, runtime.currentSpeed)
          );

          const saved = isCardSaved(msg.coach.native);
          const saveBtn = document.createElement('button');
          saveBtn.type = 'button';
          saveBtn.className = `chip-action${saved ? ' saved' : ''}`;
          saveBtn.textContent = saved ? '★ 已收藏弱點本' : '☆ 收藏到弱點本';
          saveBtn.addEventListener('click', () => {
            const nowSaved = toggleSaveCoachCard(msg.coach);
            saveBtn.classList.toggle('saved', nowSaved);
            saveBtn.textContent = nowSaved ? '★ 已收藏弱點本' : '☆ 收藏到弱點本';
          });

          cardActions.append(listenNativeBtn, saveBtn);
          coachCard.append(head, compare, tip, cardActions);
          turn.appendChild(coachCard);
        }
      }

      dom.chatMessages.appendChild(turn);
    });

    if (runtime.rpLoading) {
      const typing = document.createElement('div');
      typing.className = 'typing-indicator';
      typing.textContent = `${role.aiRole} 正在思考回覆與優化建議…`;
      dom.chatMessages.appendChild(typing);
    }

    // 捲動至最新訊息
    dom.chatMessages.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }

  function parseGeminiJsonResponse(rawText) {
    const trimmed = (rawText || '').trim();
    const cleaned = trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    try {
      const obj = JSON.parse(cleaned);
      return {
        replyEn: obj.reply_en || obj.reply || 'That sounds good! Could you tell me a bit more?',
        replyZh: obj.reply_zh || '',
        coach: {
          issue: obj.coach_issue || '更自然的口語說法',
          original: obj.coach_original || '',
          native: obj.coach_native || '',
          tipZh: obj.coach_tip_zh || ''
        }
      };
    } catch {
      return {
        replyEn: cleaned || 'Got it! What else would you like to try today?',
        replyZh: '',
        coach: null
      };
    }
  }

  async function sendRoleplayMessage(userText) {
    const cleaned = userText.trim();
    if (!cleaned || runtime.rpLoading) return;

    const apiKey = getApiKey();
    if (!apiKey) {
      renderRoleplayNotice();
      dom.rpApiKeyNotice.scrollIntoView({ behavior: 'smooth', block: 'center' });
      showToast('請先至「設定」頁填入 Gemini API Key，即可開始 AI 角色扮演', 3200);
      return;
    }

    runtime.rpHistory.push({
      id: `user-${Date.now()}`,
      role: 'user',
      text: cleaned
    });
    dom.roleplayInput.value = '';
    runtime.rpLoading = true;
    dom.roleplaySendBtn.disabled = true;
    renderChatMessages();

    const scenario = getScenarioById(runtime.rpScenarioId);
    const role = getActiveRole();

    const systemPrompt = [
      `你是「Speak口說」的英文情境角色扮演夥伴，目前扮演「${role.aiRole} (${role.aiRoleEn})」，情境是「${scenario.title}：${role.settingZh}」，使用者扮演「${role.userRole}」。`,
      '使用者英文程度為 TOEIC 600 (B1)。請用 1～2 句簡短自然的口語英文回覆，每次只問 1 個問題保持對話流暢。',
      '你必須嚴格只回傳一個合法 JSON 物件，不要加任何額外文字或 Markdown，欄位如下：',
      '{',
      '  "reply_en": "【自然接話】友善、道地、略帶幽默感的 1～2 句簡短口語英文，且只問 1 個問題",',
      '  "reply_zh": "上述 reply_en 的自然繁體中文翻譯",',
      '  "coach_issue": "【TOEIC 600 優化小卡】只挑出 1 個最值得修正的重點標籤（6字內，勿堆砌文法術語）",',
      '  "coach_original": "使用者剛剛這句話中可優化的原句",',
      '  "coach_native": "1 句更道地的母語者口語說法（保持 B1 簡單好記）",',
      '  "coach_tip_zh": "用 1～2 句白話繁體中文說明為什麼這樣說更自然（避免過多文法專有名詞）"',
      '}'
    ].join('\n');

    // 取最近 8 則對話當上下文
    const recent = runtime.rpHistory.slice(-8).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.role === 'user' ? m.text : m.replyEn }]
    }));

    const model = store.geminiModel || 'gemini-2.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: recent,
          generationConfig: {
            temperature: 0.75,
            responseMimeType: 'application/json'
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const errMsg = errData?.error?.message || `HTTP ${response.status}`;
        throw new Error(errMsg);
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const parsed = parseGeminiJsonResponse(rawText);

      runtime.rpHistory.push({
        id: `ai-${Date.now()}`,
        role: 'ai',
        replyEn: parsed.replyEn,
        replyZh: parsed.replyZh,
        showZh: false,
        coach: parsed.coach
      });

      recordDailyPractice();
      speakText(parsed.replyEn, runtime.currentSpeed);
    } catch (err) {
      runtime.rpHistory.push({
        id: `err-${Date.now()}`,
        role: 'ai',
        replyEn: 'Oops, I had trouble reaching Gemini. Please check your API Key or network in Settings.',
        replyZh: `連線發生問題（${err.message}）。請到「設定」確認 API Key 與網路狀態。`,
        showZh: true,
        coach: null
      });
      showToast('Gemini API 呼叫失敗，請檢查設定頁的金鑰或模型', 3400);
    } finally {
      runtime.rpLoading = false;
      dom.roleplaySendBtn.disabled = false;
      renderChatMessages();
    }
  }

  function insertDemoPreviewTurn() {
    runtime.rpHistory.push(
      {
        id: `demo-u-${Date.now()}`,
        role: 'user',
        text: 'I no eat beef. Give me chicken pasta.'
      },
      {
        id: `demo-a-${Date.now()}`,
        role: 'ai',
        replyEn: "No beef at all—got it! Our creamy garlic chicken pasta is super popular, would you like to try that?",
        replyZh: '完全不加牛肉，沒問題！我們的蒜香奶油雞肉義大利麵超受歡迎，你想試試看嗎？',
        showZh: false,
        coach: {
          issue: '更禮貌道地的點餐語氣',
          original: 'I no eat beef. Give me chicken pasta.',
          native: "I don't eat beef. Could I get the chicken pasta, please?",
          tipZh: '表達忌口直接說 "I don\'t eat beef" 最清楚；點餐把 "Give me" 換成 "Could I get..." 聽起來瞬間禮貌又有母語感！'
        }
      }
    );
    renderChatMessages();
    showToast('已載入雙區塊示範回覆，點「收藏到弱點本」可立即體驗！');
  }

  function toggleRoleplayVoiceInput() {
    if (runtime.isRoleplayRecording) {
      try {
        runtime.rpRecognition?.stop();
      } catch {
        // ignore
      }
      runtime.isRoleplayRecording = false;
      dom.roleplayMicBtn.classList.remove('recording');
      return;
    }

    const SpeechRec = getSpeechRecognitionCtor();
    if (!SpeechRec) {
      showToast('此瀏覽器不支援語音輸入，請直接手動打字回覆');
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;

    let finalStr = '';
    recognition.onstart = () => {
      runtime.isRoleplayRecording = true;
      dom.roleplayMicBtn.classList.add('recording');
      showToast('請說出英文回覆…', 1800);
    };

    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalStr += `${event.results[i].transcript} `;
        } else {
          interim += event.results[i].transcript;
        }
      }
      dom.roleplayInput.value = (finalStr + interim).trim();
    };

    recognition.onerror = () => {
      runtime.isRoleplayRecording = false;
      dom.roleplayMicBtn.classList.remove('recording');
      showToast('語音輸入中斷，可改用手動輸入');
    };

    recognition.onend = () => {
      runtime.isRoleplayRecording = false;
      dom.roleplayMicBtn.classList.remove('recording');
      runtime.rpRecognition = null;
      dom.roleplayInput.focus();
    };

    runtime.rpRecognition = recognition;
    recognition.start();
  }

  // ==================== 3. 智慧弱點複習本 ====================
  function renderStatsAndBadges() {
    const activeWords = Object.values(store.weakWords).filter((w) => !w.mastered);
    const activeCards = store.savedCards.filter((c) => !c.mastered);
    const totalActiveWeak = activeWords.length + activeCards.length;

    dom.streakCount.textContent = String(store.streak.count || 0);
    dom.statStreak.textContent = String(store.streak.count || 0);
    dom.statPracticed.textContent = String(store.totalPracticed || 0);
    dom.statWeakTotal.textContent = String(totalActiveWeak);

    dom.countWeakWords.textContent = String(activeWords.length);
    dom.countSavedCards.textContent = String(activeCards.length);

    if (totalActiveWeak > 0) {
      dom.navReviewBadge.textContent = totalActiveWeak > 99 ? '99+' : String(totalActiveWeak);
      dom.navReviewBadge.classList.remove('hidden');
    } else {
      dom.navReviewBadge.classList.add('hidden');
    }
  }

  function launchChallengeFromWeakWord(item) {
    // 優先導回原始主題句子；若來源不在題庫則以挑戰模式載入
    let found = false;
    if (item.sentenceId) {
      for (const sc of SCENARIOS) {
        const idx = sc.sentences.findIndex((s) => s.id === item.sentenceId);
        if (idx >= 0) {
          runtime.customChallenge = null;
          runtime.scenarioId = sc.id;
          runtime.sentenceIndex = idx;
          found = true;
          break;
        }
      }
    }

    if (!found) {
      runtime.customChallenge = {
        label: `弱點單字：${item.displayWord || item.word}`,
        en: item.sentenceEn || item.displayWord || item.word,
        zh: item.sentenceZh || '針對卡關發音單字重新挑戰',
        tip: `特別留意「${item.displayWord || item.word}」的發音清晰度`,
        vocab: []
      };
    }

    runtime.lastEvaluation = null;
    switchTab('shadow');
    renderScenarioStrip();
    renderShadowCard();
    showToast(`開始重新挑戰「${item.displayWord || item.word}」！`);
  }

  function launchChallengeFromSavedCard(card) {
    runtime.customChallenge = {
      label: card.issue || '收藏優化句型挑戰',
      en: card.native,
      zh: card.tipZh || '來自 AI 角色扮演的道地說法',
      tip: card.original ? `原本說法：${card.original}` : '跟著示範 0.85x 語速唸出自然語氣',
      vocab: []
    };
    runtime.lastEvaluation = null;
    switchTab('shadow');
    renderScenarioStrip();
    renderShadowCard();
    showToast('已帶入收藏優化句，按下「開始跟讀」挑戰！');
  }

  function renderReviewList() {
    renderStatsAndBadges();
    dom.reviewList.innerHTML = '';

    const showMastered = runtime.reviewFilter === 'mastered';

    if (runtime.reviewType === 'words') {
      const list = Object.values(store.weakWords)
        .filter((w) => Boolean(w.mastered) === showMastered)
        .sort((a, b) => b.count - a.count || b.lastMissedAt - a.lastMissedAt);

      if (!list.length) {
        dom.reviewList.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">${showMastered ? '🏆' : '🌱'}</div>
            <p class="empty-title">${showMastered ? '還沒有標記為已熟練的單字' : '目前沒有待加強的發音單字'}</p>
            <p class="empty-desc">${
              showMastered
                ? '完成挑戰後按下「標記已熟練」，這裡就會記錄你的進步！'
                : '到「跟讀」頁練習幾句，未辨識出的灰色單字會自動收錄在這裡。'
            }</p>
          </div>`;
        return;
      }

      list.forEach((item) => {
        const card = document.createElement('article');
        card.className = 'review-item';

        const head = document.createElement('div');
        head.className = 'review-item-head';

        const wordTitle = document.createElement('span');
        wordTitle.className = 'weak-word-title';
        wordTitle.textContent = item.displayWord || item.word;

        const badge = document.createElement('span');
        badge.className = `miss-badge${item.mastered ? ' mastered' : ''}`;
        badge.textContent = item.mastered ? '已熟練 ✓' : `卡關 ${item.count} 次`;

        head.append(wordTitle, badge);

        const ctx = document.createElement('p');
        ctx.className = 'review-context';
        ctx.textContent = item.sentenceEn ? `例句：${item.sentenceEn}` : '';

        const actions = document.createElement('div');
        actions.className = 'review-actions';

        const speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'btn btn-secondary btn-sm';
        speakBtn.textContent = '🔊 聽發音';
        speakBtn.addEventListener('click', () =>
          speakText(item.displayWord || item.word, Math.min(runtime.currentSpeed, 0.85))
        );

        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'btn btn-primary btn-sm';
        retryBtn.textContent = '🎯 一鍵重新挑戰';
        retryBtn.addEventListener('click', () => launchChallengeFromWeakWord(item));

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = `btn btn-sm ${item.mastered ? 'btn-ghost' : 'btn-mint'}`;
        toggleBtn.textContent = item.mastered ? '移回待加強' : '✓ 標記已熟練';
        toggleBtn.addEventListener('click', () => {
          item.mastered = !item.mastered;
          saveStore();
          renderReviewList();
          showToast(item.mastered ? `已將「${item.displayWord}」標記為已熟練 🎉` : '已移回待加強清單');
        });

        actions.append(speakBtn, retryBtn, toggleBtn);
        card.append(head, ctx, actions);
        dom.reviewList.appendChild(card);
      });
    } else {
      const list = store.savedCards
        .filter((c) => Boolean(c.mastered) === showMastered)
        .sort((a, b) => b.createdAt - a.createdAt);

      if (!list.length) {
        dom.reviewList.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">${showMastered ? '🏅' : '✨'}</div>
            <p class="empty-title">${showMastered ? '尚無已熟練的優化句型' : '還沒有收藏的 AI 優化句型'}</p>
            <p class="empty-desc">${
              showMastered
                ? '熟練掌握收藏的道地說法後，即可標記完成！'
                : '在「AI 對話」收到【TOEIC 600 優化小卡】時，點選「收藏到弱點本」就會出現在這裡。'
            }</p>
          </div>`;
        return;
      }

      list.forEach((cardData) => {
        const card = document.createElement('article');
        card.className = 'review-item';

        const head = document.createElement('div');
        head.className = 'review-item-head';

        const issueTag = document.createElement('span');
        issueTag.className = 'coach-title';
        issueTag.textContent = cardData.issue || '道地優化句';

        const badge = document.createElement('span');
        badge.className = `miss-badge${cardData.mastered ? ' mastered' : ''}`;
        badge.textContent = cardData.mastered ? '已熟練 ✓' : '待加強';

        head.append(issueTag, badge);

        const nativeP = document.createElement('p');
        nativeP.className = 'coach-native';
        nativeP.textContent = cardData.native;

        const tipP = document.createElement('p');
        tipP.className = 'review-context';
        tipP.textContent = cardData.tipZh || '';

        const actions = document.createElement('div');
        actions.className = 'review-actions';

        const speakBtn = document.createElement('button');
        speakBtn.type = 'button';
        speakBtn.className = 'btn btn-secondary btn-sm';
        speakBtn.textContent = '🔊 朗讀';
        speakBtn.addEventListener('click', () => speakText(cardData.native, runtime.currentSpeed));

        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.className = 'btn btn-primary btn-sm';
        retryBtn.textContent = '🎯 一鍵重新挑戰';
        retryBtn.addEventListener('click', () => launchChallengeFromSavedCard(cardData));

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = `btn btn-sm ${cardData.mastered ? 'btn-ghost' : 'btn-mint'}`;
        toggleBtn.textContent = cardData.mastered ? '移回待加強' : '✓ 標記已熟練';
        toggleBtn.addEventListener('click', () => {
          cardData.mastered = !cardData.mastered;
          saveStore();
          renderReviewList();
          showToast(cardData.mastered ? '已標記為已熟練 🎉' : '已移回待加強清單');
        });

        actions.append(speakBtn, retryBtn, toggleBtn);
        card.append(head, nativeP, tipP, actions);
        dom.reviewList.appendChild(card);
      });
    }
  }

  // ==================== 4. 設定頁：API Key、JSON 備份、無痛更新快取 ====================
  function renderSettingsState() {
    const key = getApiKey();
    dom.settingsApiKey.value = key;
    dom.apiKeyStatus.textContent = key ? '已儲存於本機' : '尚未設定';
    dom.apiKeyStatus.classList.toggle('ready', Boolean(key));
    dom.settingsGeminiModel.value = store.geminiModel || 'gemini-2.5-flash';

    dom.settingsThemeControl.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeChoice === store.theme);
    });

    dom.settingsSpeedControl.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.defaultSpeed) === Number(store.defaultSpeed));
    });
  }

  function exportLearningJson() {
    const payload = {
      app: 'Speak口說',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data: store
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `speak-backup-${getLocalDateStr()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('已匯出學習紀錄 JSON 備份（不含 API Key）');
  }

  function importLearningJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const imported = parsed.data || parsed;
        if (!imported || typeof imported !== 'object') {
          throw new Error('格式不符');
        }
        store = {
          ...defaultStore(),
          ...imported,
          streak: {
            ...defaultStore().streak,
            ...(imported.streak || {})
          },
          weakWords:
            imported.weakWords && typeof imported.weakWords === 'object' ? imported.weakWords : {},
          savedCards: Array.isArray(imported.savedCards) ? imported.savedCards : []
        };
        saveStore();
        applyTheme(store.theme);
        setSpeed(store.defaultSpeed, true);
        renderSettingsState();
        renderReviewList();
        showToast('學習紀錄已成功匯入還原！');
      } catch {
        showToast('匯入失敗：請確認選擇的是正確的 Speak JSON 備份檔', 3200);
      }
    };
    reader.readAsText(file);
  }

  /**
   * 無痛更新：僅清除 Service Worker 快取（caches.delete）與註冊，
   * 完整保留 localStorage 中的學習紀錄與 API Key，並重新載入最新介面。
   */
  async function clearUiCacheAndReload() {
    dom.clearCacheBtn.disabled = true;
    dom.clearCacheBtn.textContent = '正在清除介面快取…';

    try {
      if ('caches' in window) {
        const cacheKeys = await caches.keys();
        await Promise.all(cacheKeys.map((key) => caches.delete(key)));
      }
      if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        await Promise.all(registrations.map((reg) => reg.unregister()));
      }
      showToast('介面快取已清除（學習紀錄與 API Key 完整保留），即將重新載入…', 1800);
      setTimeout(() => {
        window.location.reload();
      }, 650);
    } catch {
      dom.clearCacheBtn.disabled = false;
      dom.clearCacheBtn.textContent = '🔄 清除介面快取並重新載入（保留學習紀錄與 API Key）';
      showToast('清除快取時發生異常，請嘗試手動重新整理頁面');
    }
  }

  // ==================== 導覽切換 ====================
  function switchTab(tabName) {
    if (!dom.views[tabName]) return;
    stopShadowRecording();
    runtime.activeTab = tabName;

    Object.entries(dom.views).forEach(([key, el]) => {
      el.classList.toggle('active', key === tabName);
    });

    dom.navItems.forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('active', isActive);
      if (isActive) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (tabName === 'roleplay') {
      renderRoleplayNotice();
    } else if (tabName === 'review') {
      renderReviewList();
    } else if (tabName === 'settings') {
      renderSettingsState();
    }
  }

  // ==================== 事件綁定 ====================
  function bindEvents() {
    // 底部導覽列
    dom.navItems.forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // 頂部快速切換主題
    dom.quickThemeBtn.addEventListener('click', () => {
      applyTheme(store.theme === 'dark' ? 'light' : 'dark');
    });

    // 跟讀頁操作
    dom.prevSentenceBtn.addEventListener('click', () => stepSentence(-1));
    dom.nextSentenceMiniBtn.addEventListener('click', () => stepSentence(1));
    dom.nextSentenceBtn.addEventListener('click', () => stepSentence(1));

    dom.exitChallengeBtn.addEventListener('click', () => {
      runtime.customChallenge = null;
      runtime.lastEvaluation = null;
      renderScenarioStrip();
      renderShadowCard();
    });

    dom.playDemoBtn.addEventListener('click', () => {
      const sentence = getCurrentSentence();
      if (sentence) speakText(sentence.en, runtime.currentSpeed);
    });

    dom.recordShadowBtn.addEventListener('click', toggleShadowRecording);

    dom.retryShadowBtn.addEventListener('click', () => {
      stopShadowRecording();
      runtime.lastEvaluation = null;
      renderShadowCard();
      showToast('已重置，準備好就可以再唸一次！', 1600);
    });

    dom.shadowSpeedControl.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn || !btn.dataset.speed) return;
      setSpeed(Number(btn.dataset.speed), false);
      showToast(`已切換示範語速為 ${btn.dataset.speed}x`, 1400);
    });

    dom.manualShadowSubmit.addEventListener('click', () => {
      const val = dom.manualShadowInput.value.trim();
      if (!val) {
        showToast('請輸入英文句子進行比對測試');
        return;
      }
      applyShadowEvaluation(val);
      dom.manualShadowInput.value = '';
    });

    dom.manualShadowInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        dom.manualShadowSubmit.click();
      }
    });

    // AI 角色扮演頁
    dom.rpScenarioSelect.addEventListener('change', (e) => {
      runtime.rpScenarioId = e.target.value;
      populateRoleSelect();
    });

    dom.rpRoleSelect.addEventListener('change', (e) => {
      runtime.rpRoleId = e.target.value;
      resetRoleplayConversation();
    });

    dom.rpResetBtn.addEventListener('click', () => {
      resetRoleplayConversation();
      showToast('已重新開始此情境對話');
    });

    dom.gotoSettingsKeyBtn.addEventListener('click', () => {
      switchTab('settings');
      setTimeout(() => dom.settingsApiKey.focus(), 120);
    });

    dom.rpDemoPreviewBtn.addEventListener('click', insertDemoPreviewTurn);

    dom.roleplayMicBtn.addEventListener('click', toggleRoleplayVoiceInput);

    dom.roleplayForm.addEventListener('submit', (e) => {
      e.preventDefault();
      sendRoleplayMessage(dom.roleplayInput.value);
    });

    // 弱點複習本切換
    dom.reviewTypeTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn || !btn.dataset.reviewType) return;
      runtime.reviewType = btn.dataset.reviewType;
      dom.reviewTypeTabs.querySelectorAll('.seg-btn').forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderReviewList();
    });

    dom.reviewStatusFilter.addEventListener('click', (e) => {
      const btn = e.target.closest('.pill-filter');
      if (!btn || !btn.dataset.filter) return;
      runtime.reviewFilter = btn.dataset.filter;
      dom.reviewStatusFilter.querySelectorAll('.pill-filter').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderReviewList();
    });

    // 設定頁事件
    dom.toggleKeyVisibilityBtn.addEventListener('click', () => {
      const isHidden = dom.settingsApiKey.type === 'password';
      dom.settingsApiKey.type = isHidden ? 'text' : 'password';
      dom.toggleKeyVisibilityBtn.textContent = isHidden ? '隱藏' : '顯示';
    });

    dom.saveApiKeyBtn.addEventListener('click', () => {
      const key = dom.settingsApiKey.value.trim();
      if (!key) {
        showToast('請先貼上你的 Gemini API Key');
        return;
      }
      setApiKey(key);
      renderSettingsState();
      renderRoleplayNotice();
      showToast('API Key 已安全儲存於本機瀏覽器！');
    });

    dom.clearApiKeyBtn.addEventListener('click', () => {
      setApiKey('');
      renderSettingsState();
      renderRoleplayNotice();
      showToast('已從本機移除 API Key');
    });

    dom.settingsGeminiModel.addEventListener('change', (e) => {
      store.geminiModel = e.target.value;
      saveStore();
      showToast(`已切換模型為 ${store.geminiModel}`);
    });

    dom.settingsThemeControl.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn || !btn.dataset.themeChoice) return;
      applyTheme(btn.dataset.themeChoice);
    });

    dom.settingsSpeedControl.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn || !btn.dataset.defaultSpeed) return;
      setSpeed(Number(btn.dataset.defaultSpeed), true);
      showToast(`預設語速已設為 ${btn.dataset.defaultSpeed}x`);
    });

    dom.exportJsonBtn.addEventListener('click', exportLearningJson);

    dom.importJsonTriggerBtn.addEventListener('click', () => {
      dom.importJsonInput.value = '';
      dom.importJsonInput.click();
    });

    dom.importJsonInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) importLearningJson(file);
    });

    dom.clearCacheBtn.addEventListener('click', clearUiCacheAndReload);
  }

  // ==================== Service Worker 註冊 ====================
  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
        // 開發環境或不支援 SW 時靜默略過，不干擾使用
      });
    });
  }

  // ==================== 初始化 ====================
  function init() {
    initVoices();
    applyTheme(store.theme);
    setSpeed(store.defaultSpeed || 0.85, true);

    renderScenarioStrip();
    renderShadowCard();
    initRoleplaySelectors();
    renderStatsAndBadges();
    renderSettingsState();
    bindEvents();
    registerServiceWorker();
  }

  init();
})();
