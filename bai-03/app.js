/* ==========================================================================
   App Logic v2.1 — BÀI 03: Săn nguồn chuẩn & vạch mặt bẫy SEO cùng Deep Research
   depends_on: B03DR-B0-v3.2, B03DR-B1-v2.2, B03DR-B2-v2.3, B03DR-B2B-v2.1, ADR-0015
   Big Idea: Lateral Reading & Civic Online Reasoning (Wineburg & McGrew, 2019, 2022)
   Luật W-01 · W-02 · M-17..M-28 · 6 Trang Độc Lập
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.LESSON_DATA || {};
  const STEPS = DATA.steps || [];
  function storageKeyFor(track) {
    return track === "student"
      ? (DATA.storageKeyStudent || "hung_bai03dr_student_v1")
      : (DATA.storageKeyAdult || "hung_bai03dr_adult_v1");
  }
  function isStudent() {
    return state.track === "student";
  }
  function activeClip1() {
    return (isStudent() && DATA.clip1Student) ? DATA.clip1Student : (DATA.clip1Adult || {});
  }
  function activeClip2() {
    return (isStudent() && DATA.clip2Student) ? DATA.clip2Student : (DATA.clip2Adult || {});
  }
  function activeQuestions(actIdx, tr) {
    const act = DATA.activities?.[actIdx];
    if (!act) return [];
    const stu = typeof tr === "string" ? tr === "student" : isStudent();
    return (stu && Array.isArray(act.questionsStudent)) ? act.questionsStudent : (act.questionsAdult || []);
  }
  function activeTopics() {
    return (isStudent() && Array.isArray(DATA.suggestedTopicsStudent)) ? DATA.suggestedTopicsStudent : (DATA.suggestedTopicsAdult || []);
  }
  function activeSamplePacks() {
    return (isStudent() && Array.isArray(DATA.samplePacksStudent)) ? DATA.samplePacksStudent : (DATA.samplePacks || []);
  }
  function stickerPath(file) {
    if (isStudent()) {
      return "media/stickers-student/" + file.replace(/^Sticker-/, "Transparent-");
    }
    return "media/stickers/" + file;
  }
  let lastTrackStorage = "adult";

  const BACKUP_SCHEMA = "hung-bai03dr-backup-v1";
  const LEGACY_SCHEMAS = new Set(["hung-bai03dr-backup-v0"]);
  const LEGACY_OLD_DEFAULT_QS = new Set([]);

  const MAX_BACKUP_BYTES = 1024 * 1024;
  const MAX_TEXT_LEN = 20000;
  const STORAGE_HARD_CAP = 120000;

  const STRING_KEYS = [
    "workshopTab",
    "chuDe",
    "scqS",
    "scqC",
    "scqQ",
    "duDoan",
    "page11Mode",
    "page11Before",
    "page11After",
    "f4Facts",
    "f4Feelings",
    "f4Findings",
    "f4Future"
  ];

  const BOOL_KEYS = [
    "toggleModeB",
    "copiedTutorPrompt",
    "showManualPromptBox",
    "copiedCapstoneCard",
    "showManualCapstoneBox"
  ];

  const VALID_TABS = new Set(["do-an-rieng", "ket-hop-tep", "ho-so-mau"]);
  const VALID_STATUSES = new Set(["Giữ", "Chưa xác minh", "Bỏ"]);
  const STATUS_DISPLAY = {
    "Giữ": "Giữ lại dùng",
    "Chưa xác minh": "Khoanh xem thêm",
    "Bỏ": "Bỏ qua"
  };
  const VALID_P11_MODES = new Set(["bat-loi", "minh-bach"]);

  function emptyRow() {
    return { claim: "", siteOwner: "", crossSource: "", quoteDateScope: "", isOfficialPrimary: false, status: "Chưa xác minh" };
  }

  function defaultState() {
    return {
      track: "",
      stepIndex: 0,
      clip1SceneIndex: 0,
      clip2SceneIndex: 0,
      b2bSceneIndex: 0,
      toggleModeB: true,
      quiz0SubIndex: 0,
      quiz1SubIndex: 0,
      quizAnswers: {},
      workshopTab: "do-an-rieng",
      chuDe: "",
      scqS: "",
      scqC: "",
      scqQ: "",
      duDoan: "",
      evidenceRows: [emptyRow(), emptyRow(), emptyRow(), emptyRow(), emptyRow()],
      page11Mode: "bat-loi",
      page11Before: "",
      page11After: "",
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

  function hasAnyUserWork(st) {
    if (!st) return false;
    for (const k of ["chuDe", "scqS", "scqC", "scqQ", "duDoan", "page11Before", "page11After", "f4Facts", "f4Feelings", "f4Findings", "f4Future"]) {
      if (typeof st[k] === "string" && st[k].trim().length > 0) return true;
    }
    if (Array.isArray(st.evidenceRows) && st.evidenceRows.some((r) => r && (r.claim || r.siteOwner || r.crossSource || r.quoteDateScope))) {
      return true;
    }
    return Boolean(st.quizAnswers && Object.keys(st.quizAnswers).length > 0);
  }

  function sanitizeRows(rawRows) {
    if (!Array.isArray(rawRows)) return defaultState().evidenceRows;
    const out = [];
    for (let i = 0; i < Math.min(7, rawRows.length); i++) {
      const r = rawRows[i] || {};
      out.push({
        claim: String(r.claim || "").slice(0, MAX_TEXT_LEN),
        siteOwner: String(r.siteOwner || "").slice(0, MAX_TEXT_LEN),
        crossSource: String(r.crossSource || "").slice(0, MAX_TEXT_LEN),
        quoteDateScope: String(r.quoteDateScope || "").slice(0, MAX_TEXT_LEN),
        isOfficialPrimary: Boolean(r.isOfficialPrimary),
        status: VALID_STATUSES.has(r.status) ? r.status : "Chưa xác minh"
      });
    }
    while (out.length < 5) out.push(emptyRow());
    return out;
  }

  function sanitizeLocalStorageState(raw, trackHint) {
    const clean = defaultState();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clean;
    if (raw.track === "" || raw.track === "adult" || raw.track === "student") clean.track = raw.track;
    const effTrack = (clean.track === "adult" || clean.track === "student") ? clean.track : (trackHint || "adult");
    const c1Cfg = (effTrack === "student" && DATA.clip1Student) ? DATA.clip1Student : (DATA.clip1Adult || {});
    const c2Cfg = (effTrack === "student" && DATA.clip2Student) ? DATA.clip2Student : (DATA.clip2Adult || {});
    const q0Arr = (effTrack === "student" && DATA.activities?.[0]?.questionsStudent) ? DATA.activities[0].questionsStudent : (DATA.activities?.[0]?.questionsAdult || []);
    const q1Arr = (effTrack === "student" && DATA.activities?.[1]?.questionsStudent) ? DATA.activities[1].questionsStudent : (DATA.activities?.[1]?.questionsAdult || []);

    const maxStep = Math.max(0, STEPS.length - 1);
    const maxC1 = Math.max(0, (c1Cfg.scenes || []).length - 1);
    const maxC2 = Math.max(0, (c2Cfg.scenes || []).length - 1);
    const maxB2b = Math.max(0, (DATA.b2bClipAdult?.scenes || []).length - 1);
    const maxQ0 = Math.max(0, q0Arr.length - 1);
    const maxQ1 = Math.max(0, q1Arr.length - 1);

    if (Number.isInteger(raw.stepIndex) && raw.stepIndex >= 0 && raw.stepIndex <= maxStep) clean.stepIndex = raw.stepIndex;
    if (Number.isInteger(raw.clip1SceneIndex) && raw.clip1SceneIndex >= 0 && raw.clip1SceneIndex <= maxC1) clean.clip1SceneIndex = raw.clip1SceneIndex;
    if (Number.isInteger(raw.clip2SceneIndex) && raw.clip2SceneIndex >= 0 && raw.clip2SceneIndex <= maxC2) clean.clip2SceneIndex = raw.clip2SceneIndex;
    if (Number.isInteger(raw.b2bSceneIndex) && raw.b2bSceneIndex >= 0 && raw.b2bSceneIndex <= maxB2b) clean.b2bSceneIndex = raw.b2bSceneIndex;
    if (Number.isInteger(raw.quiz0SubIndex) && raw.quiz0SubIndex >= 0 && raw.quiz0SubIndex <= maxQ0) clean.quiz0SubIndex = raw.quiz0SubIndex;
    if (Number.isInteger(raw.quiz1SubIndex) && raw.quiz1SubIndex >= 0 && raw.quiz1SubIndex <= maxQ1) clean.quiz1SubIndex = raw.quiz1SubIndex;

    for (const k of BOOL_KEYS) {
      if (typeof raw[k] === "boolean") clean[k] = raw[k];
    }
    for (const k of STRING_KEYS) {
      if (typeof raw[k] === "string" && raw[k].length <= STORAGE_HARD_CAP) clean[k] = raw[k];
    }
    if (!VALID_TABS.has(clean.workshopTab)) clean.workshopTab = "do-an-rieng";
    if (!VALID_P11_MODES.has(clean.page11Mode)) clean.page11Mode = "bat-loi";
    clean.evidenceRows = sanitizeRows(raw.evidenceRows);

    if (raw.quizAnswers && typeof raw.quizAnswers === "object" && !Array.isArray(raw.quizAnswers)) {
      const qa = {};
      for (const [qid, ans] of Object.entries(raw.quizAnswers)) {
        if (/^(td[1-3]|q[1-4])$/.test(qid) && Number.isInteger(ans) && ans >= 0 && ans <= 3) {
          qa[qid] = ans;
        }
      }
      clean.quizAnswers = qa;
    }
    return clean;
  }

  function validateStrictBackupPayload(envelope) {
    if (!envelope || typeof envelope !== "object" || Array.isArray(envelope)) {
      throw new Error("Cấu trúc tệp không phải đối tượng JSON.");
    }
    if (envelope.schema !== BACKUP_SCHEMA && !LEGACY_SCHEMAS.has(envelope.schema)) {
      throw new Error("Tệp không đúng định dạng sao lưu của Bài 03 Deep Research.");
    }
    const raw = envelope.state;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      throw new Error("Thiếu dữ liệu bài làm trong tệp sao lưu.");
    }
    const next = sanitizeLocalStorageState(raw);
    next.copiedTutorPrompt = false;
    next.showManualPromptBox = false;
    next.copiedCapstoneCard = false;
    next.showManualCapstoneBox = false;
    return next;
  }

  let storageHealthy = probeStorageHealth();
  let warnedStorageFailure = false;
  let state = loadInitialState();
  let quizGuardMsg = "";

  function probeStorageHealth() {
    try {
      const probeKey = storageKeyFor("adult") + "__probe";
      localStorage.setItem(probeKey, "1");
      localStorage.removeItem(probeKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadStateFor(track) {
    const key = storageKeyFor(track);
    try {
      const raw = localStorage.getItem(key);
      if (raw) return sanitizeLocalStorageState(JSON.parse(raw), track);
    } catch (e) {
      storageHealthy = false;
    }
    return defaultState();
  }

  function loadInitialState() {
    const s = loadStateFor("student");
    if (s.track === "student") {
      lastTrackStorage = "student";
      return s;
    }
    const a = loadStateFor("adult");
    lastTrackStorage = "adult";
    return a;
  }

  function updateDockStorageStatus() {
    const dockStatus = document.getElementById("dock-status");
    if (!dockStatus) return;
    if (storageHealthy) {
      dockStatus.style.color = "";
      dockStatus.textContent = "✓ Tự lưu trên trình duyệt";
    } else {
      dockStatus.style.color = "var(--warn)";
      dockStatus.textContent = "⚠️ Chặn tự lưu — hãy bấm Sao lưu (.json)";
    }
  }

  function saveState() {
    const targetTrack = (state.track === "student" || state.track === "adult") ? state.track : lastTrackStorage;
    lastTrackStorage = targetTrack;
    try {
      localStorage.setItem(storageKeyFor(targetTrack), JSON.stringify(state));
      storageHealthy = true;
      updateDockStorageStatus();
      return true;
    } catch (e) {
      storageHealthy = false;
      updateDockStorageStatus();
      const banner = document.getElementById("b03-storage-error-banner");
      if (banner) banner.hidden = false;
      if (!warnedStorageFailure) {
        warnedStorageFailure = true;
        showToast("Không thể tự lưu trên trình duyệt này — hãy dùng nút Sao lưu (.json) ở góc trên!");
      }
      return false;
    }
  }

  function h(tag, attrs, ...children) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v === false || v == null) continue;
        if (k === "className") el.className = v;
        else if (k === "checked" && tag === "input") el.checked = Boolean(v);
        else if (k === "value" && (tag === "textarea" || tag === "input" || tag === "select")) el.value = String(v);
        else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v === true) el.setAttribute(k, "");
        else el.setAttribute(k, String(v));
      }
    }
    const flat = children.flat(Infinity).filter((c) => c !== false && c != null);
    for (const child of flat) {
      if (child instanceof Node) el.appendChild(child);
      else el.appendChild(document.createTextNode(String(child)));
    }
    return el;
  }

  function clearQuizGuardAndToast() {
    quizGuardMsg = "";
    const t = document.getElementById("toast");
    if (t && !(t.textContent || "").includes("Sao lưu (.json)")) {
      t.hidden = true;
      clearTimeout(showToast._tid);
    }
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(showToast._tid);
    showToast._tid = setTimeout(() => {
      t.hidden = true;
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
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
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

  let sbPlayClip = null;
  let sbSpeed = 1;
  let sbProgressPct = 0;
  let sbTimer = null;

  function stopStoryboardPlayback(skipRender) {
    const had = sbPlayClip !== null || sbTimer !== null;
    if (sbTimer) {
      clearInterval(sbTimer);
      sbTimer = null;
    }
    sbPlayClip = null;
    sbProgressPct = 0;
    if (had && !skipRender) render();
  }

  function startStoryboardPlayback(clipNum, scenes, sceneIndexKey) {
    if (sbTimer) {
      clearInterval(sbTimer);
      sbTimer = null;
    }
    sbPlayClip = clipNum;
    sbProgressPct = 0;
    sbTimer = setInterval(() => {
      if (sbPlayClip !== clipNum) {
        stopStoryboardPlayback(true);
        return;
      }
      const list = scenes || [];
      const idx = Math.max(0, Math.min(list.length - 1, state[sceneIndexKey] || 0));
      const cur = list[idx] || {};
      const durMs = Math.max(4000, Math.min(8500, (cur.durationSec || 18) * 350)) / sbSpeed;
      sbProgressPct += (200 / durMs) * 100;
      if (sbProgressPct >= 100) {
        if (idx < list.length - 1) {
          state[sceneIndexKey] = idx + 1;
          sbProgressPct = 0;
          saveState();
          render();
        } else {
          stopStoryboardPlayback(true);
          render();
          showToast(`Đã xem hết mạch thử Clip ${clipNum}! Bấm Tiếp tục → để sang phần kế.`);
        }
        return;
      }
      const fill = document.getElementById(`b03-sb-fill-${clipNum}`);
      if (fill) fill.style.width = `${Math.min(100, sbProgressPct).toFixed(1)}%`;
    }, 200);
  }

  function toggleStoryboardPlayback(clipNum, scenes, sceneIndexKey) {
    if (sbPlayClip === clipNum) {
      stopStoryboardPlayback(false);
    } else {
      startStoryboardPlayback(clipNum, scenes, sceneIndexKey);
      render();
    }
  }

  function exitTheaterIfActive(restoreFocus) {
    const wasActive = document.body.classList.contains("b03-theater-active");
    document.body.classList.remove("b03-theater-active");
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    if (wasActive && restoreFocus) {
      document.getElementById("b03-fullscreen-btn")?.focus();
    }
  }

  function goWelcome() {
    stopStoryboardPlayback(true);
    exitTheaterIfActive();
    state.track = "";
    saveState();
    location.hash = "#/chon-hanh-trinh";
    render();
  }

  function isStepGatePassed(stepIdx, st) {
    const target = st || state;
    if (!target) return true;
    if (stepIdx === 1) {
      const qs = activeQuestions(0, target.track);
      return qs.length > 0 && qs.every((item) => target.quizAnswers && target.quizAnswers[item.id] === item.answer);
    }
    if (stepIdx === 3) {
      const qs = activeQuestions(1, target.track);
      return qs.length > 0 && qs.every((item) => target.quizAnswers && target.quizAnswers[item.id] === item.answer);
    }
    if (stepIdx === 4) {
      return isWorkshopComplete(target);
    }
    return true;
  }

  function getMaxUnlockedStepIndex(st) {
    const target = st || state;
    if (!target || !STEPS.length) return 0;
    for (let i = 0; i < STEPS.length; i++) {
      if (!isStepGatePassed(i, target)) {
        return i;
      }
    }
    return STEPS.length - 1;
  }

  function getLockedStepMessage(targetIdx, maxUnlocked) {
    return `🔒 Hãy hoàn thành xong “${STEPS[maxUnlocked]?.shortTitle || `Trang ${maxUnlocked + 1}`}” trước để mở Trang ${targetIdx + 1} nhé!`;
  }

  function selectTrack(trackId) {
    const nextTrack = trackId === "student" ? "student" : "adult";
    lastTrackStorage = nextTrack;
    const loaded = loadStateFor(nextTrack);
    loaded.track = nextTrack;
    const maxUnlocked = getMaxUnlockedStepIndex(loaded);
    loaded.stepIndex = Math.max(0, Math.min(maxUnlocked, loaded.stepIndex || 0));
    state = loaded;
    saveState();
    goStep(state.stepIndex);
  }

  let suppressHashChange = false;
  function goStep(idx) {
    stopStoryboardPlayback(true);
    exitTheaterIfActive();
    clearQuizGuardAndToast();
    const t = document.getElementById("toast");
    if (t) t.hidden = true;
    const bounded = Math.max(0, Math.min(STEPS.length - 1, idx));
    if (state.track !== "student") state.track = "adult";
    lastTrackStorage = state.track;
    const maxUnlocked = getMaxUnlockedStepIndex(state);
    if (bounded > maxUnlocked) {
      showToast(getLockedStepMessage(bounded, maxUnlocked));
      return;
    }
    state.stepIndex = bounded;
    saveState();
    const nextHash = "#/" + STEPS[bounded].id;
    if (location.hash !== nextHash) {
      suppressHashChange = true;
      location.hash = nextHash;
    }
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function formatEvidenceRowsText(rows) {
    const filled = (rows || []).filter((r) => r.claim.trim() || r.siteOwner.trim() || r.crossSource.trim() || r.quoteDateScope.trim());
    if (!filled.length) return "(Chưa điền dòng nào trong bảng kiểm chứng)";
    return filled
      .map(
        (r, i) =>
          `${i + 1}. [${r.status}] Ý/Con số: ${r.claim.trim() || "(Trống)"} | Link & Chủ trang: ${r.siteOwner.trim() || "(Trống)"} | Nguồn kiểm chéo: ${r.crossSource.trim() || (r.isOfficialPrimary ? "[Trang chính chủ về giá/điều khoản]" : "(Trống)")} | Đoạn gốc, ngày & phạm vi: ${r.quoteDateScope.trim() || "(Trống)"}`
      )
      .join("\n");
  }

  function buildTutorPrompt() {
    const chuDe = state.chuDe.trim() || state.scqS.trim() || "(Chủ đề Đồ án / Bài làm của bạn)";
    const hoanCanh = state.scqS.trim() || "(Chưa điền Hoàn cảnh S)";
    const caiKho = state.scqC.trim() || "(Chưa điền Cái khó C)";
    const cauHoi = state.scqQ.trim() || "(Chưa điền Câu hỏi Q)";
    const duDoan = state.duDoan.trim() || "(Chưa điền dự đoán bên dễ có lợi ích bán hàng)";
    const bangDanChung = formatEvidenceRowsText(state.evidenceRows);
    const p11Label = state.page11Mode === "minh-bach" ? "Cặp Kiểm Chứng Minh Bạch" : "Cặp Bắt Lỗi #1";
    const capTrang11 =
      `[${p11Label}] Trước khi soi: ${state.page11Before.trim() || "(Chưa điền)"} | Sau khi soi chủ trang & đoạn gốc: ${state.page11After.trim() || "(Chưa điền)"}`;

    return (
      "Bạn là Gia sư kiểm định nguồn theo phương pháp Đọc ngang & Đối chiếu đoạn gốc. Hãy rà giúp tôi bảng dẫn chứng và cặp Trang 11 dưới đây:\n" +
      `- Chủ đề Đồ án / Bài làm: ${chuDe}\n` +
      `- Hoàn cảnh & Cái khó (S–C): ${hoanCanh} | ${caiKho}\n` +
      `- Câu hỏi & Dự đoán từ Trạm đoán / trước khi tìm (Q + Dự đoán): ${cauHoi} | ${duDoan}\n` +
      "- Bảng dẫn chứng tôi đã kiểm:\n" +
      bangDanChung +
      "\n- Cặp dự kiến đưa vào Trang 11 Hậu trường:\n" +
      capTrang11 +
      "\n\nHãy kiểm giúp tôi theo đúng 4 tiêu chuẩn sau:\n" +
      "1. Định nghĩa Giữ = khớp nguyên văn đoạn gốc, ngày công bố và phạm vi áp dụng ở đúng nguồn có thẩm quyền (giá/điều khoản chính thức của một hãng dùng trang chính chủ của hãng đó; khẳng định hiệu quả hay so sánh phải có nguồn độc lập đối chiếu cùng khớp). Có dòng nào tôi gắn Giữ nhưng chưa có đoạn gốc, bị lệch đối tượng/thời điểm, hoặc thiếu nguồn kiểm chéo độc lập (ngoại trừ thông số giá/điều khoản chính thức lấy từ trang chính chủ của chính hãng đó) không?\n" +
      "2. Có dòng nào tôi gắn Bỏ máy móc chỉ vì trang đó có bán hàng dù tôi chưa kiểm đoạn gốc hay nguồn độc lập không? Nếu thiếu căn cứ thì nhắc tôi chuyển sang Chưa xác minh.\n" +
      "3. Nếu số mục Giữ hiện dưới 3, gợi ý giúp tôi 2 hướng từ khóa tìm nguồn nghiên cứu hoặc cơ quan chuyên môn độc lập để bổ sung (không ép gắn Giữ cho đủ số).\n" +
      "4. QUY TẮC TRUNG THỰC: Nếu bạn không truy cập trực tiếp được đường dẫn tôi dán trong bảng, tuyệt đối không tự khẳng định đoạn gốc đúng hay sai — hãy yêu cầu tôi dán nguyên văn câu trích từ nguồn gốc để đối chiếu."
    );
  }

  function invalidateCopyState() {
    state.copiedTutorPrompt = false;
    state.showManualPromptBox = false;
    state.copiedCapstoneCard = false;
    state.showManualCapstoneBox = false;
    const tutorBtn = document.getElementById("b03-copy-prompt-btn");
    if (tutorBtn) tutorBtn.textContent = "📋 Sao chép câu lệnh nhờ Gia sư AI rà hộ";
    document.getElementById("b03-manual-prompt-wrap")?.remove();
    const capBtn = document.getElementById("b03-copy-capstone-btn");
    if (capBtn) capBtn.textContent = "📋 Sao chép Thẻ Hồ Sơ Dẫn Chứng (Mang sang Bài 04)";
    document.getElementById("b03-manual-capstone-wrap")?.remove();
  }

  function isEvidenceRowVerified(r) {
    if (!r) return false;
    const hasCore = Boolean(r.claim.trim() && r.siteOwner.trim() && r.quoteDateScope.trim());
    if (!hasCore) return false;
    return Boolean(r.isOfficialPrimary) || Boolean(r.crossSource.trim());
  }

  function isWorkshopComplete(st) {
    if (!st.scqS.trim() || !st.scqC.trim() || !st.scqQ.trim()) return false;
    const verifiedRows = (st.evidenceRows || []).filter((r) => isEvidenceRowVerified(r));
    return verifiedRows.length >= 1 && st.page11Before.trim().length > 0 && st.page11After.trim().length > 0;
  }

  let workshopPhase = 0;
  let workshopSourcePicked = false;
  let workshopLastCoachKey = "";

  function resolveWorkshopPhase() {
    if (workshopPhase === 1 || workshopPhase === 2 || workshopPhase === 3) return workshopPhase;
    const hasScq = Boolean(state.scqS.trim() && state.scqC.trim() && state.scqQ.trim());
    if (hasScq || (state.evidenceRows || []).some((r) => isEvidenceRowVerified(r)) || state.page11Before.trim() || state.page11After.trim()) {
      workshopPhase = 3;
    } else if (state.chuDe.trim() || state.scqS.trim() || state.scqC.trim() || state.duDoan.trim()) {
      workshopPhase = 2;
    } else {
      workshopPhase = 1;
    }
    return workshopPhase;
  }

  function focusFirstIncompleteWorkshopField() {
    const focusAndScroll = (id, msg) => {
      showToast(msg);
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) {
          el.focus();
          el.scrollIntoView({ block: "center", behavior: "smooth" });
        }
      }, 45);
    };
    if (!state.scqS.trim() || !state.scqC.trim() || !state.scqQ.trim()) {
      if (resolveWorkshopPhase() !== 2) {
        workshopPhase = 2;
        render();
      }
      if (!state.scqS.trim()) return focusAndScroll("b03-scq-s", "👆 Hãy điền Ô S (Hoàn cảnh) ở Bước 2/3 trước khi đi tiếp.");
      if (!state.scqC.trim()) return focusAndScroll("b03-scq-c", "👆 Hãy điền Ô C (Cái khó) ở Bước 2/3 trước khi đi tiếp.");
      return focusAndScroll("b03-scq-q", "👆 Hãy điền Ô Q (Câu hỏi) ở Bước 2/3 trước khi đi tiếp.");
    }
    if (resolveWorkshopPhase() !== 3) {
      workshopPhase = 3;
      render();
    }
    const firstValid = (state.evidenceRows || []).some((r) => isEvidenceRowVerified(r));
    if (!firstValid) {
      return focusAndScroll("b03-row-0-claim", "👆 Hãy điền ít nhất 1 dòng đủ Ý, Link & Chủ trang, Nguồn kiểm chéo (hoặc tích trang chính chủ về giá) và Đoạn gốc.");
    }
    if (!state.page11Before.trim()) return focusAndScroll("b03-p11-before", "👆 Hãy điền phần Trước khi soi cho Cặp Trang 11.");
    if (!state.page11After.trim()) return focusAndScroll("b03-p11-after", "👆 Hãy điền phần Sau khi soi chủ trang & đoạn gốc cho Cặp Trang 11.");
  }

  function buildCapstoneCardText() {
    const chuDe = state.chuDe.trim() || state.scqS.trim() || "(Chưa điền chủ đề Đồ án)";
    const giuVerified = (state.evidenceRows || []).filter((r) => r.status === "Giữ" && isEvidenceRowVerified(r));
    const giuIncomplete = (state.evidenceRows || []).filter((r) => r.status === "Giữ" && r.claim.trim() && !isEvidenceRowVerified(r));
    const missingNote =
      giuVerified.length < 3
        ? `\n[LƯU Ý TRUNG THỰC: Hiện mới có ${giuVerified.length}/3 mục Giữ đủ căn cứ (đã tra chủ trang & mở đoạn gốc) — Cần tìm thêm nguồn bổ sung chứ không gắn Giữ bừa cho đủ số.]`
        : "";
    const giuBlock = giuVerified.length
      ? giuVerified
          .map(
            (r, i) =>
              `${i + 1}. Ý/Con số dùng được: ${r.claim.trim()}\n` +
              `   - Link & Chủ trang: ${r.siteOwner.trim()}\n` +
              `   - Nguồn kiểm chéo: ${r.crossSource.trim() || (r.isOfficialPrimary ? "[Trang chính chủ về giá/điều khoản]" : "(Chưa ghi)")}\n` +
              `   - Nguyên văn đoạn gốc, ngày & phạm vi: ${r.quoteDateScope.trim()}`
          )
          .join("\n")
      : "(Chưa có dòng nào đủ điều kiện xếp [Giữ] — hãy điền đủ Ý, Link & Chủ trang, Nguồn kiểm chéo (hoặc tích chính chủ về giá) và Đoạn gốc ở Trang 6)";

    const incompleteBlock = giuIncomplete.length
      ? "\n\n⚠️ CẦN BỔ SUNG CĂN CỨ (chưa đủ điều kiện gắn [Giữ] vì thiếu Link & Chủ trang, Nguồn kiểm chéo hoặc Đoạn gốc — tuyệt đối chưa đưa vào Đồ án):\n" +
        giuIncomplete
          .map(
            (r, i) =>
              `- [Thiếu căn cứ #${i + 1}] ${r.claim.trim()} | Chủ trang: ${r.siteOwner.trim() || "(Thiếu)"} | Kiểm chéo: ${r.crossSource.trim() || (r.isOfficialPrimary ? "[Chính chủ giá]" : "(Thiếu)")} | Đoạn gốc: ${r.quoteDateScope.trim() || "(Thiếu)"}`
          )
          .join("\n")
      : "";

    const p11Label = state.page11Mode === "minh-bach" ? "Cặp Kiểm Chứng Minh Bạch Trang 11" : "Cặp Bắt Lỗi #1 Trang 11";
    return (
      "=== THẺ HỒ SƠ DẪN CHỨNG & SỐ LIỆU SẠCH BẪY SEO (BÀI 03 · DEEP RESEARCH) ===\n" +
      `Chủ đề Đồ án: ${chuDe}\n\n` +
      "1. Các dẫn chứng đạt nhãn [Giữ] (đã tra chủ trang & mở đoạn gốc):" +
      missingNote +
      "\n" +
      giuBlock +
      incompleteBlock +
      "\n\n" +
      `2. ${p11Label}:\n` +
      `   - Trước khi soi: ${state.page11Before.trim() || "(Chưa điền)"}\n` +
      `   - Sau khi soi chủ trang & đoạn gốc: ${state.page11After.trim() || "(Chưa điền)"}\n\n` +
      "3. Nhắc bàn giao sang Google Docs (Bài 04):\n" +
      "   Bấm Chia sẻ và xuất -> Xuất sang Tài liệu -> đặt Thẻ này ở dòng 1 trên cùng, ngay bên dưới gõ tiêu đề 'BÁO CÁO THÔ — CHƯA LỌC'."
    );
  }

  function renderStorageWarningBanner() {
    return h(
      "div",
      { id: "b03-storage-error-banner", className: "b03-warn-banner", hidden: storageHealthy },
      "⚠️ ",
      h("strong", null, "Trình duyệt đang tắt lưu tự động: "),
      "Hãy dùng nút ",
      h("strong", null, "Sao lưu (.json)"),
      " trên thanh đầu trang để không mất bài làm."
    );
  }

  const SIDEBAR_COLLAPSE_KEY = "bai03dr_sb_collapsed";
  let desktopSidebarCollapsed = false;
  try {
    desktopSidebarCollapsed = localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === "1";
  } catch (e) {}
  let mediumSidebarExpanded = false;
  let mobileDrawerOpen = false;
  let lastSidebarKey = "";

  function isMobileViewport() {
    return window.innerWidth < 860;
  }

  function isMediumViewport() {
    return window.innerWidth >= 860 && window.innerWidth < 1100;
  }

  function isStepDoneForSidebar(idx) {
    if (idx === 1 || idx === 3 || idx === 4) return isStepGatePassed(idx, state);
    if (idx === 5) {
      return Boolean(
        state.f4Facts.trim() ||
        state.f4Feelings.trim() ||
        state.f4Findings.trim() ||
        state.f4Future.trim()
      );
    }
    return idx < state.stepIndex;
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

    const maxUnlocked = getMaxUnlockedStepIndex(state);
    const doneFlags = STEPS.map((_, i) => isStepDoneForSidebar(i));
    const doneCount = doneFlags.filter(Boolean).length;
    const isCompactRail =
      (isMediumViewport() && !mediumSidebarExpanded) || (!isMobileViewport() && !isMediumViewport() && desktopSidebarCollapsed);
    const nextKey = [
      state.track,
      state.stepIndex,
      maxUnlocked,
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
        const isLocked = i > maxUnlocked;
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
                  showToast(getLockedStepMessage(i, maxUnlocked));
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
        h("span", { className: "sb-head-title" }, "Mục lục bài học"),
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

    if (stagePill) stagePill.hidden = false;
    if (dock) dock.hidden = false;
    if (badge) {
      badge.hidden = false;
      badge.textContent = isStudent() ? "Học sinh" : "Người lớn";
    }

    if (stageNumEl) stageNumEl.textContent = `Trang ${state.stepIndex + 1}/${STEPS.length}`;
    if (stageNameEl) stageNameEl.textContent = STEPS[state.stepIndex]?.shortTitle || "";

    syncSidebarBodyClasses();
    renderSidebar(false);

    const prevBtn = document.getElementById("dock-prev-btn");
    const nextBtn = document.getElementById("dock-next-btn");

    const stepId = STEPS[state.stepIndex]?.id || "";
    const isQuizStep = stepId === "tram-doan" || stepId === "ban-le";
    const actIdx = stepId === "tram-doan" ? 0 : stepId === "ban-le" ? 1 : -1;
    const subKey = stepId === "tram-doan" ? "quiz0SubIndex" : "quiz1SubIndex";
    const qs = actIdx >= 0 ? activeQuestions(actIdx) : [];
    const qIdx = isQuizStep ? Math.max(0, Math.min(qs.length - 1, state[subKey] || 0)) : 0;

    if (prevBtn) {
      if (isQuizStep && qIdx > 0) {
        prevBtn.textContent = "← Câu trước";
        prevBtn.onclick = () => {
          clearQuizGuardAndToast();
          state[subKey] = qIdx - 1;
          saveState();
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        };
      } else {
        prevBtn.textContent = state.stepIndex === 0 ? "← Màn chào" : "← Quay lại";
        prevBtn.onclick = () => {
          clearQuizGuardAndToast();
          if (state.stepIndex === 0) goWelcome();
          else goStep(state.stepIndex - 1);
        };
      }
    }

    updateDockStorageStatus();

    if (nextBtn) {
      const curQ = isQuizStep ? qs[qIdx] : null;
      const curAnsVal = curQ ? state.quizAnswers[curQ.id] : undefined;
      const curPassed = curQ ? curAnsVal === curQ.answer : true;
      const allQuizPassed = isQuizStep ? qs.every((item) => state.quizAnswers[item.id] === item.answer) : true;
      const isWorkshop = stepId === "xuong-viec-that";
      const workshopReady = isWorkshop ? isWorkshopComplete(state) : true;

      const canAdvance = isQuizStep
        ? qIdx < qs.length - 1
          ? curPassed
          : curPassed && allQuizPassed
        : isWorkshop
          ? workshopReady
          : true;

      nextBtn.style.opacity = !canAdvance ? "0.52" : "1";
      nextBtn.setAttribute("aria-disabled", !canAdvance ? "true" : "false");

      if (isQuizStep && !canAdvance) {
        nextBtn.textContent = qIdx < qs.length - 1 ? `Sang Câu ${qIdx + 2}/${qs.length} →` : "Tiếp tục →";
        nextBtn.onclick = () => {
          if (!curPassed) {
            quizGuardMsg =
              typeof curAnsVal === "number"
                ? "👆 Phương án vừa chọn chưa trúng ý cốt lõi — hãy chọn lại phương án đúng bên dưới."
                : "👆 Hãy chọn một phương án (A, B, C hoặc D) ở ngay bên dưới trước khi đi tiếp.";
          } else {
            const firstUnfinished = qs.findIndex((item) => state.quizAnswers[item.id] !== item.answer);
            if (firstUnfinished >= 0) state[subKey] = firstUnfinished;
            quizGuardMsg = `👆 Hãy hoàn thành đủ ${qs.length} câu trước khi sang trang tiếp theo.`;
          }
          saveState();
          render();
          document.querySelector(".b03-quiz-guard-banner")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
        };
      } else if (isWorkshop && !canAdvance) {
        nextBtn.textContent = "Tiếp tục →";
        nextBtn.onclick = () => focusFirstIncompleteWorkshopField();
      } else if (isQuizStep && qIdx < qs.length - 1) {
        nextBtn.textContent = `Sang Câu ${qIdx + 2}/${qs.length} →`;
        nextBtn.onclick = () => {
          clearQuizGuardAndToast();
          state[subKey] = qIdx + 1;
          saveState();
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        };
      } else if (state.stepIndex >= STEPS.length - 1) {
        nextBtn.textContent = "Hoàn thành Bài 03 ✓";
        nextBtn.onclick = () =>
          showToast("Chúc mừng bạn hoàn thành Bài 03! Hãy sao chép Thẻ Hồ Sơ Dẫn Chứng mang sang Bài 04 (Google Docs).");
      } else {
        nextBtn.textContent = "Tiếp tục →";
        nextBtn.onclick = () => {
          clearQuizGuardAndToast();
          goStep(state.stepIndex + 1);
        };
      }
    }
  }

  /* -------------------- MÀN CHÀO TỐI GIẢN (W-01 <= 55 ÂM TIẾT) -------------------- */
  function renderWelcome() {
    const w = DATA.welcome || {};
    const tracks = w.tracks || [];
    const adultCard = tracks[0] || { badge: "NGƯỜI LỚN", title: "Soi nguồn mở, gạt bẫy bài bán hàng", meta: "🎬 2 video · 6 bước" };
    const studentCard = tracks[1] || { badge: "HỌC SINH", title: "Lớp 7–11", meta: "Sắp mở" };

    return h(
      "section",
      { className: "b03-hero-welcome" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b03-welcome-header" },
        h("span", { className: "b03-eyebrow" }, w.badge || "BÀI 03"),
        h("h1", { className: "b03-welcome-title" }, w.title || DATA.title)
      ),
      h(
        "div",
        { className: "b03-track-grid" },
        h(
          "article",
          {
            className: "b03-track-card active-track",
            role: "button",
            tabindex: "0",
            "aria-label": adultCard.badge + " — " + adultCard.title,
            onClick: () => selectTrack("adult"),
            onKeydown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                selectTrack("adult");
              }
            }
          },
          h(
            "div",
            { className: "b03-track-top" },
            h(
              "div",
              null,
              h("span", { className: "b03-eyebrow" }, adultCard.badge),
              h("h2", { style: "font-size:20.5px;font-weight:800;line-height:1.34;margin:6px 0 0;" }, adultCard.title)
            ),
            h("img", {
              className: "b03-sticker-avatar",
              src: "media/stickers/Sticker-07-Vay-Chao-Than-Thien.png",
              alt: "Nhân vật đồng hành Bài 03"
            })
          ),
          h(
            "div",
            { className: "b03-track-footer" },
            h("span", null, adultCard.meta),
            h("span", { className: "b03-arrow-circle", "aria-hidden": "true" }, "→")
          )
        ),
        h(
          "article",
          {
            className: "b03-track-card active-track",
            role: "button",
            tabindex: "0",
            "aria-label": studentCard.badge + " — " + studentCard.title,
            onClick: () => selectTrack("student"),
            onKeydown: (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                selectTrack("student");
              }
            }
          },
          h(
            "div",
            { className: "b03-track-top" },
            h(
              "div",
              null,
              h("span", { className: "b03-eyebrow" }, studentCard.badge),
              h("h2", { style: "font-size:20.5px;font-weight:800;line-height:1.34;margin:6px 0 0;" }, studentCard.title)
            ),
            h("img", {
              className: "b03-sticker-avatar",
              src: "media/stickers-student/Transparent-07-Vay-Chao-Than-Thien.png",
              alt: "Nhân vật đồng hành nhánh Học sinh"
            })
          ),
          h(
            "div",
            { className: "b03-track-footer" },
            h("span", null, studentCard.meta),
            h("span", { className: "b03-arrow-circle", "aria-hidden": "true" }, "→")
          )
        )
      )
    );
  }

  /* -------------------- COMPONENT PHÁT VIDEO / STORYBOARD DÙNG CHUNG CLIP 1 & CLIP 2 -------------------- */
  function renderClipPlayerStage(vidCfg, sceneIndexKey, clipNum) {
    const scenes = vidCfg.scenes || [];
    const chapters = vidCfg.chapters || [];
    const curIdx = Math.max(0, Math.min(scenes.length - 1, state[sceneIndexKey] || 0));
    const curScene = scenes[curIdx] || scenes[0];

    let mediaFrameContent = null;
    if (vidCfg.mp4Ready && vidCfg.src) {
      mediaFrameContent = h(
        "video",
        {
          id: "b03-main-video",
          className: "b03-video-player",
          controls: true,
          playsinline: true,
          preload: "metadata",
          poster: vidCfg.poster
        },
        h("source", { src: vidCfg.src, type: "video/mp4" }),
        h("track", { kind: "subtitles", default: true, src: vidCfg.vtt, srclang: "vi", label: "Tiếng Việt" }),
        "Trình duyệt của bạn không hỗ trợ thẻ video HTML5."
      );
    } else {
      const isPlaying = sbPlayClip === clipNum;
      mediaFrameContent = h(
        "div",
        { className: "b03-sb-canvas", role: "region", "aria-label": `Trình xem trước các cảnh Clip ${clipNum}` },
        h(
          "div",
          { className: "b03-sb-visual-wrap" },
          h("img", { className: "b03-sb-photo", src: curScene.imgSrc, alt: curScene.imgAlt || curScene.headline }),
          !isPlaying
            ? h(
                "button",
                {
                  type: "button",
                  id: "b03-sb-overlay-play",
                  className: "b03-sb-play-overlay",
                  onClick: () => toggleStoryboardPlayback(clipNum, scenes, sceneIndexKey)
                },
                "▶ Phát thử mạch clip"
              )
            : null,
          h(
            "div",
            { className: "b03-sb-progress-track", "aria-hidden": "true" },
            h("div", {
              id: `b03-sb-fill-${clipNum}`,
              className: "b03-sb-progress-fill",
              style: `width:${isPlaying ? Math.min(100, sbProgressPct).toFixed(1) : 0}%`
            })
          )
        ),
        h(
          "div",
          { className: "b03-sb-caption-bar" },
          h("p", { className: "b03-sb-spoken" }, curScene.spoken),
          curScene.sticker ? h("img", { className: "b03-sb-sticker", src: curScene.sticker, alt: "Nhân vật hướng dẫn" }) : null
        ),
        h(
          "div",
          { className: "b03-sb-nav-row" },
          h(
            "div",
            { className: "b03-sb-play-controls" },
            h(
              "button",
              {
                type: "button",
                id: "b03-sb-play-btn",
                className: "b03-sb-play-btn" + (isPlaying ? " playing" : ""),
                onClick: () => toggleStoryboardPlayback(clipNum, scenes, sceneIndexKey)
              },
              isPlaying ? "⏸ Tạm dừng" : "▶ Phát thử"
            ),
            h(
              "button",
              {
                type: "button",
                className: "b03-sb-speed-btn",
                title: "Đổi tốc độ xem thử mạch cảnh",
                onClick: () => {
                  sbSpeed = sbSpeed === 1 ? 1.5 : 1;
                  render();
                }
              },
              `${sbSpeed}×`
            )
          ),
          h(
            "button",
            {
              type: "button",
              className: "b03-sb-step-btn",
              disabled: curIdx <= 0,
              onClick: () => {
                stopStoryboardPlayback(true);
                state[sceneIndexKey] = Math.max(0, curIdx - 1);
                saveState();
                render();
              }
            },
            "‹ Trước"
          ),
          h(
            "div",
            { className: "b03-sb-dots", role: "group", "aria-label": "Chọn nhanh từng cảnh" },
            ...scenes.map((s, sIdx) =>
              h(
                "button",
                {
                  type: "button",
                  className: "b03-sb-num-btn" + (sIdx === curIdx ? " active" : ""),
                  "aria-pressed": String(sIdx === curIdx),
                  title: `${s.stepLabel} (${s.time})`,
                  onClick: () => {
                    stopStoryboardPlayback(true);
                    state[sceneIndexKey] = sIdx;
                    saveState();
                    render();
                  }
                },
                String(sIdx + 1)
              )
            )
          ),
          h(
            "button",
            {
              type: "button",
              className: "b03-sb-step-btn",
              disabled: curIdx >= scenes.length - 1,
              onClick: () => {
                stopStoryboardPlayback(true);
                state[sceneIndexKey] = Math.min(scenes.length - 1, curIdx + 1);
                saveState();
                render();
              }
            },
            "Kế ›"
          )
        )
      );
    }

    return h(
      "div",
      { className: "b03-video-stage" },
      !vidCfg.mp4Ready
        ? h(
            "div",
            { className: "b03-preview-ribbon" },
            h("span", null, "🎞️ " + vidCfg.previewNotice),
            h("span", { style: "color:#fde68a;font-weight:700;" }, `${curScene.stepLabel} · ${curScene.time}`)
          )
        : null,
      h(
        "div",
        { id: "b03-theater-target", className: "b03-video-frame" },
        h(
          "div",
          { className: "b03-theater-topbar" },
          h(
            "button",
            { type: "button", id: "b03-theater-close-btn", className: "b03-theater-close-btn", onClick: () => exitTheaterIfActive(true) },
            "✕"
          )
        ),
        mediaFrameContent,
        !vidCfg.mp4Ready && curScene.zoomImgSrc
          ? h(
              "details",
              { className: "b03-science-details", style: "max-width:920px;margin:0 auto;border-radius:0;border-left:none;border-right:none;border-bottom:none;" },
              h("summary", null, "🔍 " + (curScene.zoomImgLabel || "Bấm mở ảnh cắt 1:1 đoạn gốc kiểm chứng") + " ▾"),
              h("img", { className: "b03-zoom-crop-img", src: curScene.zoomImgSrc, alt: curScene.zoomImgLabel || curScene.headline })
            )
          : null
      ),
      h(
        "div",
        { className: "b03-mobile-zoom-bar" },
        h("span", null, "📱 Mở trên điện thoại: Bấm Phóng toàn màn hình ngang để đọc rõ từng chữ trên màn hình."),
        h(
          "button",
          {
            type: "button",
            id: "b03-fullscreen-btn",
            className: "b03-fullscreen-btn",
            onClick: () => {
              document.body.classList.add("b03-theater-active");
              const frame = document.getElementById("b03-theater-target");
              if (frame) frame.scrollTop = 0;
              const v = document.getElementById("b03-main-video");
              if (v && v.requestFullscreen) v.requestFullscreen().catch(() => {});
              document.getElementById("b03-theater-close-btn")?.focus();
            }
          },
          "⛶ Phóng toàn màn hình ngang"
        )
      ),
      chapters.length
        ? h(
            "div",
            { className: "b03-scene-rail", role: "group", "aria-label": `Chuyển nhanh tới từng mốc Clip ${clipNum}` },
            ...chapters.map((ch, cIdx) => {
              const nextChapterScene = chapters[cIdx + 1]?.sceneIdx ?? scenes.length;
              const isActiveChapter = !vidCfg.mp4Ready && curIdx >= ch.sceneIdx && curIdx < nextChapterScene;
              return h(
                "button",
                {
                  type: "button",
                  className: "b03-scene-chip" + (isActiveChapter ? " active" : ""),
                  onClick: () => {
                    if (vidCfg.mp4Ready) {
                      const v = document.getElementById("b03-main-video");
                      if (v) {
                        v.currentTime = ch.sec;
                        v.play().catch(() => {});
                      }
                    } else {
                      stopStoryboardPlayback(true);
                      state[sceneIndexKey] = ch.sceneIdx || 0;
                      saveState();
                      render();
                    }
                  }
                },
                ch.label
              );
            })
          )
        : null
    );
  }

  /* -------------------- TRANG 1 / 6: CLIP 1 CƠ CHẾ SEO & HỎI NGẮN AI -------------------- */
  function renderStep1() {
    const vidCfg = activeClip1();
    return h(
      "div",
      { className: "b03-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b03-card" },
        h("span", { className: "b03-eyebrow" }, `Clip 1 · ${vidCfg.durationLabel || "1:58"}`),
        h("h1", { style: "font-size:19px;font-weight:800;margin:2px 0 8px;line-height:1.28;" }, "Vì sao bài đứng đầu Google hoặc câu trả lời ngắn của AI chưa chắc là kiến thức đúng?"),
        renderClipPlayerStage(vidCfg, "clip1SceneIndex", 1),
        h(
          "details",
          { className: "b03-science-details" },
          h("summary", null, "🔬 Căn cứ khoa học về thiên lệch thứ hạng tìm kiếm & SEO tiếp thị (Tầng 2 ▾)"),
          h(
            "ul",
            null,
            h("li", null, h("strong", null, "Pan et al. (2007 · JCMC, 12(3), 801–823 · DOI: 10.1111/j.1083-6101.2007.00351.x): "), "Thí nghiệm theo dõi mắt trên sinh viên đại học ghi nhận xu hướng bấm vào kết quả xếp vị trí đầu trang Google ngay cả khi tóm tắt bên dưới liên quan hơn."),
            h("li", null, h("strong", null, "Bevendorff, Wiegmann, Potthast, & Stein (2024 · ECIR 2024, LNCS 14610, tr. 56–71): "), "Theo dõi 1 năm 7.392 truy vấn đánh giá sản phẩm cho thấy vị trí xếp hạng cao đi kèm mật độ dấu hiệu tối ưu SEO và liên kết hoa hồng tiếp thị cao hơn, chứ không phải giấy bảo chứng độ chính xác khoa học."),
            h("li", null, h("strong", null, "Google Search Docs (howsearchworks/ranking-results & spam-policies): "), "Quảng cáo gắn chữ Được tài trợ tách biệt khỏi kết quả tự nhiên; công cụ tìm kiếm xếp hạng theo độ liên quan và tín hiệu kỹ thuật, không đóng vai hội đồng kiểm định khoa học.")
          )
        )
      )
    );
  }

  /* -------------------- COMPONENT QUIZ DÙNG CHUNG TRANG 2 (TRẠM ĐOÁN) & TRANG 4 (BẢN LỀ) -------------------- */
  function renderQuizStep(actIdx, subKey, stepTitle, eyebrowLabel) {
    const qs = activeQuestions(actIdx);
    const qIdx = Math.max(0, Math.min(qs.length - 1, state[subKey] || 0));
    const q = qs[qIdx];
    const picked = state.quizAnswers[q.id];
    const isAnswered = typeof picked === "number";
    const isCorrect = isAnswered && picked === q.answer;
    const letters = ["A", "B", "C", "D"];

    return h(
      "div",
      { className: "b03-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b03-card" },
        h(
          "div",
          { className: "b03-quiz-progress" },
          h("span", { className: "b03-eyebrow", style: "margin-bottom:0;" }, `Câu ${qIdx + 1} / ${qs.length}`),
          h(
            "div",
            { className: "b03-q-dots", "aria-label": "Tiến độ câu hỏi" },
            ...qs.map((item, idx) => {
              const ans = state.quizAnswers[item.id];
              const ok = ans === item.answer;
              return h("span", {
                "aria-hidden": "true",
                style:
                  "display:inline-block;width:" +
                  (idx === qIdx ? "22px" : "9px") +
                  ";height:9px;border-radius:999px;background:" +
                  (ok ? "var(--success)" : idx === qIdx ? "var(--accent-solid)" : "var(--border)") +
                  ";transition:width 0.18s ease;"
              });
            })
          )
        ),
        h("div", { style: "font-size:13px;font-weight:700;color:var(--ink-muted);margin-bottom:4px;" }, stepTitle),
        h("h1", { style: "font-size:19px;font-weight:800;line-height:1.42;margin:2px 0 4px;" }, q.prompt),
        quizGuardMsg
          ? h(
              "div",
              {
                className: "b03-quiz-guard-banner",
                role: "alert",
                style: "background:#FEF3C7;border:1.5px solid #F59E0B;color:#92400E;border-radius:10px;padding:9px 13px;font-size:13.5px;font-weight:700;margin:10px 0 4px;line-height:1.42;"
              },
              quizGuardMsg
            )
          : null,
        h(
          "div",
          { className: "b03-opt-list" },
          ...q.options.flatMap((optText, oIdx) => {
            let cls = "b03-opt-btn";
            const isThisPicked = isAnswered && picked === oIdx;
            if (isThisPicked) cls += oIdx === q.answer ? " picked-right" : " picked-wrong";
            const btnNode = h(
              "button",
              {
                type: "button",
                className: cls,
                onClick: () => {
                  clearQuizGuardAndToast();
                  state.quizAnswers[q.id] = oIdx;
                  saveState();
                  render();
                  requestAnimationFrame(() => {
                    document.querySelector(".b03-feedback-box")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
                  });
                }
              },
              h("span", { className: "b03-opt-letter" }, letters[oIdx]),
              h("span", null, optText)
            );
            if (!isThisPicked) return [btnNode];
            return [
              btnNode,
              h(
                "div",
                { className: "b03-feedback-box " + (isCorrect ? "ok" : "retry"), role: "status", style: "margin:2px 0 6px;" },
                !isCorrect ? h("img", { src: stickerPath("Transparent-03-Giat-Minh-Phat-Hien-Bay.png"), alt: "Lưu ý hiểu nhầm", style: "width:42px;height:auto;flex-shrink:0;" }) : null,
                h("div", null, h("strong", null, isCorrect ? "✓ Chuẩn xác: " : "💡 Chưa trúng ý cốt lõi — hãy chọn lại: "), q.explanations[picked])
              )
            ];
          })
        )
      )
    );
  }

  function renderStep3() {
    return renderQuizStep(0, "quiz0SubIndex", "Đoán hướng phá vây trước khi mở Clip 2", "Trang 2 / 6 · Trạm đoán");
  }

  /* -------------------- TRANG 3 / 6: CLIP 2 BÀI GIẢNG & THỰC CHIẾN DEEP RESEARCH -------------------- */
  function renderStep4() {
    const vidCfg = activeClip2();
    const scienceItems = [
      h("li", null, h("strong", null, "Wineburg & McGrew (2019 · Teachers College Record, 121(11), 1–40 · DOI: 10.1177/016146811912101102): "), "Chuyên gia kiểm chứng tin không đọc dọc giao diện tự giới thiệu của trang lạ, mà mở tab mới tra xem bên ngoài nói gì về chủ thể đứng sau trang đó rồi đối chiếu sang nguồn độc lập."),
      h("li", null, h("strong", null, "McGrew et al. (2018 · TRSE, 46(2), 165–193) & Wineburg et al. (2022 · JEP, 114(5), 893–909 · DOI: 10.1037/edu0000740): "), "Thử nghiệm thực địa toàn học khu chứng minh 3 câu hỏi cốt lõi (Ai đứng sau? Bằng chứng là gì? Nguồn độc lập khác nói gì?) giúp người học cải thiện rõ kỹ năng kiểm nguồn trên Internet mở.")
    ];
    if (!isStudent()) {
      scienceItems.push(
        h("li", null, h("strong", null, "Quy định tài khoản 18+ (Google Help 15719111): "), "Deep Research yêu cầu tài khoản Google đủ 18 tuổi, mất khoảng 5–10 phút để hoàn tất; học sinh dưới 18 tuổi thực hành cùng phụ huynh trên tài khoản 18+ của phụ huynh.")
      );
    }
    return h(
      "div",
      { className: "b03-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b03-card" },
        h("span", { className: "b03-eyebrow" }, `Clip 2 · ${vidCfg.durationLabel || "2:50"}`),
        h("h1", { style: "font-size:19px;font-weight:800;margin:2px 0 8px;line-height:1.28;" }, "Dùng Deep Research có Chỉnh sửa kế hoạch, Đọc ngang tra chủ trang & Mở đoạn gốc"),
        renderClipPlayerStage(vidCfg, "clip2SceneIndex", 2),
        h(
          "div",
          { className: "b03-medical-banner" },
          "🩺 ",
          h("strong", null, "Lưu ý an toàn y tế: "),
          isStudent()
            ? "Bài học hướng dẫn cách kiểm chứng nguồn thông tin, không thay thế tư vấn y khoa và không khuyên dùng hay ngừng bất kỳ sản phẩm nào. Nếu còn lo lắng về dinh dưỡng hoặc chiều cao, hãy đi khám bác sĩ hoặc xét nghiệm trước."
            : "Bài học hướng dẫn cách kiểm chứng nguồn thông tin, không thay thế tư vấn y khoa và không khuyên dùng hay ngừng bất kỳ sản phẩm nào. Trẻ có nhu cầu dinh dưỡng hoặc chậm lớn cần bác sĩ thăm khám."
        ),
        h(
          "details",
          { className: "b03-science-details" },
          h("summary", null, "🔬 Vì sao Đọc ngang (Lateral Reading) thắng cách đọc kỹ từng chữ trên một trang lạ? (Tầng 2 ▾)"),
          h("ul", null, ...scienceItems)
        )
      )
    );
  }

  function renderStep5() {
    return renderQuizStep(1, "quiz1SubIndex", "Chẩn đoán 4 hiểu nhầm về Đọc ngang & 3 nhãn kiểm định", "Trang 4 / 6 · Bản lề");
  }

  /* -------------------- TRANG 5 / 6: XƯỞNG VIỆC THẬT (3 PHA THU GỌN + STICKER BÓNG THOẠI M-29) -------------------- */
  function buildB03CoachRow(initialCoach) {
    const img = h("img", {
      className: "b03-coach-sticker",
      src: stickerPath(initialCoach.sticker),
      alt: ""
    });
    const bubble = h("div", {
      className: "b03-coach-bubble",
      "aria-live": "polite"
    });
    bubble.innerHTML = initialCoach.html;
    workshopLastCoachKey = initialCoach.key;
    return { row: h("div", { className: "b03-coach-row" }, img, bubble), img, bubble };
  }

  function getB03CoachState(phase) {
    const hasScq = Boolean(state.scqS.trim() && state.scqC.trim() && state.scqQ.trim());
    const hasEvidence = (state.evidenceRows || []).some((r) => isEvidenceRowVerified(r));
    const hasP11 = Boolean(state.page11Before.trim() && state.page11After.trim());

    if (phase === 1) {
      return {
        key: "p1",
        sticker: "Sticker-01-Chi-Tay-Dan-Chuyen.png",
        html: "Mở Deep Research hoặc dùng <strong>3 hồ sơ mẫu</strong> rồi sang Bước 2 nhé!"
      };
    }
    if (phase === 2) {
      if (hasScq) {
        return {
          key: "p2-ready",
          sticker: "Sticker-08-Hai-Tay-Gio-Like.png",
          html: "Đủ S–C–Q rồi! Bấm xuống <strong>Bước 3: Kiểm nguồn</strong> nhé."
        };
      }
      return {
        key: "p2-fill",
        sticker: "Sticker-04-Ghi-Chep-Nghi-Truoc.png",
        html: "Ghi ngắn <strong>S – C – Q</strong> và dự đoán trước khi tìm nhé!"
      };
    }
    if (isWorkshopComplete(state)) {
      return {
        key: "p3-done",
        sticker: "Sticker-08-Hai-Tay-Gio-Like.png",
        html: "Chuẩn rồi! Chép lệnh Gia sư hoặc bấm <strong>Tiếp tục</strong> nhé."
      };
    }
    if (!hasEvidence) {
      return {
        key: "p3-ev",
        sticker: "Sticker-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
        html: "Tra chủ trang, mở <strong>đoạn gốc</strong> rồi điền 1 dòng dẫn chứng nhé!"
      };
    }
    if (!hasP11) {
      return {
        key: "p3-p11",
        sticker: "Sticker-01-Chi-Tay-Dan-Chuyen.png",
        html: "Điền thêm <strong>Cặp Trang 11</strong> (Trước & Sau khi soi) nhé!"
      };
    }
    return {
      key: "p3-scq",
      sticker: "Sticker-04-Ghi-Chep-Nghi-Truoc.png",
      html: "Quay lại Bước 2 điền đủ 3 ô S – C – Q là xong."
    };
  }

  function updateB03CoachInPlace(coachRefs, phase) {
    if (!coachRefs) return;
    const next = getB03CoachState(phase);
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

  function renderStep6() {
    const curPhase = resolveWorkshopPhase();
    const curTab = VALID_TABS.has(state.workshopTab) ? state.workshopTab : "do-an-rieng";
    const topics = activeTopics();
    const packs = activeSamplePacks();
    const hasScq = Boolean(state.scqS.trim() && state.scqC.trim() && state.scqQ.trim());
    const hasStep3Done = Boolean((state.evidenceRows || []).some((r) => isEvidenceRowVerified(r)) && state.page11Before.trim() && state.page11After.trim());
    const step1Done = workshopSourcePicked || Boolean(state.chuDe.trim() || state.scqS.trim());

    let activeCoachRefs = null;

    function buildMiniSteps() {
      const steps = [
        { p: 1, label: "① Chọn nguồn", cls: curPhase === 1 ? "active" : step1Done ? "done" : "" },
        { p: 2, label: "② Nghĩ S–C–Q", cls: curPhase === 2 ? "active" : hasScq ? "done" : "" },
        { p: 3, label: "③ Kiểm nguồn", cls: curPhase === 3 ? "active" : hasStep3Done ? "done" : "" }
      ];
      return h(
        "div",
        { className: "b03-mini-steps", role: "tablist", "aria-label": "3 bước thực hành" },
        ...steps.map((it) =>
          h(
            "button",
            {
              type: "button",
              className: "b03-mini-step " + it.cls,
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
      updateB03CoachInPlace(activeCoachRefs, curPhase);
    }

    const tabsBar = h(
      "div",
      { className: "b03-source-tabs", role: "tablist", "aria-label": "Ba đường chuẩn bị chủ đề thực hành" },
      ...[
        { id: "do-an-rieng", label: "🎯 Tab 1 · Đồ án riêng" },
        { id: "ket-hop-tep", label: "📁 Tab 2 · Kết hợp tệp riêng" },
        { id: "ho-so-mau", label: "📚 Tab 3 · 3 Hồ sơ mẫu" }
      ].map((tb) =>
        h(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": String(curTab === tb.id),
            className: "b03-source-tab" + (curTab === tb.id ? " active" : ""),
            onClick: () => {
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
    if (curTab === "do-an-rieng") {
      tabPanel = h(
        "div",
        { className: "b03-source-panel" },
        h("p", { style: "margin:0;font-size:13.8px;line-height:1.48;" }, "Chạy Deep Research cho chủ đề Đồ án bạn đang làm (hoặc chọn nhanh gợi ý):"),
        h(
          "div",
          { className: "b03-chip-row" },
          ...topics.map((tp) =>
            h(
              "button",
              {
                type: "button",
                className: "b03-topic-chip",
                onClick: () => {
                  invalidateCopyState();
                  if (!state.chuDe.trim()) state.chuDe = tp;
                  state.scqS = tp;
                  workshopSourcePicked = true;
                  workshopPhase = 2;
                  saveState();
                  render();
                  showToast("Đã điền gợi ý vào Bước 2 (S – C – Q)!");
                }
              },
              "+ " + tp
            )
          )
        )
      );
    } else if (curTab === "ket-hop-tep") {
      tabPanel = h(
        "div",
        { className: "b03-source-panel" },
        h(
          "p",
          { style: "margin:0;font-size:13.8px;line-height:1.5;" },
          "Trong ",
          h("strong", null, "gemini.google.com"),
          ", bấm ",
          h("strong", null, "+ → Thêm tệp / Drive / Sổ NotebookLM"),
          " để kết hợp tài liệu riêng với ",
          h("strong", null, "Deep Research"),
          "."
        )
      );
    } else {
      tabPanel = h(
        "div",
        { className: "b03-source-panel" },
        h("p", { style: "margin:0;font-size:13.6px;line-height:1.45;" }, "Dùng khi tập thử hoặc hết lượt Deep Research:"),
        ...packs.map((pk) =>
          h(
            "div",
            { style: "display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;background:var(--surface);padding:9px 11px;border-radius:10px;border:1px solid var(--border);" },
            h(
              "div",
              { style: "display:flex;flex-wrap:wrap;gap:8px;" },
              h("a", { href: pk.pdfFile, download: "", className: "btn-secondary", style: "font-size:12.8px;padding:6px 10px;text-decoration:none;" }, "⬇ " + pk.pdfTitle),
              h("a", { href: pk.mdFile, download: "", className: "btn-secondary", style: "font-size:12.8px;padding:6px 10px;text-decoration:none;" }, "⬇ " + pk.mdTitle)
            ),
            h(
              "button",
              {
                type: "button",
                className: "b03-topic-chip",
                onClick: () => {
                  invalidateCopyState();
                  state.chuDe = pk.tabLabel;
                  state.scqS = pk.scqPrefill;
                  state.scqC = pk.cPrefill;
                  if (pk.qPrefill) state.scqQ = pk.qPrefill;
                  workshopSourcePicked = true;
                  workshopPhase = 2;
                  saveState();
                  render();
                  showToast("Đã điền đề bài " + pk.tabLabel + " sang Bước 2!");
                }
              },
              "Dùng đề bài này →"
            )
          )
        )
      );
    }

    const markDirtyIfCopied = () => {
      invalidateCopyState();
    };

    const manualPromptWrap = state.showManualPromptBox
      ? h(
          "div",
          { id: "b03-manual-prompt-wrap", style: "margin-top:10px;" },
          h("p", { className: "b03-hint", style: "color:var(--ink);font-weight:700;" }, "Nhấn giữ chọn Sao chép (Ctrl+C / Cmd+C) câu lệnh Gia sư dưới đây:"),
          h("textarea", {
            className: "b03-textarea",
            rows: 6,
            readonly: true,
            value: buildTutorPrompt(),
            onClick: (e) => selectAllInTextarea(e.target)
          })
        )
      : null;

    const blocks = [renderStorageWarningBanner(), miniStepsWrap];

    if (curPhase === 1) {
      activeCoachRefs = buildB03CoachRow(getB03CoachState(1));
      blocks.push(
        h(
          "div",
          { className: "b03-card" },
          h("span", { className: "b03-eyebrow" }, "Trang 5 / 6 · Bước 1/3 · Chọn đường làm việc"),
          h("h1", { style: "font-size:21px;font-weight:800;margin:2px 0 0;" }, isStudent() ? "Mở Deep Research & chọn chủ đề" : "Mở Deep Research (18+) & chọn chủ đề"),
          activeCoachRefs.row,
          h(
            "p",
            { style: "font-size:13.8px;color:var(--ink-secondary);margin:0 0 10px;line-height:1.45;" },
            "Vào ",
            h("strong", null, "gemini.google.com"),
            " → ",
            h("strong", null, "Tư duy / Pro"),
            " → ",
            h("strong", null, "+ → Công cụ khác → Deep Research"),
            isStudent() ? " (hoặc dùng Tab 3 · 3 Hồ sơ mẫu)." : "."
          ),
          tabsBar,
          tabPanel,
          h(
            "button",
            {
              type: "button",
              className: "btn-tactile",
              style: "width:100%;margin-top:12px;justify-content:center;",
              onClick: () => {
                workshopSourcePicked = true;
                workshopPhase = 2;
                render();
                setTimeout(() => document.getElementById("b03-scq-s")?.focus(), 40);
              }
            },
            "Xong chọn nguồn → Sang Bước 2: Nghĩ S–C–Q"
          )
        )
      );
    } else {
      blocks.push(
        h(
          "div",
          { className: "b03-phase-bar" + (step1Done ? "" : " is-pending") },
          h("span", { className: "b03-phase-status" }, step1Done ? "✓ Bước 1: Đã chọn nguồn thực hành" : "○ Bước 1: Chọn nguồn / 3 Hồ sơ mẫu"),
          h(
            "button",
            {
              type: "button",
              className: "b03-mini-btn",
              onClick: () => {
                workshopPhase = 1;
                render();
              }
            },
            "Mở Bước 1 ▾"
          )
        )
      );
    }

    if (curPhase === 2) {
      activeCoachRefs = buildB03CoachRow(getB03CoachState(2));
      blocks.push(
        h(
          "div",
          { className: "b03-card" },
          h("span", { className: "b03-eyebrow" }, "Bước 2/3 · Mình nghĩ trước (S – C – Q)"),
          h("h2", { style: "font-size:19.5px;font-weight:800;margin:2px 0 0;" }, "Đặt Hoàn cảnh · Cái khó · Câu hỏi"),
          activeCoachRefs.row,
          h(
            "div",
            { className: "b03-field-group" },
            h("label", { className: "b03-label", for: "b03-chude" }, "Chủ đề Đồ án / Bài làm (tùy chọn):"),
            h("input", {
              type: "text",
              id: "b03-chude",
              className: "b03-input",
              maxlength: MAX_TEXT_LEN,
              placeholder: isStudent()
                ? "VD: Dinh dưỡng tuổi dậy thì / Ứng dụng luyện trí nhớ"
                : "VD: Dinh dưỡng tuổi dậy thì / So sánh phần mềm bán hàng",
              value: state.chuDe,
              onInput: (e) => {
                state.chuDe = e.target.value;
                markDirtyIfCopied();
                saveState();
                refreshLiveIndicators();
              }
            })
          ),
          h(
            "div",
            { className: "b03-field-group" },
            h("label", { className: "b03-label", for: "b03-scq-s" }, "1. Hoàn cảnh (S · Situation):"),
            h("textarea", {
              id: "b03-scq-s",
              className: "b03-textarea",
              rows: 2,
              maxlength: MAX_TEXT_LEN,
              placeholder: isStudent()
                ? "VD: Mình 13 tuổi, đang tìm hiểu về..."
                : "VD: Đang tìm hiểu viên uống bổ sung canxi và kẽm cho con tuổi dậy thì.",
              value: state.scqS,
              onInput: (e) => {
                state.scqS = e.target.value;
                markDirtyIfCopied();
                saveState();
                refreshLiveIndicators();
              }
            })
          ),
          h(
            "div",
            { className: "b03-field-group" },
            h("label", { className: "b03-label", for: "b03-scq-c" }, "2. Cái khó (C · Complication):"),
            h("textarea", {
              id: "b03-scq-c",
              className: "b03-textarea",
              rows: 2,
              maxlength: MAX_TEXT_LEN,
              placeholder: "VD: Nhiều bài viết nói giống nhau, khó phân biệt nguồn độc lập với bài bán hàng.",
              value: state.scqC,
              onInput: (e) => {
                state.scqC = e.target.value;
                markDirtyIfCopied();
                saveState();
                refreshLiveIndicators();
              }
            })
          ),
          h(
            "div",
            { className: "b03-field-group" },
            h("label", { className: "b03-label", for: "b03-scq-q" }, "3. Câu hỏi (Q · Question):"),
            h("textarea", {
              id: "b03-scq-q",
              className: "b03-textarea",
              rows: 2,
              maxlength: MAX_TEXT_LEN,
              placeholder: "VD: Đâu là thông tin có cơ sở khoa học nhất, và bên nào dễ có lợi ích bán hàng?",
              value: state.scqQ,
              onInput: (e) => {
                state.scqQ = e.target.value;
                markDirtyIfCopied();
                saveState();
                refreshLiveIndicators();
              }
            })
          ),
          h(
            "div",
            { className: "b03-field-group" },
            h("label", { className: "b03-label", for: "b03-dudoan" }, "Dự đoán nhanh — Bên nào dễ có lợi ích bán hàng nhất?"),
            h("input", {
              type: "text",
              id: "b03-dudoan",
              className: "b03-input",
              maxlength: MAX_TEXT_LEN,
              placeholder: "VD: Đại lý thực phẩm chức năng và blog review nhận hoa hồng",
              value: state.duDoan,
              onInput: (e) => {
                state.duDoan = e.target.value;
                markDirtyIfCopied();
                saveState();
              }
            })
          ),
          h(
            "details",
            { className: "b03-compact-details" },
            h("summary", null, "📌 Xem câu dặn bỏ túi để dán vào Chỉnh sửa kế hoạch trên Gemini ▸"),
            h("div", { style: "white-space:pre-wrap;color:var(--ink-secondary);line-height:1.5;" }, DATA.planEditTemplate || "")
          ),
          h(
            "button",
            {
              type: "button",
              className: "btn-tactile",
              style: "width:100%;justify-content:center;",
              onClick: () => {
                if (!state.scqS.trim() || !state.scqC.trim() || !state.scqQ.trim()) {
                  showToast("Hãy điền đủ 3 ô S – C – Q trước khi sang Kiểm nguồn nhé.");
                  if (!state.scqS.trim()) document.getElementById("b03-scq-s")?.focus();
                  else if (!state.scqC.trim()) document.getElementById("b03-scq-c")?.focus();
                  else document.getElementById("b03-scq-q")?.focus();
                  return;
                }
                workshopPhase = 3;
                render();
                setTimeout(() => document.getElementById("b03-row-0-claim")?.focus(), 40);
              }
            },
            "Xong S–C–Q → Sang Bước 3: Kiểm nguồn"
          )
        )
      );
    } else if (curPhase === 3) {
      blocks.push(
        h(
          "div",
          { className: "b03-phase-bar" + (hasScq ? "" : " is-pending") },
          h("span", { className: "b03-phase-status" }, hasScq ? "✓ Bước 2: Đã ghi S – C – Q & Dự đoán" : "✏️ Bước 2: Chưa điền đủ S – C – Q"),
          h(
            "button",
            {
              type: "button",
              className: "b03-mini-btn",
              onClick: () => {
                workshopPhase = 2;
                render();
              }
            },
            "Sửa S–C–Q ▾"
          )
        )
      );
    }

    if (curPhase === 3) {
      activeCoachRefs = buildB03CoachRow(getB03CoachState(3));
      blocks.push(
        h(
          "div",
          { className: "b03-card" },
          h("span", { className: "b03-eyebrow" }, "Bước 3/3 · Mình kiểm cuối"),
          h("h2", { style: "font-size:19px;font-weight:800;margin:2px 0 0;" }, "Đọc ngang · Mở đoạn gốc · Chia 3 nhóm"),
          activeCoachRefs.row,
          h(
            "details",
            { className: "b03-compact-details", style: "margin-top:0;" },
            h("summary", null, "⚠️ Quy ước 3 nhóm (Giữ / Chưa xác minh / Bỏ) & 4 mẫu điền bảng ▸"),
            h(
              "p",
              { style: "margin:0 0 8px;color:var(--ink-secondary);line-height:1.48;" },
              "Chỉ xếp ",
              h("strong", null, "Giữ lại dùng (Giữ)"),
              " khi đã mở đoạn gốc (hoặc trang chính chủ với giá/điều khoản). Quy ước: ",
              h("strong", null, "Giữ = Giữ · Khoanh xem thêm = Chưa xác minh · Bỏ qua = Bỏ"),
              "."
            ),
            h(
              "ul",
              { style: "margin:0 0 0 18px;padding:0;line-height:1.5;color:var(--ink-secondary);" },
              h("li", null, h("strong", null, "Mẫu 1 — ĐẠT (Giá chính chủ Sapo 09/12/2026): "), "Ghi đúng https://www.sapo.vn/bang-gia.html, nguyên văn phí khởi tạo 1.000.000đ cho gói StartUp 170.000đ/tháng → Giữ."),
              h("li", null, h("strong", null, "Mẫu 2 — CHƯA ĐẠT: "), "(A) Thấy nút Mua ngay liền chọn Bỏ mà chưa tìm nguồn độc lập (phải Chưa xác minh). (B) Lấy nghiên cứu trẻ dưới 5 tuổi thiếu kẽm xếp Giữ cho trẻ dậy thì khỏe mạnh → sai đối tượng (phải Bỏ)."),
              h("li", null, h("strong", null, "Mẫu 3 — Cặp Bắt Lỗi #1 Trang 11: "), "Trước: chơi app 15 phút tăng điểm mọi môn. Sau: tra chủ trang nhận 30% phí chia sẻ; mở PubMed PMID 27697851 & 22612437 → rất ít bằng chứng tăng điểm xa → Bỏ."),
              h("li", null, h("strong", null, "Mẫu 4 — Cặp Minh Bạch Trang 11: "), "Xác nhận Winzenberg (2007, Obesity, PMID: 17636098) khớp +0.22 cm (không khác biệt có ý nghĩa về chiều cao) ở trẻ khỏe và ghi rõ phạm vi.")
            )
          ),
          h(
            "div",
            { className: "b03-ev-table-list" },
            ...(state.evidenceRows || []).map((row, idx) =>
              h(
                "div",
                { className: "b03-ev-row-card" },
                h(
                  "div",
                  { className: "b03-ev-row-head" },
                  h("strong", { style: "font-size:14.5px;" }, `Dẫn chứng #${idx + 1}`),
                  h(
                    "div",
                    { className: "b03-status-pills", role: "group", "aria-label": `Trạng thái dẫn chứng ${idx + 1}` },
                    ...["Giữ", "Chưa xác minh", "Bỏ"].map((stVal) => {
                      const activeCls =
                        row.status === stVal
                          ? stVal === "Giữ"
                            ? " is-giu"
                            : stVal === "Bỏ"
                              ? " is-bo"
                              : " is-chua"
                          : "";
                      const icon = stVal === "Giữ" ? "✓ " : stVal === "Bỏ" ? "✕ " : "? ";
                      return h(
                        "button",
                        {
                          type: "button",
                          className: "b03-status-pill" + activeCls,
                          "aria-pressed": String(row.status === stVal),
                          onClick: () => {
                            invalidateCopyState();
                            state.evidenceRows[idx].status = stVal;
                            saveState();
                            render();
                          }
                        },
                        icon + (STATUS_DISPLAY[stVal] || stVal)
                      );
                    })
                  )
                ),
                h(
                  "div",
                  { className: "b03-ev-grid" },
                  h(
                    "div",
                    null,
                    h("label", { className: "b03-label", for: `b03-row-${idx}-claim` }, "1. Ý / Con số cần đưa vào Đồ án:"),
                    h("textarea", {
                      id: `b03-row-${idx}-claim`,
                      className: "b03-textarea",
                      rows: 2,
                      maxlength: MAX_TEXT_LEN,
                      placeholder: "VD: Bổ sung canxi ở trẻ khỏe không tạo khác biệt chiều cao (+0,22 cm).",
                      value: row.claim,
                      onInput: (e) => {
                        state.evidenceRows[idx].claim = e.target.value;
                        markDirtyIfCopied();
                        saveState();
                        refreshLiveIndicators();
                      }
                    })
                  ),
                  h(
                    "div",
                    null,
                    h("label", { className: "b03-label", for: `b03-row-${idx}-owner` }, "2. Link nguồn & Đơn vị đứng sau (có bán hàng?):"),
                    h("textarea", {
                      id: `b03-row-${idx}-owner`,
                      className: "b03-textarea",
                      rows: 2,
                      maxlength: MAX_TEXT_LEN,
                      placeholder: "VD: Trang bán TPCN (đã tra tên miền thấy là đại lý phân phối).",
                      value: row.siteOwner,
                      onInput: (e) => {
                        state.evidenceRows[idx].siteOwner = e.target.value;
                        markDirtyIfCopied();
                        saveState();
                        refreshLiveIndicators();
                      }
                    })
                  ),
                  h(
                    "div",
                    null,
                    h("label", { className: "b03-label", for: `b03-row-${idx}-cross` }, "3. Nguồn kiểm chéo (độc lập hoặc chính chủ về giá):"),
                    h("textarea", {
                      id: `b03-row-${idx}-cross`,
                      className: "b03-textarea",
                      rows: 2,
                      maxlength: MAX_TEXT_LEN,
                      placeholder: "VD: PubMed PMID 17636098 (Winzenberg et al., 2007, Obesity).",
                      value: row.crossSource,
                      onInput: (e) => {
                        state.evidenceRows[idx].crossSource = e.target.value;
                        markDirtyIfCopied();
                        saveState();
                        refreshLiveIndicators();
                      }
                    })
                  ),
                  h(
                    "div",
                    null,
                    h("label", { className: "b03-label", for: `b03-row-${idx}-scope` }, "4. Nguyên văn đoạn gốc, ngày & phạm vi đối tượng:"),
                    h("textarea", {
                      id: `b03-row-${idx}-scope`,
                      className: "b03-textarea",
                      rows: 2,
                      maxlength: MAX_TEXT_LEN,
                      placeholder: "VD: 'no statistically significant effects... (+0.22 cm)' · 2007 · trẻ khỏe.",
                      value: row.quoteDateScope,
                      onInput: (e) => {
                        state.evidenceRows[idx].quoteDateScope = e.target.value;
                        markDirtyIfCopied();
                        saveState();
                        refreshLiveIndicators();
                      }
                    })
                  )
                ),
                h(
                  "label",
                  { className: "b03-official-check" },
                  h("input", {
                    type: "checkbox",
                    checked: Boolean(row.isOfficialPrimary),
                    onChange: (e) => {
                      invalidateCopyState();
                      state.evidenceRows[idx].isOfficialPrimary = Boolean(e.target.checked);
                      saveState();
                      render();
                    }
                  }),
                  "Thông số giá / điều khoản lấy từ trang chính chủ của chính hãng đó (miễn ô Nguồn kiểm chéo)"
                ),
                row.status === "Giữ" && !isEvidenceRowVerified(row)
                  ? h(
                      "div",
                      { className: "b03-row-warn" },
                      "⚠️ Thiếu căn cứ (Link & Chủ trang, Nguồn kiểm chéo hoặc Đoạn gốc) nên chưa xếp vào [Giữ] trên Thẻ Đồ án."
                    )
                  : null
              )
            )
          ),
          state.evidenceRows.length < 7
            ? h(
                "button",
                {
                  type: "button",
                  className: "btn-secondary",
                  style: "margin-bottom:14px;font-size:13px;",
                  onClick: () => {
                    if (state.evidenceRows.length < 7) {
                      invalidateCopyState();
                      state.evidenceRows.push(emptyRow());
                      saveState();
                      render();
                    }
                  }
                },
                `+ Thêm dòng kiểm chứng (${state.evidenceRows.length}/7)`
              )
            : null,
          h(
            "div",
            { className: "b03-evidence-box" },
            h(
              "div",
              { className: "b03-ev-head" },
              h("strong", { style: "font-size:15px;" }, "📌 Cặp Trang 11 Hậu Trường Đồ Án"),
              h(
                "div",
                { className: "b03-ev-mode-pills", role: "group", "aria-label": "Chọn chế độ Cặp Trang 11" },
                h(
                  "button",
                  {
                    type: "button",
                    className: "b03-ev-pill" + (state.page11Mode === "bat-loi" ? " active-fix" : ""),
                    "aria-pressed": String(state.page11Mode === "bat-loi"),
                    onClick: () => {
                      state.page11Mode = "bat-loi";
                      markDirtyIfCopied();
                      saveState();
                      render();
                    }
                  },
                  "✕ Cặp Bắt Lỗi #1"
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: "b03-ev-pill" + (state.page11Mode === "minh-bach" ? " active-solid" : ""),
                    "aria-pressed": String(state.page11Mode === "minh-bach"),
                    onClick: () => {
                      state.page11Mode = "minh-bach";
                      markDirtyIfCopied();
                      saveState();
                      render();
                    }
                  },
                  "✓ Cặp Kiểm Chứng Minh Bạch"
                )
              )
            ),
            h(
              "div",
              { className: "b03-field-group", style: "margin-bottom:10px;" },
              h("label", { className: "b03-label", for: "b03-p11-before" }, "Trước khi soi (lời mặt tiền / câu AI tóm tắt):"),
              h("textarea", {
                id: "b03-p11-before",
                className: "b03-textarea",
                rows: 2,
                maxlength: MAX_TEXT_LEN,
                placeholder: "VD: Bài xếp đầu ghi uống viên canxi giúp trẻ dậy thì cao thêm 3–5 cm.",
                value: state.page11Before,
                onInput: (e) => {
                  state.page11Before = e.target.value;
                  markDirtyIfCopied();
                  saveState();
                  refreshLiveIndicators();
                }
              })
            ),
            h(
              "div",
              { className: "b03-field-group", style: "margin-bottom:0;" },
              h("label", { className: "b03-label", for: "b03-p11-after" }, "Sau khi soi chủ trang & đoạn gốc:"),
              h("textarea", {
                id: "b03-p11-after",
                className: "b03-textarea",
                rows: 2,
                maxlength: MAX_TEXT_LEN,
                placeholder: "VD: Tra chủ trang là đại lý bán thuốc; mở PubMed PMID 17636098 (2007) trẻ khỏe dùng canxi không khác biệt chiều cao -> Bỏ.",
                value: state.page11After,
                onInput: (e) => {
                  state.page11After = e.target.value;
                  markDirtyIfCopied();
                  saveState();
                  refreshLiveIndicators();
                }
              })
            )
          ),
          h(
            "div",
            { className: "b03-tutor-cta-box" },
            h(
              "button",
              {
                type: "button",
                id: "b03-copy-prompt-btn",
                className: "btn-tactile",
                style: "width:100%;justify-content:center;font-size:15px;",
                onClick: async () => {
                  const txt = buildTutorPrompt();
                  const ok = await copyTextWithFallback(txt, () => {
                    state.showManualPromptBox = true;
                  });
                  state.copiedTutorPrompt = Boolean(ok);
                  if (!ok) state.showManualPromptBox = true;
                  saveState();
                  render();
                  showToast(ok ? "Đã chép câu lệnh nhờ Gia sư AI rà bảng dẫn chứng!" : "Hãy sao chép thủ công câu lệnh trong hộp bên dưới.");
                }
              },
              state.copiedTutorPrompt ? "✓ Đã chép câu lệnh nhờ Gia sư AI rà hộ (Bấm lại nếu vừa sửa)" : "📋 Sao chép câu lệnh nhờ Gia sư AI rà hộ"
            ),
            h(
              "p",
              { style: "font-size:13.2px;font-weight:700;margin:8px 0 0;color:var(--ink-secondary);line-height:1.45;" },
              "Dán vào khung chat ngay bên dưới báo cáo Deep Research (hoặc khung chat Gemini mới nếu dùng Tab 3)."
            ),
            manualPromptWrap
          )
        )
      );
    }

    return h("div", { className: "b03-container" }, ...blocks);
  }

  /* -------------------- TRANG 6 / 6: ĐÚC KẾT 4F, THẺ ĐỒ ÁN #3, DOCS BÀI 04 & CLIP PHỤ B2B -------------------- */
  function renderB2BWidget() {
    const clip = DATA.b2bClipAdult || {};
    const scenes = clip.scenes || [];
    const bIdx = Math.max(0, Math.min(scenes.length - 1, state.b2bSceneIndex || 0));
    const cur = scenes[bIdx] || scenes[0];

    return h(
      "details",
      { id: "b03-extra-clip-details", className: "b03-science-details", style: "background:var(--surface);" },
      h("summary", null, "🎬 Clip mở rộng (0:36): Chia sẻ & xuất sang Google Docs (Bài 04) + Nghe Tổng quan bằng âm thanh ▾"),
      h(
        "div",
        { style: "margin-top:10px;display:flex;flex-direction:column;gap:12px;" },
        clip.mp4Ready && clip.src
          ? h(
              "div",
              { className: "b03-video-stage", style: "margin-bottom:0;" },
              h(
                "div",
                { className: "b03-video-frame" },
                h(
                  "video",
                  { id: clip.id, className: "b03-video-player", controls: true, playsinline: true, preload: "metadata", poster: clip.poster },
                  h("source", { src: clip.src, type: "video/mp4" }),
                  h("track", { kind: "subtitles", default: true, src: clip.vtt, srclang: "vi", label: "Tiếng Việt" })
                )
              )
            )
          : h(
              "div",
              { className: "b03-video-stage", style: "margin-bottom:0;" },
              h("div", { className: "b03-preview-ribbon" }, "🎞️ " + clip.previewNotice),
              h(
                "div",
                { className: "b03-sb-canvas", style: "min-height:220px;" },
                h(
                  "div",
                  { className: "b03-sb-meta-row" },
                  h("span", { style: "color:#fde68a;font-weight:700;" }, clip.badge + " · " + cur.label),
                  h("span", { className: "b03-sb-headline-pill" }, cur.headline)
                ),
                h(
                  "div",
                  { className: "b03-sb-visual-wrap" },
                  h("img", { className: "b03-sb-photo", src: cur.imgSrc, alt: cur.headline })
                ),
                h(
                  "div",
                  { className: "b03-sb-caption-bar" },
                  h("p", { className: "b03-sb-spoken" }, cur.spoken),
                  cur.sticker ? h("img", { className: "b03-sb-sticker", src: cur.sticker, alt: "Nhân vật hướng dẫn" }) : null
                )
              ),
              h(
                "div",
                { className: "b03-scene-rail", role: "group", "aria-label": "Các mốc trong Clip mở rộng" },
                ...scenes.map((sc, idx) =>
                  h(
                    "button",
                    {
                      type: "button",
                      className: "b03-scene-chip" + (idx === bIdx ? " active" : ""),
                      onClick: () => {
                        state.b2bSceneIndex = idx;
                        saveState();
                        render();
                        document.getElementById("b03-extra-clip-details")?.setAttribute("open", "");
                      }
                    },
                    sc.label
                  )
                )
              )
            )
      )
    );
  }

  function renderStep7() {
    const cardText = buildCapstoneCardText();
    const fields = [
      { key: "f4Facts", title: "1. Facts · Sự việc bạn vừa kiểm chứng", ph: "Hôm nay bạn đã tra chủ trang nào và mở được đoạn gốc nào?" },
      { key: "f4Feelings", title: "2. Feelings · Cảm nhận khi rời trang đầu đi Đọc ngang", ph: "Cảm giác khác gì giữa lúc đọc bài top / AI tóm tắt ngắn với lúc lật hồ sơ phía sau?" },
      { key: "f4Findings", title: "3. Findings · Nguyên tắc rút ra", ph: "Từ nay trước khi tin hay trích dẫn một con số trên mạng, bạn sẽ giữ nguyên tắc gì?" },
      { key: "f4Future", title: "4. Future · Áp dụng trong 7 ngày tới", ph: "Chủ đề thật nào tuần này bạn sẽ áp dụng Đọc ngang & Mở đoạn gốc?" }
    ];

    const manualBox = state.showManualCapstoneBox
      ? h(
          "div",
          { id: "b03-manual-capstone-wrap", style: "margin-top:10px;" },
          h("p", { className: "b03-hint", style: "color:var(--ink);font-weight:700;" }, "Nhấn giữ chọn Sao chép toàn bộ Thẻ Đồ Án dưới đây:"),
          h("textarea", {
            className: "b03-textarea",
            rows: 6,
            readonly: true,
            value: cardText,
            onClick: (e) => selectAllInTextarea(e.target)
          })
        )
      : null;

    return h(
      "div",
      { className: "b03-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b03-card" },
        h(
          "div",
          { style: "display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px;" },
          h(
            "div",
            null,
            h("span", { className: "b03-eyebrow" }, "Đúc kết 4F & Thẻ Hồ Sơ Dẫn Chứng"),
            h("h1", { style: "font-size:21px;font-weight:800;margin:2px 0 0;" }, "Ghi đúc kết 4F & Mang Thẻ sạch bẫy SEO sang Bài 04")
          ),
          h("img", { className: "b03-sticker-inline", src: stickerPath("Sticker-05-Chong-Cam-Suy-Ngam.png"), alt: "Suy ngẫm 4F" })
        ),
        ...fields.map((f) =>
          h(
            "div",
            { className: "b03-field-group" },
            h("label", { className: "b03-label" }, f.title),
            h("textarea", {
              className: "b03-textarea",
              rows: 2,
              maxlength: MAX_TEXT_LEN,
              placeholder: f.ph,
              value: state[f.key] || "",
              onInput: (e) => {
                invalidateCopyState();
                state[f.key] = e.target.value;
                saveState();
              }
            })
          )
        )
      ),
      h(
        "div",
        { className: "b03-capstone-card" },
        h(
          "div",
          { style: "display:flex;align-items:center;justify-content:space-between;gap:14px;" },
          h(
            "div",
            null,
            h("span", { className: "b03-eyebrow" }, "Mảnh ghép Đồ án cuối khóa #3"),
            h("h2", { style: "font-size:20px;font-weight:800;margin:2px 0 4px;" }, "Thẻ “Hồ Sơ Dẫn Chứng & Số Liệu Thực Tế Sạch Bẫy SEO”")
          ),
          h("img", { className: "b03-sticker-avatar", src: stickerPath("Transparent-08-Hai-Tay-Gio-Like.png"), alt: "Hoàn thành Bài 03" })
        ),
        h(
          "div",
          { className: "b03-warn-banner", style: "margin-top:10px;margin-bottom:8px;" },
          "📄 ",
          h("strong", null, "Nhắc bàn giao an toàn sang Bài 04 (Google Docs): "),
          "Khi bấm ",
          h("strong", null, "Chia sẻ và xuất → Xuất sang Tài liệu"),
          ", hãy đặt Thẻ [Giữ] bên dưới ở dòng 1 trên cùng, ngay dưới gõ tiêu đề ",
          h("strong", null, "BÁO CÁO THÔ — CHƯA LỌC"),
          " để không trích nhầm ý chưa kiểm."
        ),
        h("div", { className: "b03-pre-block" }, cardText),
        h(
          "div",
          { style: "display:flex;flex-wrap:wrap;gap:10px;" },
          h(
            "button",
            {
              type: "button",
              id: "b03-copy-capstone-btn",
              className: "btn-tactile",
              onClick: async () => {
                const ok = await copyTextWithFallback(cardText, () => {
                  state.showManualCapstoneBox = true;
                });
                state.copiedCapstoneCard = Boolean(ok);
                if (!ok) state.showManualCapstoneBox = true;
                saveState();
                render();
                showToast(ok ? "Đã sao chép Thẻ Hồ Sơ Dẫn Chứng Đã Kiểm!" : "Hãy sao chép văn bản trong hộp vừa mở.");
              }
            },
            state.copiedCapstoneCard
              ? "✓ Đã chép Thẻ Hồ Sơ Dẫn Chứng (Bấm lại nếu vừa sửa)"
              : "📋 Sao chép Thẻ Hồ Sơ Dẫn Chứng (Mang sang Bài 04)"
          ),
          h(
            "button",
            { type: "button", className: "btn-secondary", onClick: () => exportJsonBackup() },
            "⬇ Tải tệp lưu bài làm (.json)"
          )
        ),
        manualBox,
        renderB2BWidget()
      )
    );
  }

  function exportJsonBackup() {
    const payload = { schema: BACKUP_SCHEMA, exportedAt: new Date().toISOString(), state: state };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bai-03-deep-research-bai-lam.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Đã tải tệp sao lưu bài làm Bài 03 (.json)");
  }

  function importJsonBackup(file) {
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      showToast("Tệp vượt quá 1MB — không phải tệp sao lưu hợp lệ.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const validatedNext = validateStrictBackupPayload(parsed);
        const targetTrack = (validatedNext.track === "student" || validatedNext.track === "adult") ? validatedNext.track : lastTrackStorage;
        const targetExisting = loadStateFor(targetTrack);
        if (hasAnyUserWork(state) || hasAnyUserWork(targetExisting)) {
          if (!confirm("Bài đang làm hiện tại (hoặc nhánh đích trong bản sao lưu) sẽ bị thay thế. Bạn có chắc muốn tiếp tục?")) return;
        }
        if (validatedNext.track === "student" || validatedNext.track === "adult") lastTrackStorage = validatedNext.track;
        state = validatedNext;
        state.stepIndex = Math.min(state.stepIndex, getMaxUnlockedStepIndex(state));
        saveState();
        location.hash = state.track ? "#/" + STEPS[state.stepIndex].id : "#/chon-hanh-trinh";
        render();
        showToast("Đã khôi phục bài làm từ tệp sao lưu!");
      } catch (err) {
        showToast("Tệp .json không đúng chuẩn sao lưu Bài 03 — giữ nguyên bài hiện tại.");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function fitTextareaHeight(el) {
    if (!el || el.tagName !== "TEXTAREA") return;
    el.style.overflowY = "hidden";
    el.style.height = "auto";
    el.style.height = Math.max(76, el.scrollHeight + 4) + "px";
  }

  function fitAllTextareas(root) {
    (root || document).querySelectorAll("textarea.b03-textarea").forEach(fitTextareaHeight);
  }

  function syncRouteFromHash() {
    const hash = (location.hash || "").replace(/^#\/?/, "");
    if (!hash || hash === "chon-hanh-trinh") {
      state.track = "";
      return;
    }
    const targetHash = hash === "cong-tac" ? "tram-doan" : hash;
    const idx = STEPS.findIndex((s) => s.id === targetHash);
    if (idx >= 0) {
      if (!state.track) state.track = lastTrackStorage || "adult";
      const maxUnlocked = getMaxUnlockedStepIndex(state);
      const clampedIdx = Math.min(idx, maxUnlocked);
      state.stepIndex = clampedIdx;
      if (clampedIdx !== idx) {
        const expectedHash = "#/" + STEPS[clampedIdx].id;
        if (location.hash !== expectedHash && history.replaceState) {
          history.replaceState(null, "", expectedHash);
        }
      }
    }
  }

  const STEP_RENDERERS = {
    "clip-1": renderStep1,
    "tram-doan": renderStep3,
    "clip-2": renderStep4,
    "ban-le": renderStep5,
    "xuong-viec-that": renderStep6,
    "duc-ket-4f": renderStep7
  };

  function render() {
    const main = document.getElementById("stage-main");
    if (!main) return;
    updateChrome();
    if (!state.track) {
      main.replaceChildren(renderWelcome());
      return;
    }
    const stepId = STEPS[state.stepIndex]?.id || "clip-1";
    const fn = STEP_RENDERERS[stepId] || renderStep1;
    main.replaceChildren(fn());
    fitAllTextareas(main);
    requestAnimationFrame(() => fitAllTextareas(main));
  }

  document.addEventListener("input", (ev) => {
    if (ev.target && ev.target.matches && ev.target.matches("textarea.b03-textarea")) fitTextareaHeight(ev.target);
    if (STEPS[state.stepIndex]?.id === "xuong-viec-that") updateChrome();
  });

  document.addEventListener("toggle", (ev) => {
    if (ev.target && ev.target.tagName === "DETAILS") fitAllTextareas(ev.target);
  }, true);

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && document.body.classList.contains("b03-theater-active")) {
      ev.preventDefault();
      exitTheaterIfActive(true);
    } else if (ev.key === "Escape" && (mobileDrawerOpen || mediumSidebarExpanded)) {
      closeSidebarOverlays();
      document.getElementById("header-stage-indicator")?.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (!state || !state.track) return;
    if (!isMobileViewport()) mobileDrawerOpen = false;
    if (!isMediumViewport()) mediumSidebarExpanded = false;
    syncSidebarBodyClasses();
    renderSidebar(false);
  });

  window.addEventListener("hashchange", () => {
    if (suppressHashChange) {
      suppressHashChange = false;
      return;
    }
    stopStoryboardPlayback(true);
    syncRouteFromHash();
    render();
  });

  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("home-chip-btn")?.addEventListener("click", goWelcome);
    document.getElementById("header-stage-indicator")?.addEventListener("click", toggleSidebarControl);
    document.getElementById("sidebar-backdrop")?.addEventListener("click", closeSidebarOverlays);
    document.getElementById("export-btn")?.addEventListener("click", exportJsonBackup);
    const impBtn = document.getElementById("import-btn");
    const impInput = document.getElementById("import-file-input");
    if (impBtn && impInput) {
      impBtn.addEventListener("click", () => impInput.click());
      impInput.addEventListener("change", (e) => {
        importJsonBackup(e.target.files && e.target.files[0]);
        impInput.value = "";
      });
    }
    document.getElementById("reset-btn")?.addEventListener("click", () => {
      if (confirm("Xóa toàn bộ nội dung đang lưu trên trình duyệt này để làm lại từ đầu?")) {
        const keyToClear = storageKeyFor(state.track === "student" ? "student" : lastTrackStorage);
        try {
          localStorage.removeItem(keyToClear);
        } catch (e) {}
        state = defaultState();
        location.hash = "#/chon-hanh-trinh";
        render();
        showToast("Đã xóa dữ liệu bài làm hiện tại.");
      }
    });
    syncRouteFromHash();
    render();
  });
})();
