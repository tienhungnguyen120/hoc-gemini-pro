/* ==========================================================================
   App Logic — BÀI 05: Tạo & chỉnh sửa bộ ảnh đồng nhất cùng Nano Banana
   depends_on: B05NB-B0-v2.2, B05NB-B1-v1.4, B05NB-B2-v1.3, ADR-0017
   Chuẩn v1.10: W-01 · W-02 · W-03 · M-17..M-30 · 7 Trang Độc Lập
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.LESSON_DATA || {};
  const STEPS = DATA.steps || [];

  const BACKUP_SCHEMA = "hung-bai05nb-backup-v1";
  const LEGACY_SCHEMAS = new Set(["hung-bai05nb-backup-v0"]);
  const LEGACY_OLD_DEFAULT_QS = new Set([]);

  const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
  const MAX_TEXT_LEN = 20000;

  const VALID_TABS = new Set(["drive-docs-b4", "nap-tep-rieng", "kich-ban-mau"]);
  const VALID_PAIR_BRANCHES = new Set(["tu-sua-loi", "dung-tu-dau"]);
  const VALID_PAGE_STATUS = new Set(["dung-mau", "lech-mau-da-sua"]);

  const TAB_LABELS = {
    "drive-docs-b4": "Tab 1 · Mở kịch bản từ Drive / Docs (Bài 04)",
    "nap-tep-rieng": "Tab 2 · Nạp tệp riêng từ máy hoặc tự nhập",
    "kich-ban-mau": "Tab 3 · Kịch bản mẫu 6 trang tải sẵn"
  };

  function storageKeyFor(track) {
    return track === "student"
      ? (DATA.storageKeyStudent || "hung_bai05nb_student_v1")
      : (DATA.storageKeyAdult || "hung_bai05nb_adult_v1");
  }

  function stickerPath(file) {
    return "media/stickers/" + file;
  }

  function emptyTrackedPage(num) {
    return {
      pageNum: String(num || 1),
      status: "dung-mau",
      matchB4: "da-khop",
      fileName: ""
    };
  }

  function defaultState() {
    return {
      track: "",
      stepIndex: 0,
      clip1SceneIndex: 0,
      clip2SceneIndex: 0,
      clip3SceneIndex: 0,
      visitedToggle: false,
      visitedClip3: false,
      toggleModeB: true,
      hingeSubIndex: 0,
      quizAnswers: {},
      workshopTab: "drive-docs-b4",
      chuDe: "",
      scqS: "",
      scqC: "",
      scqQ: "",
      chiTietGiu: "",
      chiTietDoi: "",
      trackedPages: [emptyTrackedPage(1)],
      pairBranch: "tu-sua-loi",
      pairModelFile: "",
      pairABefore: "",
      pairACmd: "",
      pairAAfter: "",
      pairBCmd: "",
      pairBAfter: "",
      copiedTutorPrompt: false,
      showManualPromptBox: false,
      copiedCapstoneCard: false,
      showManualCapstoneBox: false,
      f4Facts: "",
      f4Feelings: "",
      f4Findings: "",
      f4Future: ""
    };
  }

  const STRING_KEYS = [
    "workshopTab",
    "chuDe",
    "scqS",
    "scqC",
    "scqQ",
    "chiTietGiu",
    "chiTietDoi",
    "pairBranch",
    "pairModelFile",
    "pairABefore",
    "pairACmd",
    "pairAAfter",
    "pairBCmd",
    "pairBAfter",
    "f4Facts",
    "f4Feelings",
    "f4Findings",
    "f4Future"
  ];

  const BOOL_KEYS = [
    "visitedToggle",
    "visitedClip3",
    "toggleModeB",
    "copiedTutorPrompt",
    "showManualPromptBox",
    "copiedCapstoneCard",
    "showManualCapstoneBox"
  ];

  function clipVal(str) {
    return String(str || "").slice(0, MAX_TEXT_LEN);
  }

  function sanitizeTrackedPages(rawPages) {
    if (!Array.isArray(rawPages) || !rawPages.length) return [emptyTrackedPage(1)];
    const out = [];
    for (let i = 0; i < Math.min(10, rawPages.length); i++) {
      const p = rawPages[i] || {};
      const st = VALID_PAGE_STATUS.has(p.status) ? p.status : "dung-mau";
      const mb4 = p.matchB4 === "chua-khop" ? "chua-khop" : "da-khop";
      out.push({
        pageNum: String(p.pageNum || (i + 1)).slice(0, 30),
        status: st,
        matchB4: mb4,
        fileName: clipVal(p.fileName || "")
      });
    }
    return out.length ? out : [emptyTrackedPage(1)];
  }

  function migrateLegacyState(raw) {
    const src = Object.assign({}, raw);
    if (src.pairBranch !== "dung-tu-dau") {
      if ((typeof src.pairABefore !== "string" || !src.pairABefore.trim()) && typeof src.pairBefore === "string" && src.pairBefore.trim()) {
        src.pairABefore = src.pairBefore;
      }
      if ((typeof src.pairACmd !== "string" || !src.pairACmd.trim()) && typeof src.pairCmd === "string" && src.pairCmd.trim()) {
        src.pairACmd = src.pairCmd;
      }
      if ((typeof src.pairAAfter !== "string" || !src.pairAAfter.trim()) && typeof src.pairAfter === "string" && src.pairAfter.trim()) {
        src.pairAAfter = src.pairAfter;
      }
    } else {
      if ((typeof src.pairBCmd !== "string" || !src.pairBCmd.trim()) && typeof src.pairCmd === "string" && src.pairCmd.trim()) {
        src.pairBCmd = src.pairCmd;
      }
      if ((typeof src.pairBAfter !== "string" || !src.pairBAfter.trim()) && typeof src.pairAfter === "string" && src.pairAfter.trim()) {
        src.pairBAfter = src.pairAfter;
      }
    }
    return src;
  }

  function sanitizeLocalStorageState(raw) {
    const clean = defaultState();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clean;
    const src = migrateLegacyState(raw);
    if (src.track === "" || src.track === "adult") clean.track = src.track;

    const maxStep = Math.max(0, STEPS.length - 1);
    const maxC1 = Math.max(0, (DATA.clips?.clip1?.scenes || []).length - 1);
    const maxC2 = Math.max(0, (DATA.clips?.clip2?.scenes || []).length - 1);
    const maxC3 = Math.max(0, (DATA.clips?.clip3?.scenes || []).length - 1);
    const hingeAct = getActivity("quiz-hinge");
    const maxHinge = Math.max(0, ((hingeAct && hingeAct.questionsAdult) || []).length - 1);

    if (Number.isInteger(src.stepIndex) && src.stepIndex >= 0 && src.stepIndex <= maxStep) clean.stepIndex = src.stepIndex;
    if (Number.isInteger(src.clip1SceneIndex) && src.clip1SceneIndex >= 0 && src.clip1SceneIndex <= maxC1) clean.clip1SceneIndex = src.clip1SceneIndex;
    if (Number.isInteger(src.clip2SceneIndex) && src.clip2SceneIndex >= 0 && src.clip2SceneIndex <= maxC2) clean.clip2SceneIndex = src.clip2SceneIndex;
    if (Number.isInteger(src.clip3SceneIndex) && src.clip3SceneIndex >= 0 && src.clip3SceneIndex <= maxC3) clean.clip3SceneIndex = src.clip3SceneIndex;
    if (Number.isInteger(src.hingeSubIndex) && src.hingeSubIndex >= 0 && src.hingeSubIndex <= maxHinge) clean.hingeSubIndex = src.hingeSubIndex;

    for (const k of BOOL_KEYS) {
      if (typeof src[k] === "boolean") clean[k] = src[k];
    }
    for (const k of STRING_KEYS) {
      if (typeof src[k] === "string") clean[k] = clipVal(src[k]);
    }
    if (!VALID_TABS.has(clean.workshopTab)) clean.workshopTab = "drive-docs-b4";
    if (!VALID_PAIR_BRANCHES.has(clean.pairBranch)) clean.pairBranch = "tu-sua-loi";
    clean.trackedPages = sanitizeTrackedPages(src.trackedPages);

    if (src.quizAnswers && typeof src.quizAnswers === "object" && !Array.isArray(src.quizAnswers)) {
      const qa = {};
      for (const [qid, ans] of Object.entries(src.quizAnswers)) {
        if (/^(qc1_[12]|qc2_[12]|q[1-4])$/.test(qid) && Number.isInteger(ans) && ans >= 0 && ans <= 3) {
          qa[qid] = ans;
        }
      }
      clean.quizAnswers = qa;
    }
    return clean;
  }

  function hasAnyUserWork(st) {
    if (!st) return false;
    for (const k of ["chuDe", "scqS", "scqC", "scqQ", "chiTietGiu", "chiTietDoi", "pairModelFile", "pairABefore", "pairACmd", "pairAAfter", "pairBCmd", "pairBAfter", "f4Facts", "f4Feelings", "f4Findings", "f4Future"]) {
      if (typeof st[k] === "string" && st[k].trim().length > 0) return true;
    }
    if (Array.isArray(st.trackedPages) && st.trackedPages.some((p) => p && p.fileName && p.fileName.trim().length > 0)) {
      return true;
    }
    return Object.keys(st.quizAnswers || {}).length > 0;
  }

  function validateStrictBackupPayload(envelope) {
    if (!envelope || typeof envelope !== "object" || Array.isArray(envelope)) return null;
    if (envelope.lessonId !== DATA.lessonId) return null;
    if (envelope.schema !== BACKUP_SCHEMA && !LEGACY_SCHEMAS.has(envelope.schema)) return null;
    const raw = envelope.state;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    if (raw.track !== "" && raw.track !== "adult") return null;
    if (!Number.isInteger(raw.stepIndex) || raw.stepIndex < 0 || raw.stepIndex >= STEPS.length) return null;
    if (!raw.quizAnswers || typeof raw.quizAnswers !== "object" || Array.isArray(raw.quizAnswers)) return null;
    if (!Array.isArray(raw.trackedPages) || raw.trackedPages.length < 1) return null;
    return sanitizeLocalStorageState(raw);
  }

  function probeStorageHealth() {
    try {
      const probeKey = "__bai05nb_probe__";
      localStorage.setItem(probeKey, "1");
      localStorage.removeItem(probeKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  const memoryTrackStates = { adult: null };
  function cloneState(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadStateFor(track) {
    const t = track === "student" ? "adult" : track || "adult";
    if (memoryTrackStates[t]) {
      return cloneState(memoryTrackStates[t]);
    }
    try {
      const raw = localStorage.getItem(storageKeyFor(t));
      if (!raw) {
        const fresh = defaultState();
        memoryTrackStates[t] = cloneState(fresh);
        return fresh;
      }
      const parsed = sanitizeLocalStorageState(JSON.parse(raw));
      memoryTrackStates[t] = cloneState(parsed);
      return parsed;
    } catch (e) {
      return defaultState();
    }
  }

  let storageAvailable = probeStorageHealth();
  let saveFailed = false;
  let state = defaultState();
  let quizAdvanceWarning = false;
  let playbackTimer = null;
  let playbackClipNum = null;
  let playbackSpeed = 1;
  let theaterActive = false;
  let theaterClipNum = null;
  let theaterFocusRestoreEl = null;
  let workshopPhase = 1;
  let workshopSourcePicked = false;
  let workshopLastCoachKey = "";
  let desktopSidebarCollapsed = false;
  let mobileDrawerOpen = false;
  let mediumSidebarExpanded = false;
  let lastSidebarKey = "";

  const SIDEBAR_COLLAPSE_KEY = "bai05nb_sidebar_collapsed";
  try {
    desktopSidebarCollapsed = localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === "1";
  } catch (e) {}

  function getActivity(actId) {
    return (DATA.activities || []).find((a) => a.id === actId) || null;
  }

  function updateDockStorageStatus() {
    const dockStatus = document.getElementById("dock-status");
    if (!dockStatus) return;
    if (!storageAvailable || saveFailed) {
      dockStatus.textContent = "⚠ Chỉ lưu trong phiên (Sao lưu .json để giữ bài)";
    } else {
      dockStatus.textContent = "✓ Tự lưu trên trình duyệt";
    }
  }

  function saveState() {
    const t = state.track || "adult";
    memoryTrackStates[t] = cloneState(state);
    try {
      localStorage.setItem(storageKeyFor(t), JSON.stringify(state));
      saveFailed = false;
    } catch (e) {
      saveFailed = true;
    }
    updateDockStorageStatus();
  }

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === "className") el.className = v;
        else if (k === "hidden") el.hidden = Boolean(v);
        else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v !== false && v !== null && v !== undefined) el.setAttribute(k, String(v));
      }
    }
    for (const ch of children.flat(Infinity)) {
      if (ch === null || ch === undefined || ch === false) continue;
      if (typeof ch === "string" || typeof ch === "number") el.appendChild(document.createTextNode(String(ch)));
      else el.appendChild(ch);
    }
    return el;
  }

  function clearQuizGuardAndToast() {
    quizAdvanceWarning = false;
    const oldToast = document.getElementById("toast");
    if (oldToast) oldToast.hidden = true;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 3400);
  }

  async function copyTextWithFallback(text, onFallbackNeeded) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) return true;
    } catch (e) {}
    if (typeof onFallbackNeeded === "function") onFallbackNeeded();
    return false;
  }

  function selectAllInTextarea(ta) {
    if (!ta) return;
    ta.focus();
    ta.select();
    try {
      ta.setSelectionRange(0, ta.value.length);
    } catch (e) {}
  }

  function stopStoryboardPlayback(skipRender) {
    if (playbackTimer) {
      clearTimeout(playbackTimer);
      playbackTimer = null;
    }
    const wasClip = playbackClipNum;
    playbackClipNum = null;
    if (!skipRender && wasClip !== null) render();
  }

  function startStoryboardPlayback(clipNum, scenes, sceneIndexKey) {
    stopStoryboardPlayback(true);
    if (!scenes || !scenes.length) return;
    playbackClipNum = clipNum;
    if ((state[sceneIndexKey] || 0) >= scenes.length - 1) {
      state[sceneIndexKey] = 0;
    }
    saveState();
    render();

    function scheduleNext() {
      if (playbackClipNum !== clipNum) return;
      const curIdx = state[sceneIndexKey] || 0;
      if (curIdx >= scenes.length - 1) {
        playbackClipNum = null;
        playbackTimer = null;
        render();
        showToast(
          clipNum === 3
            ? "Đã xem hết mạch thử Clip 3! Bấm nút sang 4 Câu hỏi Bản lề nhé."
            : `Đã xem hết mạch thử Clip ${clipNum}! Trả lời 2 câu hỏi nhanh bên dưới để đi tiếp nhé.`
        );
        return;
      }
      const curScene = scenes[curIdx] || {};
      const baseMs = Math.max(4000, Math.round((curScene.durationSec || 12) * 1000));
      const delayMs = Math.max(2500, Math.round(baseMs / playbackSpeed));
      playbackTimer = setTimeout(() => {
        if (playbackClipNum !== clipNum) return;
        state[sceneIndexKey] = curIdx + 1;
        saveState();
        render();
        scheduleNext();
      }, delayMs);
    }
    scheduleNext();
  }

  function toggleStoryboardPlayback(clipNum, scenes, sceneIndexKey) {
    if (playbackClipNum === clipNum) {
      stopStoryboardPlayback(false);
    } else {
      startStoryboardPlayback(clipNum, scenes, sceneIndexKey);
    }
  }

  function exitTheaterIfActive(restoreFocus) {
    if (!theaterActive) return;
    theaterActive = false;
    theaterClipNum = null;
    document.body.classList.remove("b05-theater-active");
    if (restoreFocus && theaterFocusRestoreEl && typeof theaterFocusRestoreEl.focus === "function") {
      try {
        theaterFocusRestoreEl.focus();
      } catch (e) {}
    }
    theaterFocusRestoreEl = null;
  }

  /* ==================== LOCKED PROGRESSION & NAVIGATION (M-30) ==================== */
  function isQuizActivityPassed(actId, st) {
    const act = getActivity(actId);
    const qs = (act && act.questionsAdult) || [];
    if (!qs.length) return false;
    const ans = (st && st.quizAnswers) || {};
    return qs.every((q) => ans[q.id] === q.answer);
  }

  function clip1QuizPassed(st) {
    return isQuizActivityPassed("quiz-clip1", st);
  }

  function clip2QuizPassed(st) {
    return isQuizActivityPassed("quiz-clip2", st);
  }

  function hingeQuizPassed(st) {
    return isQuizActivityPassed("quiz-hinge", st);
  }

  function maxAllowedStep(st) {
    if (!st) return 0;
    if (!clip1QuizPassed(st)) return 0;
    if (!st.visitedToggle) return 1;
    if (!clip2QuizPassed(st)) return 2;
    if (!st.visitedClip3) return 3;
    if (!hingeQuizPassed(st)) return 4;
    if (!isPracticeWorkshopReady(st)) return 5;
    return 6;
  }

  function goWelcome() {
    clearQuizGuardAndToast();
    stopStoryboardPlayback(true);
    exitTheaterIfActive(false);
    state.track = "";
    history.replaceState(null, "", "#/");
    render();
  }

  function selectTrack(trackId) {
    if (trackId !== "adult") return;
    clearQuizGuardAndToast();
    stopStoryboardPlayback(true);
    exitTheaterIfActive(false);
    state = loadStateFor("adult");
    state.track = "adult";
    const allowedMax = maxAllowedStep(state);
    if (state.stepIndex > allowedMax) state.stepIndex = allowedMax;
    saveState();
    history.replaceState(null, "", "#/" + (STEPS[state.stepIndex]?.id || "clip-1"));
    render();
  }

  function goStep(idx) {
    clearQuizGuardAndToast();
    stopStoryboardPlayback(true);
    exitTheaterIfActive(false);
    const maxStep = Math.max(0, STEPS.length - 1);
    const clamped = Math.max(0, Math.min(maxStep, idx));
    const allowedMax = maxAllowedStep(state);
    if (clamped > allowedMax) {
      const blockingTitle = STEPS[allowedMax]?.shortTitle || "bước hiện tại";
      showToast(`🔒 Hãy hoàn thành xong “${blockingTitle}” trước khi mở Trang ${clamped + 1} nhé!`);
      return false;
    }
    state.stepIndex = clamped;
    if (clamped >= 1) state.visitedToggle = true;
    if (clamped >= 3) state.visitedClip3 = true;
    saveState();
    const targetId = STEPS[clamped]?.id || "clip-1";
    const wantedHash = "#/" + targetId;
    if (location.hash !== wantedHash) history.replaceState(null, "", wantedHash);
    render();
    window.scrollTo({ top: 0, behavior: "instant" });
    return true;
  }

  /* ==================== WORKSHOP HELPERS (TRANG 6/7 · M-19 · M-29) ==================== */
  function buildPocketPromptStepA() {
    const kept = state.chiTietGiu.trim() || "[Dán danh sách Chi tiết PHẢI GIỮ ở Bước 2]";
    return (
      `Hãy tạo giúp tôi 1 Ảnh Bảng mẫu chuẩn (tỷ lệ ngang 16:9, nền kem sáng gọn, sạch chữ) cho: ${kept}. ` +
      `Thể hiện rõ nhân vật ở góc chính diện, góc nghiêng ba phần tư và vật mẫu chuẩn bên cạnh để tôi làm mẫu gốc xuyên suốt bộ ảnh.`
    );
  }

  function buildPocketPromptStepB() {
    const kept = state.chiTietGiu.trim() || "[Chi tiết PHẢI GIỮ ở Bước 2]";
    const changed = state.chiTietDoi.trim() || "[Mô tả cảnh cụ thể của trang đang vẽ]";
    return (
      `Dựa theo Ảnh Bảng mẫu chuẩn tôi đính kèm, hãy giữ nguyên 100% (${kept}) và sạch chữ trên tranh. ` +
      `Chỉ thay đổi bối cảnh và hành động cho Trang đang vẽ theo mô tả sau, giữ đúng tỷ lệ ngang 16:9:\n${changed}`
    );
  }

  function formatTrackedPagesText(pages) {
    const arr = Array.isArray(pages) ? pages : [];
    const lines = [];
    arr.forEach((p, idx) => {
      if (!p) return;
      const fn = String(p.fileName || "").trim();
      const statusLbl = p.status === "lech-mau-da-sua" ? "Lệch mẫu (đã sửa)" : "Đúng mẫu";
      const b4Lbl = p.matchB4 === "chua-khop" ? "Chưa khớp Bài 04" : "Khớp Mô tả & Căn cứ Bài 04";
      lines.push(`  - Trang ${p.pageNum || (idx + 1)}: ${statusLbl} | ${b4Lbl} | Tệp 2K: ${fn || "[chưa ghi tên tệp]"}`);
    });
    return lines.length ? lines.join("\n") : "  - [Chưa ghi nhật ký trang nào]";
  }

  function buildBeforeAfterSummaryText() {
    const model = state.pairModelFile.trim() || "[chưa ghi tên tệp Ảnh Bảng mẫu chuẩn]";
    if (state.pairBranch === "dung-tu-dau") {
      return (
        `Nhánh B: Bộ ảnh cá nhân tạo đúng mẫu ngay từ đầu (Đạt thực hành) → luyện sửa ảnh lỗi thật giảng viên cấp (Trang 4/6 thiếu lát đào thứ 2 trong ly)\n` +
        `  - Ảnh Bảng mẫu chuẩn cá nhân: ${model}\n` +
        `  - Ảnh Trước (giảng viên cấp · media/lab/05-trang-4-6-truoc-loi.png): Trang 4/6 thiếu lát đào thứ 2 bên trong ly\n` +
        `  - Câu lệnh đã dùng để sửa đúng 1 điểm: ${state.pairBCmd.trim() || "[chưa ghi]"}\n` +
        `  - Ảnh Sau sửa thật + kiểm lại toàn ảnh: ${state.pairBAfter.trim() || "[chưa ghi]"}`
      );
    }
    return (
      `Nhánh A: Bộ ảnh cá nhân có lỗi lệch mẫu thật & đã sửa khớp mẫu\n` +
      `  - Ảnh Bảng mẫu chuẩn: ${model}\n` +
      `  - Ảnh Trước (lỗi thật): ${state.pairABefore.trim() || "[chưa ghi]"}\n` +
      `  - Câu lệnh đã dùng để sửa đúng 1 điểm: ${state.pairACmd.trim() || "[chưa ghi]"}\n` +
      `  - Ảnh Sau sửa & xác nhận kiểm toàn ảnh: ${state.pairAAfter.trim() || "[chưa ghi]"}`
    );
  }

  function buildTutorPrompt() {
    const tabLabel = TAB_LABELS[state.workshopTab] || state.workshopTab;
    return [
      "Bạn là Gia sư kiểm soát quy trình Bảng mẫu chuẩn (Model Sheet) trên Nano Banana. Hãy kiểm tra giúp tôi hồ sơ thiết kế và nhật ký kiểm ảnh dưới đây:",
      `- Đường chọn nguồn kịch bản: ${tabLabel}`,
      `- Chủ đề Đồ án / Bộ ảnh: ${state.chuDe.trim() || "[chưa ghi]"}`,
      `- Hoàn cảnh · Cái khó · Mục tiêu (S – C – Q): ${state.scqS.trim() || "[chưa ghi]"} | ${state.scqC.trim() || "[chưa ghi]"} | ${state.scqQ.trim() || "[chưa ghi]"}`,
      `- Chi tiết PHẢI GIỮ cố định (Model Sheet): ${state.chiTietGiu.trim() || "[chưa ghi]"}`,
      `- Chi tiết ĐƯỢC PHÉP ĐỔI theo các trang:\n${state.chiTietDoi.trim() || "[chưa ghi]"}`,
      `- Bảng theo dõi các ảnh từng trang đã tạo & tải về:\n${formatTrackedPagesText(state.trackedPages)}`,
      `- Nhật ký Cặp Bắt Lỗi #2 (Cặp ảnh Trước – Sau cho phần Hậu trường Đồ án):\n${buildBeforeAfterSummaryText()}`,
      "",
      "Hãy rà giúp tôi đúng 4 điểm sau:",
      "1. Bảng mẫu chuẩn (Mình nghĩ trước): Danh sách Chi tiết phải giữ đã khóa đủ ngoại hình, trang phục, đạo cụ theo công đoạn, tỷ lệ khung hình và nguyên tắc sạch chữ chưa; có tách bạch với phần được phép đổi không?",
      "2. Khớp kịch bản Bài 04 & trung thực nội dung: Mỗi ảnh có bám đúng Mô tả cảnh minh họa và Căn cứ trích dẫn gốc từ kịch bản Bài 04 không; có cảnh nào bị trộn chữ nhỏ/giá tiền, sai chi tiết công thức gốc hay dùng khuôn mặt người thật không?",
      "3. Sửa lỗi & Cặp ảnh Trước – Sau: Đã ghi đủ tên tệp Ảnh Bảng mẫu chuẩn, ảnh Trước và ảnh Sau chưa; câu lệnh sửa đã khoanh đúng 1 điểm sai và đã rà lại xem phần khác có bị đổi lây sau khi sửa chưa; đã tải bản kích thước đầy đủ kiểm tệp về máy chưa?",
      "4. QUY TẮC TRUNG THỰC: Chỉ nhận xét trên phần chữ và ảnh tôi cung cấp thực tế; nếu chưa thấy ảnh thật kèm theo để đối chiếu, tuyệt đối không tự khen \"đồng nhất 100%\" mà hãy nhắc rõ điểm tôi cần tự soi bằng mắt cạnh Ảnh Bảng mẫu chuẩn và kịch bản Bài 04."
    ].join("\n");
  }

  function resetCopyButtonUi(btnId, defaultLabel) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    btn.classList.remove("is-copied");
    btn.textContent = defaultLabel;
  }

  function invalidateCopyState() {
    if (state.copiedTutorPrompt || state.copiedCapstoneCard || state.showManualPromptBox || state.showManualCapstoneBox) {
      state.copiedTutorPrompt = false;
      state.copiedCapstoneCard = false;
      state.showManualPromptBox = false;
      state.showManualCapstoneBox = false;
    }
    document.getElementById("b05-manual-tutor-wrap")?.remove();
    document.getElementById("b05-manual-capstone-wrap")?.remove();
    resetCopyButtonUi("b05-copy-tutor-btn", "📋 Sao chép câu lệnh nhờ Gia sư AI rà hộ");
    resetCopyButtonUi("b05-copy-capstone-btn", "📋 Sao chép Thẻ Mảnh Ghép Đồ Án #5");
  }

  function invalidateCapstoneCopyState() {
    if (state.copiedCapstoneCard || state.showManualCapstoneBox) {
      state.copiedCapstoneCard = false;
      state.showManualCapstoneBox = false;
    }
    document.getElementById("b05-manual-capstone-wrap")?.remove();
    resetCopyButtonUi("b05-copy-capstone-btn", "📋 Sao chép Thẻ Mảnh Ghép Đồ Án #5");
  }

  function isStep2FieldsComplete(st) {
    if (!st) return false;
    return Boolean(
      st.chuDe.trim() &&
      st.scqS.trim() &&
      st.scqC.trim() &&
      st.scqQ.trim() &&
      st.chiTietGiu.trim() &&
      st.chiTietDoi.trim()
    );
  }

  function parseValidPageNumber(rawPageNum) {
    const m = String(rawPageNum || "").trim().match(/^\d+$/);
    if (!m) return null;
    const num = Number(m[0]);
    return num >= 1 && num <= 10 ? num : null;
  }

  function isTrackedPageValid(p) {
    return Boolean(p && parseValidPageNumber(p.pageNum) !== null && String(p.fileName || "").trim() && p.matchB4 === "da-khop");
  }

  function getUniqueValidPages(st) {
    const seenNums = new Set();
    const seenFiles = new Set();
    const unique = [];
    for (const p of st?.trackedPages || []) {
      if (!isTrackedPageValid(p)) continue;
      const numKey = String(parseValidPageNumber(p.pageNum));
      const fileKey = String(p.fileName || "").trim().toLowerCase();
      if (seenNums.has(numKey) || seenFiles.has(fileKey)) continue;
      seenNums.add(numKey);
      seenFiles.add(fileKey);
      unique.push(p);
    }
    return unique;
  }

  function hasUnmatchedPageRow(st) {
    return (st?.trackedPages || []).some((p) => p && String(p.fileName || "").trim() && p.matchB4 === "chua-khop");
  }

  function isBeforeAfterComplete(st) {
    if (!st) return false;
    if (st.pairBranch === "dung-tu-dau") {
      return Boolean(st.pairBCmd.trim() && st.pairBAfter.trim());
    }
    return Boolean(st.pairABefore.trim() && st.pairACmd.trim() && st.pairAAfter.trim());
  }

  function isPracticeWorkshopReady(st) {
    if (!st) return false;
    const validPages = getUniqueValidPages(st);
    return Boolean(
      isStep2FieldsComplete(st) &&
      st.pairModelFile.trim() &&
      validPages.length >= 1 &&
      !hasUnmatchedPageRow(st) &&
      isBeforeAfterComplete(st) &&
      st.copiedTutorPrompt
    );
  }

  function isFullCapstoneSetReady(st) {
    if (!isPracticeWorkshopReady(st)) return false;
    const validPages = getUniqueValidPages(st);
    return validPages.length >= 6;
  }

  function resolveWorkshopPhase() {
    if (workshopPhase === 1 || workshopPhase === 2 || workshopPhase === 3) return workshopPhase;
    if (!workshopSourcePicked && !state.chuDe.trim() && !state.chiTietGiu.trim()) return 1;
    if (!isStep2FieldsComplete(state)) return 2;
    return 3;
  }

  function focusElementByFixedId(id, openDetailsFirst) {
    const el = document.getElementById(id);
    if (!el) return false;
    if (openDetailsFirst) {
      const parentDetails = el.closest("details");
      if (parentDetails && !parentDetails.open) parentDetails.open = true;
    }
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => {
      try {
        el.focus();
      } catch (e) {}
    }, 180);
    return true;
  }

  function focusFirstIncompleteWorkshopField() {
    const step2Checks = [
      ["chuDe", "b05-chude"],
      ["scqS", "b05-s"],
      ["scqC", "b05-c"],
      ["scqQ", "b05-q"],
      ["chiTietGiu", "b05-giu"],
      ["chiTietDoi", "b05-doi"]
    ];
    for (const [k, domId] of step2Checks) {
      if (!state[k] || !state[k].trim()) {
        if (workshopPhase !== 2) {
          workshopPhase = 2;
          render();
        }
        setTimeout(() => focusElementByFixedId(domId, true), 40);
        return;
      }
    }

    if (workshopPhase !== 3) {
      workshopPhase = 3;
      render();
    }

    const pages = state.trackedPages || [];
    const unmatchedIdx = pages.findIndex((p) => p && String(p.fileName || "").trim() && p.matchB4 === "chua-khop");
    if (unmatchedIdx >= 0) {
      setTimeout(() => focusElementByFixedId(`b05-page-matchb4-${unmatchedIdx}`, false), 40);
      return;
    }

    const validPages = getUniqueValidPages(state);
    if (!validPages.length) {
      setTimeout(() => focusElementByFixedId("b05-page-file-0", false), 40);
      return;
    }
    if (!state.pairModelFile.trim()) {
      setTimeout(() => focusElementByFixedId("b05-pair-model", false), 40);
      return;
    }
    if (state.pairBranch !== "dung-tu-dau" && !state.pairABefore.trim()) {
      setTimeout(() => focusElementByFixedId("b05-pair-a-before", false), 40);
      return;
    }
    if (state.pairBranch !== "dung-tu-dau" && !state.pairACmd.trim()) {
      setTimeout(() => focusElementByFixedId("b05-pair-a-cmd", false), 40);
      return;
    }
    if (state.pairBranch !== "dung-tu-dau" && !state.pairAAfter.trim()) {
      setTimeout(() => focusElementByFixedId("b05-pair-a-after", false), 40);
      return;
    }
    if (state.pairBranch === "dung-tu-dau" && !state.pairBCmd.trim()) {
      setTimeout(() => focusElementByFixedId("b05-pair-b-cmd", false), 40);
      return;
    }
    if (state.pairBranch === "dung-tu-dau" && !state.pairBAfter.trim()) {
      setTimeout(() => focusElementByFixedId("b05-pair-b-after", false), 40);
      return;
    }
    if (!state.copiedTutorPrompt) {
      setTimeout(() => focusElementByFixedId("b05-copy-tutor-btn", false), 40);
    }
  }

  function buildCapstoneCardText() {
    const validPages = getUniqueValidPages(state);
    const lines = [
      "THẺ MẢNH GHÉP ĐỒ ÁN #5 · BỘ ẢNH ĐỒNG NHẤT NANO BANANA (CHUYỂN SANG BÀI 06 CANVAS)",
      "======================================================================================",
      `Chủ đề Đồ án: ${state.chuDe.trim() || "[Chưa điền chủ đề]"}`,
      `Thông điệp khóa: ${DATA.coreTakeaway || "Chốt mẫu trước, vẽ từng trang, so lại từng ảnh."}`,
      `Trạng thái bộ ảnh: ${isFullCapstoneSetReady(state) ? "Đủ 6–10 trang khớp Bài 04 & Bảng mẫu chuẩn" : `Đạt thực hành cơ bản (${validPages.length}/6–10 trang hợp lệ)`}`,
      "",
      "1. CHI TIẾT PHẢI GIỮ CỐ ĐỊNH (ẢNH BẢNG MẪU CHUẨN):",
      `   - Tệp Ảnh Bảng mẫu chuẩn: ${state.pairModelFile.trim() || "[Chưa ghi tên tệp]"}`,
      `   - Quy chuẩn khóa: ${state.chiTietGiu.trim() || "[Chưa ghi]"}`,
      "",
      "2. DANH SÁCH ẢNH TỪNG TRANG ĐÃ TẢI VỀ (SẠCH CHỮ · CÙNG TỶ LỆ · 2K):"
    ];
    let hasPageRow = false;
    (state.trackedPages || []).forEach((p, origIdx) => {
      if (!p) return;
      const fn = String(p.fileName || "").trim();
      if (!fn) return;
      hasPageRow = true;
      const pageLabel = String(p.pageNum || (origIdx + 1)).trim();
      const statusLbl = p.status === "lech-mau-da-sua" ? "Lệch mẫu (đã sửa)" : "Đúng mẫu";
      const b4Lbl = p.matchB4 === "chua-khop" ? "Cần rà lại Bài 04" : "Khớp Bài 04";
      lines.push(`   Trang ${pageLabel}. ${fn} — [${statusLbl} · ${b4Lbl}]`);
    });
    if (!hasPageRow) lines.push("   [Chưa ghi tên tệp ảnh đã tải ở Trang 6/7]");

    lines.push("");
    lines.push("3. CẶP BẮT LỖI #2 (CẶP ẢNH TRƯỚC – SAU CHO PHẦN HẬU TRƯỜNG ĐỒ ÁN):");
    lines.push(buildBeforeAfterSummaryText());
    lines.push("");
    lines.push("4. ĐÚC KẾT 4F CỦA HỌC VIÊN:");
    lines.push(`   - Facts (Việc làm được): ${state.f4Facts.trim() || "[Chưa ghi]"}`);
    lines.push(`   - Feelings (Cảm nhận): ${state.f4Feelings.trim() || "[Chưa ghi]"}`);
    lines.push(`   - Findings (Bài học cốt lõi rút ra): ${state.f4Findings.trim() || "[Chưa ghi]"}`);
    lines.push(`   - Future (Ứng dụng Bài 06 Canvas): ${state.f4Future.trim() || "[Chưa ghi]"}`);
    return lines.join("\n");
  }

  function renderStorageWarningBanner() {
    if (storageAvailable && !saveFailed) return null;
    return h(
      "div",
      { className: "b05-storage-warn", role: "alert" },
      h("strong", null, "Trình duyệt đang chặn bộ nhớ cục bộ (ẩn danh hoặc đầy bộ nhớ): "),
      "Bài làm vẫn được giữ an toàn trong phiên này. Trước khi đóng tab, hãy bấm ",
      h("strong", null, "Sao lưu"),
      " trên góc phải để tải tệp ",
      h("code", null, ".json"),
      " về máy."
    );
  }

  /* ==================== M-30: LEFT TOC SIDEBAR & RESPONSIVE SHELL ==================== */
  function isMobileViewport() {
    return window.innerWidth < 860;
  }

  function isMediumViewport() {
    return window.innerWidth >= 860 && window.innerWidth < 1100;
  }

  function isStepDoneForSidebar(idx) {
    if (idx === 0) return clip1QuizPassed(state);
    if (idx === 1) return Boolean(state.visitedToggle) && state.stepIndex > 1;
    if (idx === 2) return clip2QuizPassed(state);
    if (idx === 3) return Boolean(state.visitedClip3) && state.stepIndex > 3;
    if (idx === 4) return hingeQuizPassed(state);
    if (idx === 5) return isPracticeWorkshopReady(state);
    if (idx === 6) {
      return Boolean(state.f4Facts.trim() && state.f4Feelings.trim() && state.f4Findings.trim() && state.f4Future.trim() && isFullCapstoneSetReady(state));
    }
    return false;
  }

  function closeSidebarOverlays() {
    mobileDrawerOpen = false;
    mediumSidebarExpanded = false;
    syncSidebarBodyClasses();
    renderSidebar(false);
  }

  function toggleSidebarControl() {
    if (isMobileViewport()) {
      mobileDrawerOpen = !mobileDrawerOpen;
    } else if (isMediumViewport()) {
      mediumSidebarExpanded = !mediumSidebarExpanded;
    } else {
      desktopSidebarCollapsed = !desktopSidebarCollapsed;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSE_KEY, desktopSidebarCollapsed ? "1" : "0");
      } catch (e) {}
    }
    syncSidebarBodyClasses();
    renderSidebar(true);
  }

  function syncSidebarBodyClasses() {
    const sidebar = document.getElementById("lesson-sidebar");
    const backdrop = document.getElementById("sidebar-backdrop");
    const stagePill = document.getElementById("header-stage-indicator");
    const hasTrack = Boolean(state && state.track);

    if (!hasTrack) {
      document.body.classList.remove("has-sidebar", "sidebar-collapsed", "sidebar-drawer-open", "sidebar-expanded-md");
      document.body.style.overflow = "";
      if (sidebar) sidebar.hidden = true;
      if (backdrop) backdrop.hidden = true;
      if (stagePill) stagePill.setAttribute("aria-expanded", "false");
      return;
    }

    document.body.classList.add("has-sidebar");
    document.body.classList.toggle("sidebar-collapsed", desktopSidebarCollapsed);
    document.body.classList.toggle("sidebar-drawer-open", mobileDrawerOpen);
    document.body.classList.toggle("sidebar-expanded-md", mediumSidebarExpanded);

    const overlayActive = (isMobileViewport() && mobileDrawerOpen) || (isMediumViewport() && mediumSidebarExpanded);
    document.body.style.overflow = isMobileViewport() && mobileDrawerOpen ? "hidden" : "";

    if (sidebar) sidebar.hidden = false;
    if (backdrop) backdrop.hidden = !overlayActive;
    if (stagePill) {
      const expanded = isMobileViewport()
        ? mobileDrawerOpen
        : isMediumViewport()
          ? mediumSidebarExpanded
          : !desktopSidebarCollapsed;
      stagePill.setAttribute("aria-expanded", expanded ? "true" : "false");
    }
  }

  function renderSidebar(force) {
    const sidebar = document.getElementById("lesson-sidebar");
    if (!sidebar) return;
    if (!state || !state.track) {
      lastSidebarKey = "";
      return;
    }

    const allowedMax = maxAllowedStep(state);
    const doneFlags = STEPS.map((_, i) => isStepDoneForSidebar(i));
    const doneCount = doneFlags.filter(Boolean).length;
    const isCompactRail =
      (isMediumViewport() && !mediumSidebarExpanded) || (!isMobileViewport() && !isMediumViewport() && desktopSidebarCollapsed);
    const nextKey = [
      state.track,
      state.stepIndex,
      allowedMax,
      doneFlags.map((f) => (f ? "1" : "0")).join(""),
      isCompactRail ? "c" : "e",
      isMobileViewport() ? "m" : isMediumViewport() ? "md" : "d"
    ].join("|");

    if (!force && nextKey === lastSidebarKey) return;
    lastSidebarKey = nextKey;

    const toggleLabel = isMobileViewport() ? "✕" : isCompactRail ? "»" : "«";
    const toggleTitle = isMobileViewport() ? "Đóng mục lục" : isCompactRail ? "Mở rộng mục lục" : "Thu gọn mục lục";

    const listEl = h(
      "ol",
      { className: "sb-stage-list" },
      ...STEPS.map((st, i) => {
        const isCurrent = i === state.stepIndex;
        const isDone = doneFlags[i];
        const isLocked = i > allowedMax;
        const title = st.shortTitle || `Trang ${i + 1}`;
        const badgeText = isCompactRail && isLocked ? "🔒" : isDone && !isCurrent ? "✓" : String(i + 1);

        return h(
          "li",
          {
            className:
              "sb-stage-item" +
              (isCurrent ? " is-current" : "") +
              (isDone ? " is-done" : "") +
              (isLocked ? " is-locked" : "")
          },
          h(
            "button",
            {
              type: "button",
              className: "sb-stage-btn",
              title: isLocked ? `🔒 Trang ${i + 1}: ${title} (Hoàn thành phần trước để mở)` : `Trang ${i + 1}: ${title}`,
              "aria-current": isCurrent ? "step" : false,
              "aria-disabled": isLocked ? "true" : false,
              onClick: () => {
                if (isLocked) {
                  showToast(`🔒 Hãy hoàn thành xong “${STEPS[allowedMax]?.shortTitle || "bước hiện tại"}” trước khi mở Trang ${i + 1} nhé!`);
                  return;
                }
                closeSidebarOverlays();
                goStep(i);
              }
            },
            h("span", { className: "sb-stage-badge", "aria-hidden": "true" }, badgeText),
            h("span", { className: "sb-stage-title" }, title),
            isLocked ? h("span", { className: "sb-lock-icon", "aria-hidden": "true" }, "🔒") : null
          )
        );
      })
    );

    const pct = Math.round((doneCount / Math.max(1, STEPS.length)) * 100);

    sidebar.replaceChildren(
      h(
        "div",
        { className: "sb-head" },
        h("span", { className: "sb-head-title" }, "Mục lục 7 trang"),
        h(
          "button",
          {
            type: "button",
            className: "sb-toggle-btn",
            title: toggleTitle,
            "aria-label": toggleTitle,
            onClick: toggleSidebarControl
          },
          toggleLabel
        )
      ),
      h("nav", { className: "sb-nav", "aria-label": "Các trang trong bài" }, listEl),
      h(
        "div",
        { className: "sb-footer" },
        h(
          "div",
          { className: "sb-footer-text" },
          h("span", null, "Hoàn thành"),
          h("strong", null, `${doneCount} / ${STEPS.length} trang`)
        ),
        h(
          "div",
          { className: "sb-progress-track", "aria-hidden": "true" },
          h("div", { className: "sb-progress-fill", style: `width:${pct}%` })
        )
      )
    );
  }

  function updateChrome() {
    const stagePill = document.getElementById("header-stage-indicator");
    const stageNumEl = document.getElementById("header-stage-num");
    const stageNameEl = document.getElementById("header-stage-name");
    const dock = document.getElementById("step-dock");
    const badge = document.getElementById("track-badge");

    if (!state.track) {
      if (stagePill) stagePill.hidden = true;
      if (dock) dock.hidden = true;
      if (badge) badge.hidden = true;
      syncSidebarBodyClasses();
      return;
    }

    if (badge) {
      badge.hidden = false;
      badge.textContent = "Người lớn";
    }
    const curStep = STEPS[state.stepIndex] || {};
    if (stagePill) {
      stagePill.hidden = false;
      if (stageNumEl) stageNumEl.textContent = `Trang ${state.stepIndex + 1}/${STEPS.length}`;
      if (stageNameEl) stageNameEl.textContent = curStep.shortTitle || "";
    }
    syncSidebarBodyClasses();
    renderSidebar(false);

    if (dock) dock.hidden = false;

    const prevBtn = document.getElementById("dock-prev-btn");
    const nextBtn = document.getElementById("dock-next-btn");

    if (prevBtn) {
      if (state.stepIndex === 4 && state.hingeSubIndex > 0) {
        prevBtn.textContent = "← Câu trước";
      } else if (state.stepIndex === 5 && resolveWorkshopPhase() > 1) {
        prevBtn.textContent = `← Bước ${resolveWorkshopPhase() - 1}`;
      } else if (state.stepIndex === 0) {
        prevBtn.textContent = "← Màn chào";
      } else {
        prevBtn.textContent = "← Quay lại";
      }
      prevBtn.onclick = () => {
        if (state.stepIndex === 4 && state.hingeSubIndex > 0) {
          clearQuizGuardAndToast();
          state.hingeSubIndex -= 1;
          saveState();
          render();
          return;
        }
        if (state.stepIndex === 5 && resolveWorkshopPhase() > 1) {
          workshopPhase = resolveWorkshopPhase() - 1;
          render();
          window.scrollTo({ top: 0, behavior: "instant" });
          return;
        }
        if (state.stepIndex === 0) goWelcome();
        else goStep(state.stepIndex - 1);
      };
    }

    updateDockStorageStatus();

    if (nextBtn) {
      nextBtn.classList.remove("is-locked-visual");
      const hingeQs = (getActivity("quiz-hinge")?.questionsAdult) || [];

      if (state.stepIndex === 0) {
        nextBtn.textContent = curStep.nextLabel || "Sang Công tắc →";
        if (!clip1QuizPassed(state)) nextBtn.classList.add("is-locked-visual");
        nextBtn.onclick = () => {
          if (!clip1QuizPassed(state)) {
            quizAdvanceWarning = true;
            showToast("Hãy chọn đúng đủ 2 câu hỏi nhanh dưới Clip 1 để mở Trang 2 nhé!");
            render();
            const qcEl = document.getElementById("b05-quickcheck-box");
            if (qcEl) qcEl.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
          }
          goStep(1);
        };
      } else if (state.stepIndex === 2) {
        nextBtn.textContent = curStep.nextLabel || "Sang Clip 3 →";
        if (!clip2QuizPassed(state)) nextBtn.classList.add("is-locked-visual");
        nextBtn.onclick = () => {
          if (!clip2QuizPassed(state)) {
            quizAdvanceWarning = true;
            showToast("Hãy chọn đúng đủ 2 câu hỏi nhanh dưới Clip 2 để mở Clip 3 nhé!");
            render();
            const qcEl = document.getElementById("b05-quickcheck-box");
            if (qcEl) qcEl.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
          }
          goStep(3);
        };
      } else if (state.stepIndex === 4) {
        const curQ = hingeQs[state.hingeSubIndex] || {};
        const isLastQ = state.hingeSubIndex >= hingeQs.length - 1;
        const isMobileNarrow = window.innerWidth <= 520;
        nextBtn.textContent = isLastQ
          ? (curStep.nextLabel || "Vào Xưởng việc thật →")
          : isMobileNarrow
            ? `Câu ${state.hingeSubIndex + 2}/${hingeQs.length} →`
            : `Sang Câu ${state.hingeSubIndex + 2}/${hingeQs.length} →`;

        const answeredThis = state.quizAnswers[curQ.id];
        if (answeredThis === undefined || (isLastQ && !hingeQuizPassed(state))) {
          nextBtn.classList.add("is-locked-visual");
        }
        nextBtn.onclick = () => {
          if (state.quizAnswers[curQ.id] === undefined) {
            quizAdvanceWarning = true;
            showToast("Hãy chọn một đáp án trước khi qua câu tiếp theo nhé!");
            render();
            return;
          }
          if (!isLastQ) {
            clearQuizGuardAndToast();
            state.hingeSubIndex += 1;
            saveState();
            render();
            window.scrollTo({ top: 0, behavior: "instant" });
            return;
          }
          if (!hingeQuizPassed(state)) {
            const firstWrong = hingeQs.findIndex((q) => state.quizAnswers[q.id] !== q.answer);
            quizAdvanceWarning = true;
            showToast("Hãy rà lại để cả 4 câu đều đúng trước khi vào Xưởng việc thật nhé!");
            if (firstWrong >= 0) state.hingeSubIndex = firstWrong;
            saveState();
            render();
            return;
          }
          goStep(5);
        };
      } else if (state.stepIndex === 5) {
        const curPhase = resolveWorkshopPhase();
        if (curPhase === 1) {
          nextBtn.textContent = "Sang Bước 2: Chốt mẫu →";
          nextBtn.onclick = () => {
            workshopSourcePicked = true;
            workshopPhase = 2;
            saveState();
            render();
            window.scrollTo({ top: 0, behavior: "instant" });
          };
        } else if (curPhase === 2) {
          nextBtn.textContent = "Sang Bước 3: Kiểm ảnh →";
          if (!isStep2FieldsComplete(state)) nextBtn.classList.add("is-locked-visual");
          nextBtn.onclick = () => {
            if (!isStep2FieldsComplete(state)) {
              showToast("Điền đủ 6 ô Chủ đề, S–C–Q và Chi tiết giữ / đổi trước khi sang Bước 3 nhé!");
              focusFirstIncompleteWorkshopField();
              return;
            }
            workshopPhase = 3;
            saveState();
            render();
            window.scrollTo({ top: 0, behavior: "instant" });
          };
        } else {
          nextBtn.textContent = curStep.nextLabel || "Sang Đúc kết 4F →";
          if (!isPracticeWorkshopReady(state)) nextBtn.classList.add("is-locked-visual");
          nextBtn.onclick = () => {
            if (!isPracticeWorkshopReady(state)) {
              if (hasUnmatchedPageRow(state)) {
                showToast("Có dòng ảnh đang đánh dấu “Chưa khớp Bài 04” — hãy rà lại trước khi sang Đúc kết 4F nhé!");
              } else {
                showToast("Điền đủ Mẫu chuẩn, tối thiểu 1 tệp ảnh 2K khớp Bài 04, Cặp Trước–Sau và bấm Chép lệnh Gia sư nhé!");
              }
              focusFirstIncompleteWorkshopField();
              return;
            }
            goStep(6);
          };
        }
      } else if (state.stepIndex === 6) {
        nextBtn.textContent = curStep.nextLabel || "Hoàn thành ✓";
        nextBtn.onclick = () => {
          const uniqueValidCount = getUniqueValidPages(state).length;
          const totalValidRows = (state.trackedPages || []).filter(isTrackedPageValid).length;
          const f4Done = Boolean(state.f4Facts.trim() && state.f4Feelings.trim() && state.f4Findings.trim() && state.f4Future.trim());
          if (!f4Done) {
            showToast("Bạn hãy ghi đủ 4 ô Đúc kết 4F rồi bấm Sao chép Thẻ Đồ Án #5 nhé!");
            return;
          }
          if (!isFullCapstoneSetReady(state)) {
            if (totalValidRows >= 6 && uniqueValidCount < 6) {
              showToast(`Có số trang (1–10) hoặc tên tệp bị trùng (${uniqueValidCount}/6 trang duy nhất khớp Bài 04) — quay lại Xưởng rà lại nhé!`);
            } else {
              showToast(`Đạt thực hành cơ bản (${uniqueValidCount}/6 tệp 2K duy nhất)! Cần đủ 6–10 trang 1–10 không trùng khớp Bài 04 ở Xưởng để nộp trọn Đồ án sang Bài 06.`);
            }
            return;
          }
          showToast("Chúc mừng bạn đã hoàn chỉnh trọn Bộ Ảnh & Thẻ Đồ Án #5! Sẵn sàng ghép Web ở Bài 06 Canvas nhé.");
        };
      } else {
        nextBtn.textContent = curStep.nextLabel || "Tiếp tục →";
        nextBtn.onclick = () => goStep(state.stepIndex + 1);
      }
    }
  }

  /* ==================== TRANG CHÀO (LUẬT W-01 <= 55 ÂM TIẾT) ==================== */
  function renderWelcome() {
    const w = DATA.welcome || {};
    const tracks = w.tracks || [];
    const wrap = h("div", { className: "b05-welcome-wrap" });

    wrap.appendChild(
      h(
        "div",
        { className: "b05-welcome-card" },
        renderStorageWarningBanner(),
        h("div", { className: "b05-badge-pill" }, w.badge || "BÀI 05"),
        h("h1", { className: "b05-welcome-title" }, w.title || DATA.title),
        h(
          "div",
          { className: "b05-track-grid" },
          ...tracks.map((tr) =>
            h(
              "button",
              {
                type: "button",
                className: "b05-track-btn" + (tr.enabled ? "" : " is-disabled"),
                disabled: !tr.enabled,
                "aria-disabled": !tr.enabled ? "true" : false,
                onClick: () => {
                  if (tr.enabled) selectTrack(tr.id);
                }
              },
              h("span", { className: "b05-track-badge" }, tr.badge),
              h("strong", { className: "b05-track-title" }, tr.title),
              h("span", { className: "b05-track-meta" }, tr.meta)
            )
          )
        )
      )
    );
    return wrap;
  }

  /* ==================== UNIFIED CLIP PLAYER (CLIP 1, 2, 3 · M-17 · M-18 · M-24 · M-28) ==================== */
  function renderClipPlayerStage(vidCfg, sceneIndexKey, clipNum) {
    const scenes = vidCfg.scenes || [];
    const curIdx = Math.max(0, Math.min(scenes.length - 1, state[sceneIndexKey] || 0));
    const curScene = scenes[curIdx] || {};
    const isPlayingThis = playbackClipNum === clipNum;
    const chapters = vidCfg.chapters || [];
    const isMp4Ready = Boolean(vidCfg.mp4Ready);
    const wrap = h("div", { className: "b05-clip-stage-wrap" });

    if (isMp4Ready) {
      const videoEl = h(
        "video",
        {
          id: `b05-video-player-${clipNum}`,
          className: "b05-video-player",
          controls: "true",
          playsinline: "true",
          preload: "metadata",
          poster: vidCfg.poster || ""
        },
        h("source", { src: vidCfg.src || "", type: "video/mp4" }),
        h("track", { kind: "subtitles", srclang: "vi", label: "Tiếng Việt", src: vidCfg.vtt || "", default: "true" })
      );
      wrap.appendChild(
        h(
          "div",
          { className: "b05-stage-card" },
          h(
            "div",
            { className: "b05-stage-head" },
            h("span", { className: "b05-eyebrow" }, vidCfg.eyebrow),
            h("h1", { className: "b05-h1-compact" }, vidCfg.headline)
          ),
          h("div", { className: "b05-video-box" }, videoEl),
          h(
            "div",
            { className: "b05-mobile-zoom-bar" },
            h("span", null, vidCfg.mobileHint || "📱 Trên điện thoại, chạm nút bên phải để phóng ngang toàn màn hình."),
            h(
              "button",
              {
                type: "button",
                id: `b05-fullscreen-btn-${clipNum}`,
                className: "b05-fullscreen-btn",
                onClick: () => {
                  const box = videoEl.parentElement;
                  if (videoEl.webkitEnterFullscreen) videoEl.webkitEnterFullscreen();
                  else if (box && box.requestFullscreen) box.requestFullscreen();
                }
              },
              "⛶ Phóng toàn màn hình ngang"
            )
          ),
          chapters.length
            ? h(
                "div",
                { className: "b05-chapters-row", role: "group", "aria-label": "Mục lục mốc thời gian tua nhanh" },
                ...chapters.map((ch) =>
                  h(
                    "button",
                    {
                      type: "button",
                      className: "b05-chap-chip",
                      onClick: () => {
                        videoEl.currentTime = ch.sec;
                        videoEl.play().catch(() => {});
                      }
                    },
                    ch.label
                  )
                )
              )
            : null
        )
      );
      if (vidCfg.bridgeTip) {
        wrap.appendChild(
          h(
            "details",
            { className: "b05-compact-details", style: "margin-top:10px;" },
            h("summary", null, "💡 Lưu ý giao diện thật & cách bấm nút ▾"),
            h("p", { style: "margin:0;font-size:13.5px;line-height:1.5;color:var(--ink-secondary);" }, vidCfg.bridgeTip.replace(/^💡\s*/, ""))
          )
        );
      }
      return wrap;
    }

    const activeChapIdx = chapters.findIndex((ch) => curScene.chapterLabel && ch.label === curScene.chapterLabel);
    const captionChildren = [
      h(
        "div",
        { className: "b05-sb-caption-text" },
        h("span", { className: "b05-sb-badge" }, `Cảnh ${curIdx + 1}/${scenes.length}`),
        h("span", null, curScene.caption || "")
      )
    ];

    const sbStageBox = h(
      "div",
      { className: "b05-storyboard-stage", id: `b05-storyboard-stage-${clipNum}` },
      h(
        "button",
        {
          type: "button",
          id: `b05-theater-close-btn-${clipNum}`,
          className: "b05-theater-close-btn",
          "aria-label": "Đóng chế độ toàn màn hình ngang",
          onClick: () => {
            exitTheaterIfActive(true);
            render();
          }
        },
        "× Đóng"
      ),
      h(
        "div",
        { className: "b05-sb-img-wrap" },
        h("img", {
          id: `b05-sb-photo-${clipNum}`,
          className: "b05-sb-photo",
          src: curScene.img || "",
          alt: curScene.chapterLabel || `Cảnh ${curIdx + 1}`
        })
      ),
      h("div", { className: "b05-sb-caption-bar" }, ...captionChildren),
      h(
        "div",
        { className: "b05-sb-controls" },
        h(
          "button",
          {
            type: "button",
            id: `b05-sb-prev-${clipNum}`,
            className: "b05-sb-btn",
            disabled: curIdx <= 0,
            onClick: () => {
              stopStoryboardPlayback(true);
              state[sceneIndexKey] = Math.max(0, curIdx - 1);
              saveState();
              render();
            }
          },
          "← Cảnh trước"
        ),
        h(
          "button",
          {
            type: "button",
            id: `b05-sb-play-btn-${clipNum}`,
            className: "b05-sb-play-btn" + (isPlayingThis ? " playing" : ""),
            onClick: () => toggleStoryboardPlayback(clipNum, scenes, sceneIndexKey)
          },
          isPlayingThis ? "⏸ Tạm dừng" : "▶ Phát thử mạch clip"
        ),
        h(
          "button",
          {
            type: "button",
            className: "b05-sb-speed-btn",
            "aria-label": "Đổi tốc độ xem thử",
            onClick: () => {
              playbackSpeed = playbackSpeed === 1 ? 1.5 : 1;
              if (playbackClipNum === clipNum) startStoryboardPlayback(clipNum, scenes, sceneIndexKey);
              else render();
            }
          },
          `${playbackSpeed}×`
        ),
        h(
          "button",
          {
            type: "button",
            id: `b05-sb-next-${clipNum}`,
            className: "b05-sb-btn",
            disabled: curIdx >= scenes.length - 1,
            onClick: () => {
              stopStoryboardPlayback(true);
              state[sceneIndexKey] = Math.min(scenes.length - 1, curIdx + 1);
              saveState();
              render();
            }
          },
          "Cảnh sau →"
        )
      )
    );

    const mobileZoomBar = h(
      "div",
      { className: "b05-mobile-zoom-bar" },
      h("span", null, vidCfg.mobileHint || "📱 Chạm nút để xem toàn màn hình ngang trên điện thoại."),
      h(
        "button",
        {
          type: "button",
          id: `b05-fullscreen-btn-${clipNum}`,
          className: "b05-fullscreen-btn",
          onClick: (ev) => {
            theaterFocusRestoreEl = ev.currentTarget;
            theaterActive = true;
            theaterClipNum = clipNum;
            document.body.classList.add("b05-theater-active");
            render();
            const closeBtn = document.getElementById(`b05-theater-close-btn-${clipNum}`);
            if (closeBtn) closeBtn.focus();
          }
        },
        "⛶ Phóng toàn màn hình ngang"
      )
    );

    const chapterRow = chapters.length
      ? h(
          "div",
          { className: "b05-chapters-row", role: "group", "aria-label": "Mục lục mốc thời gian tua nhanh" },
          ...chapters.map((ch, cIdx) =>
            h(
              "button",
              {
                type: "button",
                className: "b05-chap-chip" + (cIdx === activeChapIdx || (activeChapIdx < 0 && cIdx === curIdx) ? " active" : ""),
                onClick: () => {
                  const targetScene = scenes.findIndex((s) => s.chapterLabel === ch.label);
                  state[sceneIndexKey] = targetScene >= 0 ? targetScene : Math.min(cIdx, scenes.length - 1);
                  saveState();
                  if (playbackClipNum === clipNum) startStoryboardPlayback(clipNum, scenes, sceneIndexKey);
                  else render();
                }
              },
              ch.label
            )
          )
        )
      : null;

    wrap.appendChild(
      h(
        "div",
        { className: "b05-stage-card" },
        h(
          "div",
          { className: "b05-stage-head" },
          h("span", { className: "b05-eyebrow" }, vidCfg.eyebrow),
          h("h1", { className: "b05-h1-compact" }, vidCfg.headline)
        ),
        sbStageBox,
        mobileZoomBar,
        chapterRow
      )
    );
    if (vidCfg.bridgeTip) {
      wrap.appendChild(
        h(
          "details",
          { className: "b05-compact-details", style: "margin-top:10px;" },
          h("summary", null, "💡 Lưu ý giao diện thật & cách bấm nút ▾"),
          h("p", { style: "margin:0;font-size:13.5px;line-height:1.5;color:var(--ink-secondary);" }, vidCfg.bridgeTip.replace(/^💡\s*/, ""))
        )
      );
    }
    return wrap;
  }

  function renderScienceDetails() {
    const sci = DATA.scienceNotes || {};
    const pts = sci.points || [];
    if (!pts.length) return null;
    return h(
      "details",
      { className: "b05-details-box" },
      h("summary", null, sci.summary || "Vì sao cách làm này hiệu quả? & Lưu ý từ Google"),
      ...pts.map((pt) =>
        h(
          "div",
          { style: "margin-top:10px;" },
          h("strong", { style: "display:block;font-size:13.8px;color:var(--ink);" }, pt.title),
          h("p", { style: "margin:3px 0 0;font-size:13.5px;line-height:1.5;color:var(--ink-secondary);" }, pt.body)
        )
      )
    );
  }

  /* ==================== CÂU HỎI HIỂU NHANH GIỮA CÁC CLIP (FB-06) ==================== */
  function renderInlineQuickCheck(actId, clipTitle) {
    const act = getActivity(actId);
    const qs = (act && act.questionsAdult) || [];
    if (!qs.length) return null;
    const letters = ["A", "B", "C", "D"];
    const allRight = isQuizActivityPassed(actId, state);

    return h(
      "div",
      { id: "b05-quickcheck-box", className: "b05-card b05-quickcheck-card" },
      h("div", { className: "b05-eyebrow" }, `KIỂM NHANH HIỂU BÀI · ${clipTitle}`),
      h("h2", { style: "margin:0 0 10px;font-size:18px;font-weight:800;" }, "Trả lời đúng 2 câu hỏi ngắn để mở tiếp chặng sau"),
      quizAdvanceWarning && !allRight
        ? h("div", { className: "b05-warn-banner", role: "alert" }, "Cần chọn đáp án đúng cho cả 2 câu hỏi dưới đây mới mở được chặng tiếp theo.")
        : null,
      ...qs.map((q, qi) => {
        const chosen = state.quizAnswers[q.id];
        const hasAns = chosen !== undefined;
        const isCorrect = hasAns && chosen === q.answer;
        return h(
          "div",
          { className: "b05-quickcheck-item" + (isCorrect ? " is-done" : "") },
          h("div", { style: "font-weight:800;font-size:15px;margin-bottom:8px;" }, `Câu ${qi + 1}/2: ${q.prompt}`),
          h(
            "div",
            { className: "b05-quiz-options" },
            ...q.options.map((opt, oi) => {
              const isSelected = chosen === oi;
              let cls = "b05-opt-btn";
              if (hasAns) {
                if (isSelected && isCorrect) cls += " is-correct";
                else if (isSelected && !isCorrect) cls += " is-wrong";
                else if (!isCorrect && oi === q.answer) cls += " is-dim";
              }
              return h(
                "button",
                {
                  type: "button",
                  className: cls,
                  "aria-pressed": String(isSelected),
                  onClick: () => {
                    clearQuizGuardAndToast();
                    state.quizAnswers[q.id] = oi;
                    saveState();
                    render();
                  }
                },
                h("span", { className: "b05-opt-letter" }, letters[oi]),
                h("span", { className: "b05-opt-text" }, opt)
              );
            })
          ),
          hasAns
            ? h(
                "div",
                { className: "b05-quiz-fb " + (isCorrect ? "is-correct" : "is-wrong") },
                (isCorrect ? "✓ " : "✗ ") + (q.explanations[chosen] || "")
              )
            : null
        );
      })
    );
  }

  /* ==================== TRANG 1, 2, 3, 4, 5 ==================== */
  function renderClipWithQuickCheckStep(clipKey, clipNum, actId, clipLabel) {
    const vidCfg = (DATA.clips || {})[clipKey] || {};
    const sceneKey = clipNum === 1 ? "clip1SceneIndex" : clipNum === 2 ? "clip2SceneIndex" : "clip3SceneIndex";
    const container = h("div", null);
    container.appendChild(renderClipPlayerStage(vidCfg, sceneKey, clipNum));
    if (actId) container.appendChild(renderInlineQuickCheck(actId, clipLabel));
    if (clipNum === 1) container.appendChild(renderScienceDetails());
    return container;
  }

  function renderToggleStep() {
    const sw = DATA.signalSwitch || {};
    const isB = Boolean(state.toggleModeB);
    const metrics = sw.metrics || [];
    return h(
      "div",
      { className: "b05-card b05-toggle-hero" },
      h("div", { className: "b05-eyebrow" }, sw.eyebrow || "TRANG 2 / 7 · CÔNG TẮC TÍN HIỆU"),
      h("h1", { style: "margin:4px 0 8px;font-size:21px;font-weight:800;line-height:1.3;" }, sw.title),
      h(
        "div",
        { className: "b05-mode-switch", role: "group", "aria-label": "Chọn cách tạo bộ ảnh" },
        h(
          "button",
          {
            type: "button",
            id: "b05-mode-a-btn",
            className: "b05-mode-btn" + (!isB ? " active-warn" : ""),
            "aria-pressed": String(!isB),
            onClick: () => {
              state.toggleModeB = false;
              saveState();
              render();
            }
          },
          sw.modeALabel
        ),
        h(
          "button",
          {
            type: "button",
            id: "b05-mode-b-btn",
            className: "b05-mode-btn" + (isB ? " active-good" : ""),
            "aria-pressed": String(isB),
            onClick: () => {
              state.toggleModeB = true;
              saveState();
              render();
            }
          },
          sw.modeBLabel
        )
      ),
      h(
        "div",
        { className: "b05-metrics-grid" },
        ...metrics.map((m) =>
          h(
            "div",
            { className: "b05-metric-box " + (isB ? "state-good" : "state-warn") },
            h("div", { className: "b05-metric-label" }, m.label),
            h("div", { className: "b05-metric-value" }, isB ? m.modeBValue : m.modeAValue),
            h("div", { className: "b05-metric-note" }, isB ? m.modeBNote : m.modeANote)
          )
        )
      ),
      h(
        "p",
        { className: "b05-toggle-caption", style: "margin:14px 0 0;font-size:13.8px;color:var(--ink-secondary);line-height:1.5;" },
        isB ? sw.captionB : sw.captionA
      )
    );
  }

  function renderHingeQuizStep() {
    const act = getActivity("quiz-hinge");
    const qs = (act && act.questionsAdult) || [];
    const curIdx = Math.max(0, Math.min(qs.length - 1, state.hingeSubIndex || 0));
    const q = qs[curIdx];
    if (!q) return h("div", { className: "b05-card" }, "Chưa có dữ liệu câu hỏi.");

    const chosen = state.quizAnswers[q.id];
    const hasAns = chosen !== undefined;
    const isCorrect = hasAns && chosen === q.answer;
    const letters = ["A", "B", "C", "D"];

    const dotsRow = h(
      "div",
      { className: "b05-quiz-dots" },
      ...qs.map((qq, qi) => {
        const a = state.quizAnswers[qq.id];
        let cls = "b05-dot";
        if (qi === curIdx) cls += " is-cur";
        if (a !== undefined) cls += a === qq.answer ? " is-done" : " is-wrong";
        return h("span", { className: cls, title: `Câu ${qi + 1}` });
      })
    );

    const optionsList = h(
      "div",
      { className: "b05-quiz-options" },
      ...q.options.map((opt, oi) => {
        const isSelected = chosen === oi;
        let cls = "b05-opt-btn";
        if (hasAns) {
          if (isSelected && isCorrect) cls += " is-correct";
          else if (isSelected && !isCorrect) cls += " is-wrong";
          else if (!isCorrect && oi === q.answer) cls += " is-dim";
        }
        return h(
          "button",
          {
            type: "button",
            className: cls,
            "aria-pressed": String(isSelected),
            onClick: () => {
              clearQuizGuardAndToast();
              state.quizAnswers[q.id] = oi;
              saveState();
              render();
            }
          },
          h("span", { className: "b05-opt-letter" }, letters[oi]),
          h("span", { className: "b05-opt-text" }, opt)
        );
      })
    );

    return h(
      "div",
      { className: "b05-card" },
      h(
        "div",
        { className: "b05-quiz-topbar" },
        h("div", { className: "b05-eyebrow", style: "margin:0;" }, `Câu ${curIdx + 1} / ${qs.length}`),
        dotsRow
      ),
      h("h1", { className: "b05-quiz-prompt" }, q.prompt),
      quizAdvanceWarning && !hasAns
        ? h("div", { className: "b05-warn-banner", role: "alert" }, "Hãy chọn một phương án để xem giải thích trước khi bấm qua câu tiếp theo.")
        : null,
      quizAdvanceWarning && hasAns && !isCorrect
        ? h("div", { className: "b05-warn-banner", role: "alert" }, "Đáp án đang chọn chưa đúng — bạn hãy chọn lại phương án đúng để qua Xưởng thực hành.")
        : null,
      optionsList,
      hasAns
        ? h(
            "div",
            { className: "b05-quiz-fb " + (isCorrect ? "is-correct" : "is-wrong") },
            (isCorrect ? "✓ " : "✗ ") + (q.explanations[chosen] || "")
          )
        : null
    );
  }

  /* ==================== TRANG 6 / 7: XƯỞNG VIỆC THẬT (3 PHA THU GỌN + STICKER M-29) ==================== */
  function buildB05CoachRow(initialCoach) {
    const img = h("img", {
      className: "b05-coach-sticker",
      src: stickerPath(initialCoach.sticker),
      alt: ""
    });
    const bubble = h("div", {
      className: "b05-coach-bubble",
      "aria-live": "polite"
    });
    bubble.innerHTML = initialCoach.html;
    workshopLastCoachKey = initialCoach.key;
    return { row: h("div", { className: "b05-coach-row" }, img, bubble), img, bubble };
  }

  function getB05CoachState(phase) {
    const hasStep2 = isStep2FieldsComplete(state);
    const hasModel = Boolean(state.pairModelFile.trim());
    const hasValidPage = (state.trackedPages || []).some(isTrackedPageValid) && !hasUnmatchedPageRow(state);
    const hasPair = isBeforeAfterComplete(state);

    if (phase === 1) {
      return {
        key: "p1",
        sticker: "Transparent-01-Chi-Tay-Dan-Chuyen.png",
        html: "Chọn 1 đường nguồn rồi bấm nút sang Bước 2 nhé!"
      };
    }
    if (phase === 2) {
      if (hasStep2) {
        return {
          key: "p2-ready",
          sticker: "Transparent-08-Hai-Tay-Gio-Like.png",
          html: "Đủ mẫu rồi! Bấm nút sang <strong>Bước 3</strong> kiểm ảnh nhé."
        };
      }
      return {
        key: "p2-fill",
        sticker: "Transparent-04-Ghi-Chep-Nghi-Truoc.png",
        html: "Tách rõ <strong>Chi tiết giữ</strong> và <strong>Phần đổi</strong> trước khi vẽ!"
      };
    }
    if (isPracticeWorkshopReady(state)) {
      return {
        key: "p3-done",
        sticker: "Transparent-08-Hai-Tay-Gio-Like.png",
        html: "Xong Xưởng rồi! Chép lệnh hoặc sang <strong>Đúc kết 4F</strong> nhé."
      };
    }
    if (!hasValidPage) {
      return {
        key: "p3-pages",
        sticker: "Transparent-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
        html: "Ghi tên tệp 2K khớp Bài 04 ở bảng trên nhé!"
      };
    }
    if (!hasModel) {
      return {
        key: "p3-model",
        sticker: "Transparent-04-Ghi-Chep-Nghi-Truoc.png",
        html: "Ghi tên tệp <strong>Ảnh Bảng mẫu chuẩn</strong> rồi kiểm ảnh!"
      };
    }
    if (!hasPair) {
      return {
        key: "p3-pair",
        sticker: "Transparent-05-Chong-Cam-Suy-Ngam.png",
        html: "Điền đủ nhật ký <strong>Cặp Trước – Sau</strong> bên dưới nhé!"
      };
    }
    if (!isStep2FieldsComplete(state)) {
      return {
        key: "p3-step2",
        sticker: "Transparent-04-Ghi-Chep-Nghi-Truoc.png",
        html: "Quay lại Bước 2 điền đủ 6 ô Chốt mẫu nhé."
      };
    }
    return {
      key: "p3-copy",
      sticker: "Transparent-01-Chi-Tay-Dan-Chuyen.png",
      html: "Bấm nút <strong>Chép lệnh nhờ Gia sư</strong> ở cuối trang nhé!"
    };
  }

  function updateB05CoachInPlace(coachRefs, phase) {
    if (!coachRefs) return;
    const next = getB05CoachState(phase);
    if (next.key === workshopLastCoachKey) return;
    workshopLastCoachKey = next.key;
    const nextSrc = stickerPath(next.sticker);
    if (coachRefs.img.getAttribute("src") !== nextSrc) {
      coachRefs.img.src = nextSrc;
      coachRefs.img.classList.remove("is-entering");
      void coachRefs.img.offsetWidth;
      coachRefs.img.classList.add("is-entering");
    }
    coachRefs.bubble.innerHTML = next.html;
    coachRefs.bubble.classList.remove("is-entering");
    void coachRefs.bubble.offsetWidth;
    coachRefs.bubble.classList.add("is-entering");
  }

  function renderWorkshopStep() {
    const ws = DATA.workshop || {};
    const curPhase = resolveWorkshopPhase();
    const curTab = VALID_TABS.has(state.workshopTab) ? state.workshopTab : "drive-docs-b4";
    const packs = ws.samplePacks || [];
    const step1Done = workshopSourcePicked || Boolean(state.chuDe.trim() || state.scqS.trim());
    const hasStep2 = isStep2FieldsComplete(state);
    const hasStep3 = Boolean(
      state.pairModelFile.trim() &&
      (state.trackedPages || []).some(isTrackedPageValid) &&
      !hasUnmatchedPageRow(state) &&
      isBeforeAfterComplete(state) &&
      state.copiedTutorPrompt
    );

    let activeCoachRefs = null;

    function buildMiniSteps() {
      const steps = [
        { p: 1, label: "① Nguồn", cls: curPhase === 1 ? "active" : step1Done ? "done" : "" },
        { p: 2, label: "② Chốt mẫu", cls: curPhase === 2 ? "active" : hasStep2 ? "done" : "" },
        { p: 3, label: "③ Kiểm ảnh", cls: curPhase === 3 ? "active" : hasStep3 ? "done" : "" }
      ];
      return h(
        "div",
        { className: "b05-mini-steps", role: "tablist", "aria-label": "3 bước thực hành" },
        ...steps.map((it) =>
          h(
            "button",
            {
              type: "button",
              className: "b05-mini-step " + it.cls,
              onClick: () => {
                workshopPhase = it.p;
                render();
              }
            },
            it.label
          )
        )
      );
    }

    const miniStepsWrap = h("div", null, buildMiniSteps());
    function refreshLiveIndicators() {
      miniStepsWrap.replaceChildren(buildMiniSteps());
      updateB05CoachInPlace(activeCoachRefs, curPhase);
      renderSidebar(false);
      const nextBtn = document.getElementById("dock-next-btn");
      if (nextBtn) {
        if (curPhase === 2) nextBtn.classList.toggle("is-locked-visual", !isStep2FieldsComplete(state));
        else if (curPhase === 3) nextBtn.classList.toggle("is-locked-visual", !isPracticeWorkshopReady(state));
      }
    }

    const tabsBar = h(
      "div",
      { className: "b05-source-tabs", role: "tablist", "aria-label": "Ba đường chuẩn bị kịch bản" },
      ...[
        { id: "drive-docs-b4", label: "🎯 Tab 1 · Drive / Docs (Bài 04)" },
        { id: "nap-tep-rieng", label: "📁 Tab 2 · Nạp tệp riêng" },
        { id: "kich-ban-mau", label: "📚 Tab 3 · 3 Kịch bản mẫu" }
      ].map((tb) =>
        h(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": String(curTab === tb.id),
            className: "b05-source-tab" + (curTab === tb.id ? " active" : ""),
            onClick: () => {
              invalidateCopyState();
              state.workshopTab = tb.id;
              workshopSourcePicked = true;
              saveState();
              render();
            }
          },
          tb.label
        )
      )
    );

    let tabPanel = null;
    if (curTab === "drive-docs-b4") {
      tabPanel = h(
        "div",
        { className: "b05-source-panel" },
        h(
          "p",
          { style: "margin:0;font-size:13.8px;line-height:1.48;" },
          "Mở lại ",
          h("strong", null, "Bản Google Docs Kịch bản 6–10 trang"),
          " đã chốt từ Bài 04 trong Google Drive (đủ 4 mục: ",
          h("em", null, "Tiêu đề · Lời dẫn · Mô tả cảnh minh họa · Căn cứ trích dẫn"),
          ") để tự lọc ",
          h("strong", null, "Chi tiết phải giữ / được đổi"),
          " ở Bước 2."
        )
      );
    } else if (curTab === "nap-tep-rieng") {
      tabPanel = h(
        "div",
        { className: "b05-source-panel" },
        h(
          "div",
          { style: "display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:6px;" },
          h(
            "button",
            {
              type: "button",
              className: "btn-secondary",
              style: "padding:7px 12px;font-size:13.2px;",
              onClick: () => {
                const inp = document.getElementById("b05-local-doc-input");
                if (inp) inp.click();
              }
            },
            "📂 Chọn tệp kịch bản (.txt / .md / .docx / .pdf)"
          ),
          h("input", {
            type: "file",
            id: "b05-local-doc-input",
            accept: ".txt,.md,.docx,.pdf",
            hidden: true,
            onChange: (ev) => {
              const f = ev.target.files && ev.target.files[0];
              if (!f) return;
              const baseName = f.name.replace(/\.[^.]+$/, "").slice(0, MAX_TEXT_LEN);
              invalidateCopyState();
              workshopSourcePicked = true;
              if (!state.chuDe.trim()) state.chuDe = baseName;
              if (/\.(txt|md)$/i.test(f.name)) {
                const rd = new FileReader();
                rd.onload = () => {
                  const text = String(rd.result || "").slice(0, 4000);
                  if (!state.chiTietDoi.trim()) state.chiTietDoi = text;
                  saveState();
                  showToast(`Đã nạp nội dung từ tệp “${f.name}”!`);
                  render();
                };
                rd.readAsText(f);
              } else {
                saveState();
                showToast(`Đã nhận tên tệp “${f.name}” — bạn dán phần mô tả từng trang vào Bước 2 nhé!`);
                render();
              }
            }
          })
        ),
        h("p", { style: "margin:0;font-size:13.2px;color:var(--ink-secondary);line-height:1.42;" }, "Phù hợp khi bạn có cẩm nang nội bộ hoặc truyện tranh gia đình muốn tự phác sườn 6–10 trang.")
      );
    } else {
      tabPanel = h(
        "div",
        { className: "b05-source-panel" },
        h(
          "p",
          { style: "margin:0 0 8px;font-size:13.4px;color:var(--ink-secondary);line-height:1.4;" },
          "Bấm 1 kịch bản mẫu dưới đây để nạp chủ đề & khung S–C–Q (tự lọc ",
          h("strong", null, "Chi tiết giữ / đổi"),
          " ở Bước 2 để rèn kỹ năng thật):"
        ),
        h(
          "div",
          { className: "b05-topic-row" },
          ...packs.map((pk) =>
            h(
              "button",
              {
                type: "button",
                className: "b05-topic-chip" + (state.chuDe === pk.chuDe ? " active" : ""),
                onClick: () => {
                  const anyStep2 = Boolean(state.chuDe.trim() || state.scqS.trim() || state.scqC.trim() || state.scqQ.trim());
                  if (anyStep2 && !window.confirm("Bạn đã có nội dung đang nhập. Nạp chủ đề kịch bản mẫu này sẽ thay thế chủ đề và S–C–Q hiện tại — tiếp tục?")) {
                    return;
                  }
                  invalidateCopyState();
                  workshopSourcePicked = true;
                  state.chuDe = pk.chuDe;
                  state.scqS = pk.scqS;
                  state.scqC = pk.scqC;
                  state.scqQ = pk.scqQ;
                  saveState();
                  showToast(`Đã nạp khung “${pk.label}” — bấm nút góc phải dưới sang Bước 2 nhé!`);
                  render();
                }
              },
              pk.label
            )
          )
        ),
        h(
          "details",
          { className: "b05-compact-details", style: "margin:10px 0 0;" },
          h("summary", null, "Xem tệp gốc & gợi ý lọc Chi tiết giữ / đổi ▾"),
          h(
            "div",
            { className: "b05-files-row", style: "margin-bottom:8px;" },
            ...packs.map((pk) =>
              h("a", { className: "b05-file-link", href: pk.file, target: "_blank", rel: "noopener" }, `📄 ${pk.label}`)
            )
          ),
          h(
            "p",
            { style: "margin:4px 0 8px;font-size:13px;color:var(--ink-secondary);" },
            "Nếu cần đối chiếu nhanh hoặc mở tệp mẫu trực tiếp qua file:// không tiện, bấm nút bên dưới để điền gợi ý vào Bước 2:"
          ),
          h(
            "div",
            { className: "b05-topic-row" },
            ...packs.map((pk) =>
              h(
                "button",
                {
                  type: "button",
                  className: "b05-mini-btn",
                  onClick: () => {
                    const hasAnyWillOverwrite = Boolean(
                      state.chuDe.trim() ||
                      state.scqS.trim() ||
                      state.scqC.trim() ||
                      state.scqQ.trim() ||
                      state.chiTietGiu.trim() ||
                      state.chiTietDoi.trim()
                    );
                    if (hasAnyWillOverwrite && !window.confirm("Điền gợi ý sẽ thay thế toàn bộ 6 ô Chủ đề, S–C–Q và Chi tiết giữ / đổi hiện tại. Bạn có chắc muốn ghi đè?")) {
                      return;
                    }
                    invalidateCopyState();
                    workshopSourcePicked = true;
                    state.chuDe = pk.chuDe;
                    state.scqS = pk.scqS;
                    state.scqC = pk.scqC;
                    state.scqQ = pk.scqQ;
                    state.chiTietGiu = pk.chiTietGiu;
                    state.chiTietDoi = pk.chiTietDoi;
                    saveState();
                    workshopPhase = 2;
                    render();
                    showToast(`Đã điền gợi ý mẫu “${pk.label}” vào Bước 2!`);
                  }
                },
                `Điền gợi ý: ${pk.label}`
              )
            )
          )
        )
      );
    }

    const phase1Summary = h(
      "div",
      { className: "b05-phase-bar" + (step1Done ? "" : " is-pending") },
      h("span", { className: "b05-phase-status" }, step1Done ? `✓ Đã xong: ${TAB_LABELS[curTab]}` : `Bước 1: Đang chọn ${TAB_LABELS[curTab]}`),
      h("div", { style: "display:flex;gap:8px;flex-wrap:wrap;" }, h("button", { type: "button", className: "b05-mini-btn", onClick: () => { workshopPhase = 1; render(); } }, "Sửa ▾"))
    );

    const phase1Full = h(
      "div",
      { className: "b05-substep" },
      h("div", { className: "b05-substep-head" }, h("span", { className: "b05-num-pill" }, "1"), h("strong", null, "Chọn đường kịch bản đầu vào & mở Gemini")),
      h("div", { className: "b05-tool-bar" }, ws.toolBoxNote),
      tabsBar,
      tabPanel
    );

    function makeTextarea(id, label, placeholder, value, onChangeFn) {
      const ta = h("textarea", { id, className: "b05-textarea", placeholder, maxlength: MAX_TEXT_LEN });
      ta.value = clipVal(value || "");
      ta.addEventListener("input", () => {
        if (ta.value.length > MAX_TEXT_LEN) ta.value = ta.value.slice(0, MAX_TEXT_LEN);
        invalidateCopyState();
        onChangeFn(ta.value);
        fitTextareaHeight(ta);
        saveState();
        refreshLiveIndicators();
      });
      return h("div", { className: "b05-field" }, h("label", { className: "b05-label", for: id }, label), ta);
    }

    const phase2Summary = h(
      "div",
      { className: "b05-phase-bar" + (hasStep2 ? "" : " is-pending") },
      h(
        "span",
        { className: "b05-phase-status" },
        hasStep2 ? `✓ Đã xong: Chốt mẫu “${state.chuDe.trim().slice(0, 38)}”` : "Bước 2: Chốt Bảng mẫu chuẩn S–C–Q & Chi tiết giữ/đổi"
      ),
      h("button", { type: "button", className: "b05-mini-btn", onClick: () => { workshopPhase = 2; render(); } }, hasStep2 ? "Sửa ▾" : "Mở bước 2 ▾")
    );

    const pocketPreviewEl = h("pre", { className: "b05-pre-block", id: "b05-pocket-preview" }, buildPocketPromptStepA() + "\n\n---\n\n" + buildPocketPromptStepB());

    const phase2Full = h(
      "div",
      { className: "b05-substep" },
      h("div", { className: "b05-substep-head" }, h("span", { className: "b05-num-pill" }, "2"), h("strong", null, "Mình nghĩ trước: Khung S–C–Q & Chi tiết PHẢI GIỮ / ĐƯỢC ĐỔI")),
      makeTextarea("b05-chude", "Ô 0 · Tên Đồ án / Bộ ảnh đang vẽ", "VD: Cẩm nang nhân viên mới Quán trà anh Nam (6 trang)", state.chuDe, (v) => { state.chuDe = v; pocketPreviewEl.textContent = buildPocketPromptStepA() + "\n\n---\n\n" + buildPocketPromptStepB(); }),
      h(
        "div",
        { className: "b05-scq-grid" },
        makeTextarea("b05-s", "1. S (Hoàn cảnh)", "Bộ ảnh phục vụ việc gì, sạch chữ và cùng tỷ lệ nào?", state.scqS, (v) => { state.scqS = v; }),
        makeTextarea("b05-c", "2. C (Cái khó)", "Nếu vẽ rời dễ lệch mặt hoặc sai món gì?", state.scqC, (v) => { state.scqC = v; }),
        makeTextarea("b05-q", "3. Q (Câu hỏi / Mục tiêu)", "Cần tạo Ảnh Bảng mẫu chuẩn gồm những gì trước?", state.scqQ, (v) => { state.scqQ = v; })
      ),
      makeTextarea("b05-giu", "Ô 4 · Chi tiết PHẢI GIỮ cố định (Ảnh Bảng mẫu chuẩn)", "Ngoại hình & đồng phục nhân vật hư cấu, đạo cụ theo công đoạn, tông màu, tỷ lệ 16:9, luật sạch chữ.", state.chiTietGiu, (v) => { state.chiTietGiu = v; pocketPreviewEl.textContent = buildPocketPromptStepA() + "\n\n---\n\n" + buildPocketPromptStepB(); }),
      makeTextarea("b05-doi", "Ô 5 · Chi tiết ĐƯỢC PHÉP ĐỔI & Sườn 6–10 trang từ Bài 04", "Mỗi trang 1 dòng: Trang số · Tư thế/biểu cảm · Góc nhìn/bối cảnh cụ thể.", state.chiTietDoi, (v) => { state.chiTietDoi = v; pocketPreviewEl.textContent = buildPocketPromptStepA() + "\n\n---\n\n" + buildPocketPromptStepB(); }),
      h(
        "details",
        { className: "b05-compact-details" },
        h("summary", null, "Xem 2 câu lệnh bỏ túi tạo Mẫu gốc & Vẽ từng trang ▾"),
        h("p", { style: "margin:0 0 6px;font-size:13px;color:var(--ink-secondary);" }, "Gợi ý đọc đối chiếu khi gõ trên Gemini (nút chép chính dành cho Gia sư nằm ở Bước 3):"),
        pocketPreviewEl
      )
    );

    const trackedPageCards = (state.trackedPages || []).map((p, idx) => {
      const pNumId = `b05-page-num-${idx}`;
      const pStatId = `b05-page-status-${idx}`;
      const pB4Id = `b05-page-matchb4-${idx}`;
      const pFileId = `b05-page-file-${idx}`;

      const numIn = h("input", {
        type: "text",
        id: pNumId,
        className: "b05-input",
        maxlength: 30,
        value: p.pageNum || String(idx + 1),
        placeholder: String(idx + 1)
      });
      numIn.addEventListener("input", () => {
        invalidateCopyState();
        state.trackedPages[idx].pageNum = numIn.value.slice(0, 30);
        saveState();
        refreshLiveIndicators();
      });

      const statSel = h(
        "select",
        { id: pStatId, className: "b05-input" },
        h("option", { value: "dung-mau", selected: p.status !== "lech-mau-da-sua" }, "Đúng mẫu"),
        h("option", { value: "lech-mau-da-sua", selected: p.status === "lech-mau-da-sua" }, "Lệch mẫu (đã sửa)")
      );
      statSel.addEventListener("change", () => {
        invalidateCopyState();
        state.trackedPages[idx].status = statSel.value;
        saveState();
      });

      const b4Sel = h(
        "select",
        { id: pB4Id, className: "b05-input" },
        h("option", { value: "da-khop", selected: p.matchB4 !== "chua-khop" }, "Khớp Mô tả & Căn cứ Bài 04"),
        h("option", { value: "chua-khop", selected: p.matchB4 === "chua-khop" }, "Chưa khớp · cần chỉnh lại")
      );
      b4Sel.addEventListener("change", () => {
        invalidateCopyState();
        state.trackedPages[idx].matchB4 = b4Sel.value;
        saveState();
        refreshLiveIndicators();
      });

      const fileIn = h("input", {
        type: "text",
        id: pFileId,
        className: "b05-input",
        maxlength: MAX_TEXT_LEN,
        value: clipVal(p.fileName || ""),
        placeholder: `VD: 0${idx + 1}-trang-${idx + 1}-2k.jpeg`
      });
      fileIn.addEventListener("input", () => {
        if (fileIn.value.length > MAX_TEXT_LEN) fileIn.value = fileIn.value.slice(0, MAX_TEXT_LEN);
        invalidateCopyState();
        state.trackedPages[idx].fileName = fileIn.value;
        saveState();
        refreshLiveIndicators();
      });

      return h(
        "div",
        { className: "b05-page-card" },
        h(
          "div",
          { className: "b05-page-head" },
          h("strong", null, `Ảnh từng trang #${idx + 1}`),
          (state.trackedPages || []).length > 1
            ? h(
                "button",
                {
                  type: "button",
                  className: "b05-page-del",
                  onClick: () => {
                    if (p.fileName && p.fileName.trim() && !window.confirm(`Xóa dòng kiểm Trang #${idx + 1}?`)) return;
                    invalidateCopyState();
                    state.trackedPages.splice(idx, 1);
                    saveState();
                    render();
                  }
                },
                "Xóa"
              )
            : null
        ),
        h(
          "div",
          { className: "b05-page-grid" },
          h("div", { className: "b05-field" }, h("label", { className: "b05-label", for: pNumId }, "Số trang"), numIn),
          h("div", { className: "b05-field" }, h("label", { className: "b05-label", for: pStatId }, "Đối chiếu Ảnh Bảng mẫu chuẩn"), statSel),
          h("div", { className: "b05-field" }, h("label", { className: "b05-label", for: pB4Id }, "Khớp Mô tả & Căn cứ Bài 04"), b4Sel),
          h("div", { className: "b05-field" }, h("label", { className: "b05-label", for: pFileId }, "Tên tệp 2K đã tải về máy"), fileIn)
        )
      );
    });

    const addPageBtn =
      (state.trackedPages || []).length < 10
        ? h(
            "button",
            {
              type: "button",
              id: "b05-add-page-btn",
              className: "btn-secondary",
              style: "margin-bottom:14px;padding:8px 14px;font-size:13.6px;",
              onClick: () => {
                invalidateCopyState();
                state.trackedPages.push(emptyTrackedPage((state.trackedPages || []).length + 1));
                saveState();
                render();
              }
            },
            "+ Thêm trang (tối đa 10)"
          )
        : null;

    const labSample = ws.instructorDefectSample || {};
    const pairBranchButtons = h(
      "div",
      { className: "b05-check-mode-row" },
      h(
        "button",
        {
          type: "button",
          id: "b05-branch-a-btn",
          className: "b05-ev-pill" + (state.pairBranch === "tu-sua-loi" ? " active-fix" : ""),
          onClick: () => {
            if (state.pairBranch === "tu-sua-loi") return;
            invalidateCopyState();
            state.pairBranch = "tu-sua-loi";
            saveState();
            render();
          }
        },
        "Nhánh A · Bộ ảnh của tôi có lỗi thật & đã sửa"
      ),
      h(
        "button",
        {
          type: "button",
          id: "b05-branch-b-btn",
          className: "b05-ev-pill" + (state.pairBranch === "dung-tu-dau" ? " active-solid" : ""),
          onClick: () => {
            if (state.pairBranch === "dung-tu-dau") return;
            invalidateCopyState();
            state.pairBranch = "dung-tu-dau";
            saveState();
            render();
          }
        },
        "Nhánh B · Bộ ảnh tôi đúng ngay từ đầu (dùng ảnh lỗi giảng viên cấp)"
      )
    );

    const modelFileInput = h("input", {
      type: "text",
      id: "b05-pair-model",
      className: "b05-input",
      maxlength: MAX_TEXT_LEN,
      value: clipVal(state.pairModelFile || ""),
      placeholder: "VD: 00-bang-mau-chuan-2k.jpeg"
    });
    modelFileInput.addEventListener("input", () => {
      if (modelFileInput.value.length > MAX_TEXT_LEN) modelFileInput.value = modelFileInput.value.slice(0, MAX_TEXT_LEN);
      invalidateCopyState();
      state.pairModelFile = modelFileInput.value;
      saveState();
      refreshLiveIndicators();
    });

    const labPreviewBox =
      state.pairBranch === "dung-tu-dau"
        ? h(
            "div",
            { style: "margin:10px 0 12px;" },
            h("div", { className: "b05-pin-summary", style: "margin-bottom:8px;" }, labSample.sourceNote || "Ảnh lỗi thật giảng viên cấp để luyện sửa 1 chỗ."),
            h(
              "div",
              { className: "b05-lab-pair" },
              h("div", { className: "b05-lab-thumb-card" }, h("img", { src: labSample.modelImg || "", alt: "Ảnh Bảng mẫu chuẩn tham chiếu" }), h("div", { className: "b05-lab-thumb-cap" }, "Chuẩn gốc: đủ 2 lát đào, 1 lát cam, 0 trân châu")),
              h("div", { className: "b05-lab-thumb-card" }, h("img", { src: labSample.defectImg || "", alt: "Ảnh Trang 4/6 lỗi thật thiếu lát đào thứ 2 trong ly" }), h("div", { className: "b05-lab-thumb-cap" }, "Ảnh lỗi giảng viên cấp: thiếu lát đào thứ 2 trong ly"))
            ),
            h(
              "div",
              { className: "b05-files-row", style: "margin-top:8px;" },
              h("a", { id: "b05-dl-lab-model", className: "b05-file-link", href: labSample.modelImg || "media/lab/01-luot1-bang-mau-chuan.png", download: "01-luot1-bang-mau-chuan.png" }, "⬇ Tải Ảnh Bảng mẫu chuẩn (01)"),
              h("a", { id: "b05-dl-lab-defect", className: "b05-file-link", href: labSample.defectImg || "media/lab/05-trang-4-6-truoc-loi.png", download: "05-trang-4-6-truoc-loi.png" }, "⬇ Tải Ảnh Trang 4/6 lỗi thật để sửa (05)")
            )
          )
        : null;

    const samplesDetails = h(
      "details",
      { className: "b05-compact-details" },
      h("summary", null, "Xem 4 mẫu nghiệm thu Đạt / Chưa đạt ▾"),
      h(
        "div",
        { className: "b05-samples-grid" },
        ...(ws.acceptanceSamples || []).map((s) =>
          h(
            "div",
            { className: "b05-sample-card " + (s.status.startsWith("ĐẠT") ? "good" : "bad") },
            h("span", { className: "b05-sample-tag" }, s.status),
            h("h4", { style: "margin:4px 0 4px;font-size:14.2px;font-weight:800;" }, s.title),
            h("p", { style: "margin:0;font-size:13.2px;line-height:1.45;color:var(--ink-secondary);" }, s.body)
          )
        )
      )
    );

    const tutorManualBox = state.showManualPromptBox
      ? h(
          "div",
          { id: "b05-manual-tutor-wrap", style: "margin-top:12px;" },
          h("p", { style: "margin:0 0 6px;font-size:13.5px;font-weight:700;color:var(--accent-text);" }, "Trình duyệt mở tệp trực tiếp chưa cho tự sao chép: bạn chọn toàn bộ khung dưới, nhấn Ctrl+C / Cmd+C rồi bấm nút xác nhận:"),
          h("textarea", { id: "b05-manual-tutor-ta", className: "b05-textarea", readonly: "true" }, buildTutorPrompt()),
          h(
            "button",
            {
              type: "button",
              id: "b05-manual-tutor-done-btn",
              className: "btn-secondary",
              style: "margin-top:8px;",
              onClick: () => {
                state.copiedTutorPrompt = true;
                state.showManualPromptBox = false;
                saveState();
                render();
                showToast("✓ Đã xác nhận tự sao chép lệnh gửi Gia sư AI!");
              }
            },
            "✓ Tôi đã tự sao chép xong"
          )
        )
      : null;

    const phase3Summary = h(
      "div",
      { className: "b05-phase-bar" + (hasStep3 ? "" : " is-pending") },
      h("span", { className: "b05-phase-status" }, hasStep3 ? "✓ Đã xong Bước 3: Nhật ký ảnh & lệnh Gia sư" : "Bước 3: Theo dõi bộ ảnh 2K, Cặp Trước–Sau & Chép lệnh Gia sư"),
      h("button", { type: "button", className: "b05-mini-btn", onClick: () => { workshopPhase = 3; render(); } }, hasStep3 ? "Sửa ▾" : "Mở bước 3 ▾")
    );

    const phase3Full = h(
      "div",
      { className: "b05-substep" },
      h("div", { className: "b05-substep-head" }, h("span", { className: "b05-num-pill" }, "3"), h("strong", null, "Theo dõi bộ ảnh đã tải, Cặp ảnh Trước – Sau & Chép lệnh Gia sư")),
      ...trackedPageCards,
      addPageBtn,
      h("div", { style: "border-top:1px solid var(--border);padding-top:14px;margin-top:6px;" },
        h("strong", { style: "display:block;font-size:14.8px;margin-bottom:6px;" }, "Cặp Bắt Lỗi #2 — Cặp ảnh Trước – Sau (dùng cho phần Hậu trường Đồ án)"),
        pairBranchButtons,
        h("div", { className: "b05-field" }, h("label", { className: "b05-label", for: "b05-pair-model" }, "Tên tệp Ảnh Bảng mẫu chuẩn của bạn"), modelFileInput),
        labPreviewBox,
        state.pairBranch !== "dung-tu-dau"
          ? [
              makeTextarea("b05-pair-a-before", "Tên tệp & mô tả ảnh Trước (lỗi thật vừa gặp)", "VD: 04-trang-4-truoc.jpeg — chỉ có 1 lát đào trên kẹp, thiếu lát đào thứ 2 trong ly.", state.pairABefore, (v) => { state.pairABefore = v; refreshLiveIndicators(); }),
              makeTextarea("b05-pair-a-cmd", "Câu lệnh đã gõ để sửa đúng 1 điểm lệch", "VD: Giữ nguyên gương mặt, áo trắng, tạp dề xanh lá và lát cam; chỉ thêm đúng 1 lát đào vàng vào trong ly.", state.pairACmd, (v) => { state.pairACmd = v; refreshLiveIndicators(); }),
              makeTextarea("b05-pair-a-after", "Tên tệp & kết quả ảnh Sau khi sửa + rà lại toàn ảnh (2K)", "VD: 04-trang-4-sau.jpeg (2K) — đủ 2 lát đào, 1 lát cam, 0 trân châu, mặt và tạp dề giữ nguyên 100%.", state.pairAAfter, (v) => { state.pairAAfter = v; refreshLiveIndicators(); })
            ]
          : [
              makeTextarea("b05-pair-b-cmd", "Câu lệnh bạn viết để sửa đúng 1 điểm lệch trên ảnh lỗi giảng viên cấp (05)", "VD: Giữ nguyên gương mặt, áo trắng, tạp dề xanh lá và lát cam; chỉ thêm đúng 1 lát đào vàng vào trong ly.", state.pairBCmd, (v) => { state.pairBCmd = v; refreshLiveIndicators(); }),
              makeTextarea("b05-pair-b-after", "Tên tệp & kết quả ảnh Sau khi sửa thật trên Nano Banana + rà lại toàn ảnh (2K)", "VD: 08-trang-4-sau-sua.jpeg (2K) — đủ 2 lát đào, 1 lát cam, 0 trân châu, giữ nguyên 100% mẫu.", state.pairBAfter, (v) => { state.pairBAfter = v; refreshLiveIndicators(); })
            ]
      ),
      samplesDetails,
      h("div", { className: "b05-warn-banner", role: "note" }, ws.ethicalGuardText),
      h(
        "div",
        { className: "b05-tutor-cta-box" },
        h(
          "button",
          {
            type: "button",
            id: "b05-copy-tutor-btn",
            className: "btn-tactile" + (state.copiedTutorPrompt ? " is-copied" : ""),
            style: "width:100%;",
            onClick: async () => {
              const promptTxt = buildTutorPrompt();
              let fellBack = false;
              const ok = await copyTextWithFallback(promptTxt, () => {
                fellBack = true;
              });
              if (ok) {
                state.copiedTutorPrompt = true;
                state.showManualPromptBox = false;
              } else if (fellBack) {
                state.copiedTutorPrompt = false;
                state.showManualPromptBox = true;
              }
              saveState();
              render();
              if (ok) {
                showToast("✓ Đã sao chép câu lệnh gửi Gia sư AI! Dán vào Gemini kèm Ảnh Bảng mẫu chuẩn nếu cần hỏi.");
              } else if (fellBack) {
                selectAllInTextarea(document.getElementById("b05-manual-tutor-ta"));
              }
            }
          },
          state.copiedTutorPrompt ? "✓ Đã sao chép lệnh gửi Gia sư (bấm để chép lại)" : "📋 Sao chép câu lệnh nhờ Gia sư AI rà hộ"
        ),
        h("p", { style: "margin:8px 0 0;font-size:13.2px;color:var(--ink-secondary);text-align:center;" }, "Dán câu lệnh vừa sao chép vào khung chat Gemini đang mở (kèm đính Ảnh Bảng mẫu chuẩn và cặp ảnh muốn hỏi nếu cần)."),
        tutorManualBox
      )
    );

    const coachRefs = buildB05CoachRow(getB05CoachState(curPhase));
    activeCoachRefs = coachRefs;

    return h(
      "div",
      { className: "b05-card" },
      renderStorageWarningBanner(),
      h("div", { className: "b05-eyebrow" }, "XƯỞNG VIỆC THẬT"),
      h("h1", { style: "margin:2px 0 6px;font-size:21px;font-weight:800;" }, "Thực hành chốt Ảnh Bảng mẫu chuẩn & kiểm bộ 2K"),
      h("p", { style: "margin:0 0 8px;color:var(--ink-secondary);font-size:14.2px;line-height:1.45;" }, ws.introText),
      coachRefs.row,
      miniStepsWrap,
      curPhase === 1 ? phase1Full : phase1Summary,
      curPhase === 2 ? phase2Full : phase2Summary,
      curPhase === 3 ? phase3Full : phase3Summary
    );
  }

  /* ==================== TRANG 7 / 7: ĐÚC KẾT 4F & THẺ MẢNH GHÉP ĐỒ ÁN #5 ==================== */
  function renderCapstoneStep() {
    const validPages = getUniqueValidPages(state);
    const fullReady = isFullCapstoneSetReady(state);
    const f4Wrap = h("div", { className: "b05-card" });

    f4Wrap.appendChild(h("div", { className: "b05-eyebrow" }, "TRANG 7 / 7 · ĐÚC KẾT 4F & MẢNH GHÉP ĐỒ ÁN"));
    f4Wrap.appendChild(h("h1", { style: "margin:2px 0 8px;font-size:21px;font-weight:800;" }, "Ghi dấu trải nghiệm 4F & Chép Thẻ Mảnh Ghép Đồ Án #5"));
    f4Wrap.appendChild(
      h(
        "div",
        { className: "b05-pin-summary" },
        h("strong", null, "Đã tự động ghim từ Xưởng: "),
        state.chuDe.trim() || "Chưa đặt tên Đồ án",
        " · ",
        h("strong", null, `${validPages.length} tệp ảnh 2K khớp Bài 04`),
        " · ",
        fullReady
          ? "Đủ bộ 6–10 trang & Cặp Trước – Sau sẵn sàng bàn giao sang Bài 06 Canvas."
          : `Đạt thực hành cơ bản (${validPages.length}/6–10 ảnh khớp Bài 04 — quay lại Xưởng thêm đủ 6–10 trang để hoàn chỉnh Đồ án).`
      )
    );

    const f4Specs = [
      ["f4Facts", "b05-f4-facts", "1. Facts (Sự thật đã làm được)", "VD: Đã khóa 1 Ảnh Bảng mẫu chuẩn, vẽ 6 ảnh sạch chữ 16:9 và tải 2K về máy."],
      ["f4Feelings", "b05-f4-feelings", "2. Feelings (Cảm nhận)", "VD: Thấy nhàn và yên tâm hơn hẳn khi không bị đổi mặt nhân vật qua từng trang."],
      ["f4Findings", "b05-f4-findings", "3. Findings (Bài học cốt lõi rút ra)", "VD: Chốt mẫu trước, luôn quay về ảnh mẫu gốc, sửa xong phải soi lại toàn ảnh."],
      ["f4Future", "b05-f4-future", "4. Future (Bước tiếp theo sang Bài 06 Canvas)", "VD: Đưa kịch bản Bài 04 và bộ 6 ảnh sạch chữ Bài 05 vào Gemini Canvas ghép Web lật trang."]
    ];

    f4Specs.forEach(([key, id, label, ph]) => {
      const ta = h("textarea", { id, className: "b05-textarea", placeholder: ph, maxlength: MAX_TEXT_LEN });
      ta.value = clipVal(state[key] || "");
      ta.addEventListener("input", () => {
        if (ta.value.length > MAX_TEXT_LEN) ta.value = ta.value.slice(0, MAX_TEXT_LEN);
        invalidateCapstoneCopyState();
        state[key] = ta.value;
        fitTextareaHeight(ta);
        saveState();
        renderSidebar(false);
        const pre = document.getElementById("b05-capstone-preview");
        if (pre) pre.textContent = buildCapstoneCardText();
      });
      f4Wrap.appendChild(h("div", { className: "b05-field" }, h("label", { className: "b05-label", for: id }, label), ta));
    });

    const cardText = buildCapstoneCardText();
    const capstoneManualBox = state.showManualCapstoneBox
      ? h(
          "div",
          { id: "b05-manual-capstone-wrap", style: "margin-top:10px;" },
          h("p", { style: "margin:0 0 6px;font-size:13.4px;font-weight:700;color:var(--accent-text);" }, "Chọn toàn bộ khung dưới, nhấn Ctrl+C / Cmd+C rồi bấm nút xác nhận:"),
          h("textarea", { id: "b05-manual-capstone-ta", className: "b05-textarea", readonly: "true" }, cardText),
          h(
            "button",
            {
              type: "button",
              id: "b05-manual-capstone-done-btn",
              className: "btn-secondary",
              style: "margin-top:8px;",
              onClick: () => {
                state.copiedCapstoneCard = true;
                state.showManualCapstoneBox = false;
                saveState();
                render();
                showToast("✓ Đã xác nhận tự sao chép Thẻ Mảnh Ghép Đồ Án #5!");
              }
            },
            "✓ Tôi đã tự sao chép xong"
          )
        )
      : null;

    const capstoneCard = h(
      "div",
      { className: "b05-capstone-card", style: "margin-top:14px;" },
      h("h2", { style: "margin:0 0 6px;font-size:18px;font-weight:800;" }, "Thẻ Mảnh Ghép Đồ Án #5 (Mang sang Bài 06 Canvas)"),
      h("pre", { id: "b05-capstone-preview", className: "b05-pre-block" }, cardText),
      h(
        "button",
        {
          type: "button",
          id: "b05-copy-capstone-btn",
          className: "btn-tactile" + (state.copiedCapstoneCard ? " is-copied" : ""),
          style: "width:100%;",
          onClick: async () => {
            const txt = buildCapstoneCardText();
            let fellBack = false;
            const ok = await copyTextWithFallback(txt, () => {
              fellBack = true;
            });
            if (ok) {
              state.copiedCapstoneCard = true;
              state.showManualCapstoneBox = false;
            } else if (fellBack) {
              state.copiedCapstoneCard = false;
              state.showManualCapstoneBox = true;
            }
            saveState();
            render();
            if (ok) showToast("✓ Đã sao chép Thẻ Mảnh Ghép Đồ Án #5! Sẵn sàng ghép Web ở Bài 06.");
            else if (fellBack) selectAllInTextarea(document.getElementById("b05-manual-capstone-ta"));
          }
        },
        state.copiedCapstoneCard ? "✓ Đã sao chép Thẻ Mảnh Ghép Đồ Án #5" : "📋 Sao chép Thẻ Mảnh Ghép Đồ Án #5"
      ),
      capstoneManualBox
    );

    f4Wrap.appendChild(capstoneCard);
    return f4Wrap;
  }

  /* ==================== SAO LƯU / KHÔI PHỤC JSON & TEXTAREA AUTO-FIT ==================== */
  function exportJsonBackup() {
    const activeState = state.track ? state : loadStateFor("adult");
    const payload = {
      schema: BACKUP_SCHEMA,
      lessonId: DATA.lessonId,
      exportedAt: new Date().toISOString(),
      state: activeState
    };
    const jsonStr = JSON.stringify(payload, null, 2);
    if (new Blob([jsonStr]).size > MAX_BACKUP_BYTES) {
      showToast("Dữ liệu vượt quá giới hạn 2 MiB — hãy rút bớt ghi chú trước khi xuất.");
      return;
    }
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bai-05-nano-banana-backup.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("✓ Đã tải tệp sao lưu (.json)!");
  }

  function importJsonBackup(file) {
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      showToast("Tệp sao lưu lớn hơn 2 MiB — không thể nạp để đảm bảo an toàn.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        const clean = validateStrictBackupPayload(parsed);
        if (!clean) {
          showToast("Tệp sao lưu thiếu cấu trúc hợp lệ hoặc không phải của Bài 05.");
          return;
        }
        const hasExisting = hasAnyUserWork(state) || (!state.track && hasAnyUserWork(loadStateFor("adult")));
        if (hasExisting && !window.confirm("Bạn đang có bài làm hiện tại. Nạp tệp sao lưu này sẽ ghi đè toàn bộ bài làm hiện tại — tiếp tục?")) {
          return;
        }
        stopStoryboardPlayback(true);
        exitTheaterIfActive(false);
        state = clean;
        if (!state.track) state.track = "adult";
        const allowedMax = maxAllowedStep(state);
        if (state.stepIndex > allowedMax) state.stepIndex = allowedMax;
        workshopSourcePicked = hasAnyUserWork(state);
        saveState();
        history.replaceState(null, "", "#/" + (STEPS[state.stepIndex]?.id || "clip-1"));
        render();
        showToast("✓ Đã khôi phục bài làm từ tệp .json!");
      } catch (e) {
        showToast("Không đọc được tệp .json này.");
      }
    };
    reader.readAsText(file);
  }

  function fitTextareaHeight(el) {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.max(76, el.scrollHeight + 2) + "px";
  }

  function fitAllTextareas(root) {
    if (!root) return;
    root.querySelectorAll("textarea").forEach((ta) => fitTextareaHeight(ta));
  }

  function syncRouteFromHash() {
    if (!state.track) return;
    const raw = (location.hash || "").replace(/^#\/?/, "").trim();
    if (!raw) {
      goWelcome();
      return;
    }
    const idx = STEPS.findIndex((s) => s.id === raw);
    if (idx < 0) return;
    const allowedMax = maxAllowedStep(state);
    if (idx > allowedMax) {
      history.replaceState(null, "", "#/" + (STEPS[allowedMax]?.id || "clip-1"));
      state.stepIndex = allowedMax;
      saveState();
      render();
      showToast(`🔒 Hãy hoàn thành xong “${STEPS[allowedMax]?.shortTitle || "bước hiện tại"}” trước nhé!`);
      return;
    }
    if (idx !== state.stepIndex) {
      state.stepIndex = idx;
      if (idx >= 1) state.visitedToggle = true;
      if (idx >= 3) state.visitedClip3 = true;
      saveState();
      render();
    }
  }

  function render() {
    const main = document.getElementById("stage-main");
    if (!main) return;
    updateChrome();

    let view = null;
    if (!state.track) {
      view = renderWelcome();
    } else if (state.stepIndex === 0) {
      view = renderClipWithQuickCheckStep("clip1", 1, "quiz-clip1", "CLIP 1");
    } else if (state.stepIndex === 1) {
      view = renderToggleStep();
    } else if (state.stepIndex === 2) {
      view = renderClipWithQuickCheckStep("clip2", 2, "quiz-clip2", "CLIP 2");
    } else if (state.stepIndex === 3) {
      view = renderClipWithQuickCheckStep("clip3", 3, null, "CLIP 3");
    } else if (state.stepIndex === 4) {
      view = renderHingeQuizStep();
    } else if (state.stepIndex === 5) {
      view = renderWorkshopStep();
    } else {
      view = renderCapstoneStep();
    }

    main.replaceChildren(view);
    main.querySelectorAll("details").forEach((det) => {
      det.addEventListener("toggle", () => {
        if (det.open) fitAllTextareas(det);
      });
    });
    fitAllTextareas(main);
  }

  /* ==================== KHỞI TẠO SỰ KIỆN TOÀN TRANG ==================== */
  document.addEventListener("DOMContentLoaded", () => {
    const homeChip = document.getElementById("home-chip-btn");
    if (homeChip) homeChip.addEventListener("click", goWelcome);

    const stagePill = document.getElementById("header-stage-indicator");
    if (stagePill) stagePill.addEventListener("click", toggleSidebarControl);

    const backdrop = document.getElementById("sidebar-backdrop");
    if (backdrop) backdrop.addEventListener("click", closeSidebarOverlays);

    const exportBtn = document.getElementById("export-btn");
    if (exportBtn) exportBtn.addEventListener("click", exportJsonBackup);

    const importBtn = document.getElementById("import-btn");
    const importInput = document.getElementById("import-file-input");
    if (importBtn && importInput) {
      importBtn.addEventListener("click", () => importInput.click());
      importInput.addEventListener("change", (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (file) importJsonBackup(file);
        importInput.value = "";
      });
    }

    const resetBtn = document.getElementById("reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        const hasExisting = hasAnyUserWork(state) || (!state.track && hasAnyUserWork(loadStateFor("adult")));
        if (hasExisting && !window.confirm("Xóa toàn bộ bài làm và kết quả trên trình duyệt này để làm lại từ đầu?")) {
          return;
        }
        stopStoryboardPlayback(true);
        exitTheaterIfActive(false);
        const curTrack = state.track;
        memoryTrackStates.adult = cloneState(defaultState());
        let rmFailed = false;
        try {
          localStorage.removeItem(storageKeyFor("adult"));
        } catch (e) {
          rmFailed = true;
        }
        state = defaultState();
        state.track = curTrack;
        workshopPhase = 1;
        workshopSourcePicked = false;
        history.replaceState(null, "", curTrack ? "#/clip-1" : "#/");
        render();
        showToast(rmFailed ? "Đã xóa bài trong phiên này." : "Đã xóa dữ liệu bài làm hiện tại.");
      });
    }

    window.addEventListener("hashchange", syncRouteFromHash);
    window.addEventListener("resize", () => {
      syncSidebarBodyClasses();
      renderSidebar(false);
      if (state.track && (state.stepIndex === 4 || state.stepIndex === 5)) updateChrome();
    });
    window.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape") {
        if (theaterActive) {
          exitTheaterIfActive(true);
          render();
        } else if (mobileDrawerOpen || mediumSidebarExpanded) {
          closeSidebarOverlays();
        }
      }
    });

    render();
  });
})();
