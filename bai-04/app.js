/* ==========================================================================
   App Logic — BÀI 04: Cách biến AI thành trợ lý — Nối Gemini với Drive, Docs, Gmail và Lịch
   depends_on: B04WS-B0-v1.4, B04WS-B1-v1.5, B04WS-B2-v1.3, B04WS-B2B-v1.3, ADR-0016
   Luật W-01 · W-02 · M-17..M-28 · 6 Trang Độc Lập
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.LESSON_DATA || {};
  const STEPS = DATA.steps || [];

  const BACKUP_SCHEMA = "hung-bai04ws-backup-v1";
  const LEGACY_SCHEMAS = new Set(["hung-bai04ws-backup-v0"]);
  const LEGACY_OLD_DEFAULT_QS = new Set([]);

  const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
  const MAX_TEXT_LEN = 20000;

  const VALID_TABS = new Set(["tu-tim-workspace", "nap-tep-rieng", "ho-so-mau"]);
  const VALID_CHECK_MODES = new Set(["phat-hien-lech", "khop-sach"]);

  const TAB_LABELS = {
    "tu-tim-workspace": "Tab 1 · Tự tìm trong Drive / Gmail",
    "nap-tep-rieng": "Tab 2 · Nạp tệp riêng từ máy",
    "ho-so-mau": "Tab 3 · Bộ 3 Hồ sơ mẫu tải sẵn"
  };

  function storageKeyFor(track) {
    return track === "student"
      ? (DATA.storageKeyStudent || "hung_bai04ws_student_v1")
      : (DATA.storageKeyAdult || "hung_bai04ws_adult_v1");
  }

  function stickerPath(file) {
    return "media/stickers/" + file;
  }

  function emptyScriptPage() {
    return { title: "", narration: "", sceneDesc: "", citation: "" };
  }

  function defaultState() {
    return {
      track: "",
      stepIndex: 0,
      clip1SceneIndex: 0,
      b2bSceneIndex: 0,
      toggleModeB: true,
      quiz0SubIndex: 0,
      quizAnswers: {},
      workshopTab: "tu-tim-workspace",
      chuDe: "",
      scqS: "",
      scqC: "",
      scqQ: "",
      tepChiDinh: "",
      suonDuKien: "",
      scriptPages: [emptyScriptPage()],
      checkMode: "phat-hien-lech",
      checkBefore: "",
      checkConfirmed: "",
      checkFinal: "",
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
    "tepChiDinh",
    "suonDuKien",
    "checkMode",
    "checkBefore",
    "checkConfirmed",
    "checkFinal",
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

  function sanitizeScriptPages(rawPages) {
    if (!Array.isArray(rawPages) || !rawPages.length) return [emptyScriptPage()];
    const out = [];
    for (let i = 0; i < Math.min(10, rawPages.length); i++) {
      const p = rawPages[i] || {};
      out.push({
        title: String(p.title || "").slice(0, MAX_TEXT_LEN),
        narration: String(p.narration || "").slice(0, MAX_TEXT_LEN),
        sceneDesc: String(p.sceneDesc || "").slice(0, MAX_TEXT_LEN),
        citation: String(p.citation || "").slice(0, MAX_TEXT_LEN)
      });
    }
    return out.length ? out : [emptyScriptPage()];
  }

  function sanitizeLocalStorageState(raw) {
    const clean = defaultState();
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return clean;
    if (raw.track === "" || raw.track === "adult") clean.track = raw.track;

    const maxStep = Math.max(0, STEPS.length - 1);
    const maxC1 = Math.max(0, (DATA.clip1Adult?.scenes || []).length - 1);
    const maxB2b = Math.max(0, (DATA.b2bClipAdult?.scenes || []).length - 1);
    const maxQ0 = Math.max(0, (DATA.activities?.[0]?.questionsAdult || []).length - 1);

    if (Number.isInteger(raw.stepIndex) && raw.stepIndex >= 0 && raw.stepIndex <= maxStep) clean.stepIndex = raw.stepIndex;
    if (Number.isInteger(raw.clip1SceneIndex) && raw.clip1SceneIndex >= 0 && raw.clip1SceneIndex <= maxC1) clean.clip1SceneIndex = raw.clip1SceneIndex;
    if (Number.isInteger(raw.b2bSceneIndex) && raw.b2bSceneIndex >= 0 && raw.b2bSceneIndex <= maxB2b) clean.b2bSceneIndex = raw.b2bSceneIndex;
    if (Number.isInteger(raw.quiz0SubIndex) && raw.quiz0SubIndex >= 0 && raw.quiz0SubIndex <= maxQ0) clean.quiz0SubIndex = raw.quiz0SubIndex;

    for (const k of BOOL_KEYS) {
      if (typeof raw[k] === "boolean") clean[k] = raw[k];
    }
    for (const k of STRING_KEYS) {
      if (typeof raw[k] === "string") clean[k] = raw[k].slice(0, MAX_TEXT_LEN);
    }
    if (!VALID_TABS.has(clean.workshopTab)) clean.workshopTab = "tu-tim-workspace";
    if (!VALID_CHECK_MODES.has(clean.checkMode)) clean.checkMode = "phat-hien-lech";
    clean.scriptPages = sanitizeScriptPages(raw.scriptPages);

    if (raw.quizAnswers && typeof raw.quizAnswers === "object" && !Array.isArray(raw.quizAnswers)) {
      const qa = {};
      for (const [qid, ans] of Object.entries(raw.quizAnswers)) {
        if (/^q[1-4]$/.test(qid) && Number.isInteger(ans) && ans >= 0 && ans <= 3) {
          qa[qid] = ans;
        }
      }
      clean.quizAnswers = qa;
    }
    return clean;
  }

  function hasAnyUserWork(st) {
    if (!st) return false;
    for (const k of ["chuDe", "scqS", "scqC", "scqQ", "tepChiDinh", "suonDuKien", "checkBefore", "checkConfirmed", "checkFinal", "f4Facts", "f4Feelings", "f4Findings", "f4Future"]) {
      if (typeof st[k] === "string" && st[k].trim().length > 0) return true;
    }
    if (Array.isArray(st.scriptPages) && st.scriptPages.some((p) => p && (p.title || p.narration || p.sceneDesc || p.citation))) {
      return true;
    }
    return Boolean(st.quizAnswers && Object.keys(st.quizAnswers).length > 0);
  }

  function validateStrictBackupPayload(envelope) {
    if (!envelope || typeof envelope !== "object" || Array.isArray(envelope)) {
      throw new Error("Cấu trúc tệp không phải đối tượng JSON.");
    }
    if (envelope.schema !== BACKUP_SCHEMA && !LEGACY_SCHEMAS.has(envelope.schema)) {
      throw new Error("Tệp không đúng định dạng sao lưu của Bài 04 Trợ lý Workspace.");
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

  const memoryTrackStates = {};
  function cloneState(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadStateFor(track) {
    if (memoryTrackStates[track]) {
      return sanitizeLocalStorageState(cloneState(memoryTrackStates[track]));
    }
    try {
      const raw = localStorage.getItem(storageKeyFor(track));
      if (raw) {
        const parsed = sanitizeLocalStorageState(JSON.parse(raw));
        memoryTrackStates[track] = cloneState(parsed);
        return parsed;
      }
    } catch (e) {
      storageHealthy = false;
    }
    return defaultState();
  }

  let storageHealthy = probeStorageHealth();
  let warnedStorageFailure = false;
  let state = loadStateFor("adult");
  let quizGuardMsg = "";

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
    memoryTrackStates.adult = cloneState(state);
    try {
      localStorage.setItem(storageKeyFor("adult"), JSON.stringify(state));
      storageHealthy = true;
      updateDockStorageStatus();
      return true;
    } catch (e) {
      storageHealthy = false;
      updateDockStorageStatus();
      const banner = document.getElementById("b04-storage-error-banner");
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
    }, 3600);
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

  /* -------------------- STORYBOARD AUTOPLAY & THEATER MODE (M-17, M-28) -------------------- */
  let sbPlayClip = null;
  let sbSpeed = 1;
  let sbProgressPct = 0;
  let sbSubFrame = 0;
  let sbTimer = null;
  let activeTheaterClipNum = 1;
  let b2bDetailsOpen = false;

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
    sbSubFrame = 0;
    sbTimer = setInterval(() => {
      if (sbPlayClip !== clipNum) {
        stopStoryboardPlayback(true);
        return;
      }
      const list = scenes || [];
      const idx = Math.max(0, Math.min(list.length - 1, state[sceneIndexKey] || 0));
      const cur = list[idx] || {};
      const durMs = Math.max(6000, Math.min(26000, (cur.durationSec || 18) * 700)) / sbSpeed;
      sbProgressPct += (200 / durMs) * 100;
      if (sbProgressPct >= 50 && cur.secondaryImgSrc && sbSubFrame === 0) {
        sbSubFrame = 1;
        render();
        return;
      }
      if (sbProgressPct >= 100) {
        if (idx < list.length - 1) {
          state[sceneIndexKey] = idx + 1;
          sbProgressPct = 0;
          sbSubFrame = 0;
          saveState();
          render();
        } else {
          stopStoryboardPlayback(true);
          sbSubFrame = 0;
          render();
          showToast(
            clipNum === 1
              ? "Đã xem hết mạch thử Video chính! Bấm Tiếp tục → để sang phần kế."
              : "Đã xem hết mạch thử Clip mở rộng! Bạn có thể bấm Hoàn thành Bài 04 hoặc chép Thẻ Kịch Bản ở trên."
          );
        }
        return;
      }
      const fill = document.getElementById(`b04-sb-fill-${clipNum}`);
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
    const wasActive = document.body.classList.contains("b04-theater-active");
    document.body.classList.remove("b04-theater-active");
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    if (wasActive && restoreFocus) {
      const btnId = activeTheaterClipNum === 1 ? "b04-fullscreen-btn" : `b04-fullscreen-btn-${activeTheaterClipNum}`;
      document.getElementById(btnId)?.focus();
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

  function selectTrack(trackId) {
    if (trackId !== "adult") return;
    const loaded = loadStateFor("adult");
    loaded.track = "adult";
    state = loaded;
    saveState();
    goStep(0);
  }

  function allQuizPassed(st) {
    const qs = DATA.activities?.[0]?.questionsAdult || [];
    if (!qs.length) return true;
    return qs.every((item) => st.quizAnswers && st.quizAnswers[item.id] === item.answer);
  }

  function maxAllowedStep(st) {
    if (!allQuizPassed(st)) return 2;
    if (!isWorkshopComplete(st)) return 3;
    return Math.max(0, STEPS.length - 1);
  }

  let suppressHashChange = false;
  function goStep(idx) {
    stopStoryboardPlayback(true);
    exitTheaterIfActive();
    clearQuizGuardAndToast();
    const t = document.getElementById("toast");
    if (t) t.hidden = true;
    const bounded = Math.max(0, Math.min(STEPS.length - 1, idx));
    const allowed = maxAllowedStep(state);
    if (bounded > allowed) {
      showToast(`🔒 Hãy hoàn thành xong “${STEPS[allowed]?.shortTitle || "bước hiện tại"}” trước khi mở Trang ${bounded + 1} nhé!`);
      return;
    }
    state.track = "adult";
    state.stepIndex = bounded;
    sbSubFrame = 0;
    saveState();
    const nextHash = "#/" + STEPS[bounded].id;
    if (location.hash !== nextHash) {
      suppressHashChange = true;
      location.hash = nextHash;
    }
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* -------------------- POCKET PROMPT, TUTOR PROMPT & CAPSTONE CARD (B1 v1.5) -------------------- */
  function buildPocketPromptText() {
    const tab = VALID_TABS.has(state.workshopTab) ? state.workshopTab : "tu-tim-workspace";
    const filesTxt = state.tepChiDinh.trim() || "[tên nguồn ở ô 4]";
    const suonTxt = state.suonDuKien.trim() || "[sườn 6–10 trang ở ô 5]";
    let opener = "";
    if (tab === "tu-tim-workspace") {
      opener = `Hãy dùng @Google Drive (và @Gmail nếu có thư liên quan) tìm đúng các tệp ${filesTxt}.`;
    } else if (tab === "nap-tep-rieng") {
      opener = `Hãy chỉ đọc đúng các tệp tôi vừa tải lên đính kèm dưới đây (${filesTxt}).`;
    } else {
      opener = `Hãy chỉ đọc các tài liệu nằm bên trong tệp Hồ sơ mẫu tôi đính kèm dưới đây (${filesTxt}).`;
    }
    return (
      opener +
      "\n\nTrước hết, đối chiếu giúp tôi những điểm nào đang lệch nhau, thiếu căn cứ hoặc chưa khớp mục tiêu; giữ nguyên dấu [?] ở mọi điểm chưa rõ chứ không tự suy đoán chọn thay. " +
      `Sau đó, dựa theo sườn (${suonTxt}) tôi ghi dưới đây, viết nháp giúp tôi kịch bản theo 4 mục cho mỗi trang: Tiêu đề trang · Lời dẫn · Mô tả cảnh minh họa · Căn cứ trích dẫn — để tôi kiểm rồi bấm Xuất sang Tài liệu.`
    );
  }

  function isScriptPageComplete(p) {
    return Boolean(p && p.title.trim() && p.narration.trim() && p.sceneDesc.trim() && p.citation.trim());
  }

  function formatScriptPagesText(pages) {
    const filled = (pages || []).filter((p) => p && (p.title.trim() || p.narration.trim() || p.sceneDesc.trim() || p.citation.trim()));
    if (!filled.length) return "(Chưa điền trang kịch bản nào)";
    return filled
      .map(
        (p, i) =>
          `Trang ${i + 1}:\n` +
          `  1. Tiêu đề trang: ${p.title.trim() || "(Trống)"}\n` +
          `  2. Lời dẫn: ${p.narration.trim() || "(Trống)"}\n` +
          `  3. Mô tả cảnh minh họa: ${p.sceneDesc.trim() || "(Trống)"}\n` +
          `  4. Căn cứ trích dẫn: ${p.citation.trim() || "(Trống)"}`
      )
      .join("\n");
  }

  function buildFinalCheckText() {
    const modeTitle =
      state.checkMode === "khop-sach"
        ? "Các tài liệu nguồn đã khớp sạch, đã xác nhận dữ kiện cùng người thật"
        : "Phát hiện điểm lệch dữ kiện & đã xác nhận sửa";
    return (
      `Trạng thái: ${modeTitle}\n` +
      `- Dữ kiện gốc trước khi kiểm: ${state.checkBefore.trim() || "(Chưa điền)"}\n` +
      `- Vai trò người thật đã xác nhận & dữ kiện vừa chốt: ${state.checkConfirmed.trim() || "(Chưa điền)"}\n` +
      `- Nội dung đã tự sửa chốt cuối cùng trên Google Docs: ${state.checkFinal.trim() || "(Chưa điền)"}`
    );
  }

  function buildTutorPrompt() {
    const duongNguon = TAB_LABELS[state.workshopTab] || TAB_LABELS["tu-tim-workspace"];
    const chuDe = state.chuDe.trim() || "(Chưa điền chủ đề Đồ án / Dự án)";
    const hoanCanh = state.scqS.trim() || "(Chưa điền Hoàn cảnh S)";
    const caiKho = state.scqC.trim() || "(Chưa điền Cái khó C)";
    const cauHoi = state.scqQ.trim() || "(Chưa điền Câu hỏi Q)";
    const tepChiDinh = state.tepChiDinh.trim() || "(Chưa ghi tên nguồn đã chỉ định)";
    const suonDuKien = state.suonDuKien.trim() || "(Chưa ghi sườn 6–10 trang dự kiến)";
    const bangKichBan = formatScriptPagesText(state.scriptPages);
    const phanKiemCuoi = buildFinalCheckText();

    return (
      "Bạn là Gia sư rà soát quy trình 4 khâu giao quyền khi nối trợ lý AI vào Google Workspace. Hãy kiểm tra giúp tôi bản nháp kịch bản và phần kiểm cuối dưới đây:\n" +
      `- Đường chọn nguồn thực hành: ${duongNguon}\n` +
      `- Chủ đề Đồ án / Dự án: ${chuDe}\n` +
      `- Hoàn cảnh · Cái khó · Câu hỏi (S – C – Q): ${hoanCanh} | ${caiKho} | ${cauHoi}\n` +
      `- Các tệp nguồn tôi đã chỉ định đối chiếu: ${tepChiDinh}\n` +
      `- Sườn dự kiến tôi tự phác trước: ${suonDuKien}\n` +
      "- Khung kịch bản tôi đang soạn (mỗi trang 4 mục cho Bài 05):\n" +
      bangKichBan +
      "\n- Phần tự kiểm tệp gốc, xác nhận dữ kiện & bản sửa chốt cuối:\n" +
      phanKiemCuoi +
      "\n\nHãy rà giúp tôi đúng 4 điểm sau:\n" +
      "1. Ranh giới 4 khâu giao quyền: Có khâu nào tôi đang giao nhầm quyền Quyết định hoặc Thực thi nút cuối cho AI (ví dụ để AI tự chốt ngày lệch, tự gửi thư hoặc tự lưu lịch mà chưa tự mở tệp gốc kiểm) không?\n" +
      "2. Đủ khuôn bàn giao sang Bài 05 vẽ tranh: Trong các trang kịch bản trên, có trang nào còn thiếu Mô tả cảnh minh họa cụ thể (nhân vật đang làm gì, bối cảnh ra sao) hoặc thiếu Căn cứ trích dẫn (từ Bài 2–3 nếu làm Đồ án, hoặc từ tên tài liệu gốc trong các tệp riêng / Hồ sơ mẫu đã chỉ định) không?\n" +
      "3. Xác nhận dữ kiện & dấu vết sửa chốt: Phần kiểm cuối đã ghi đủ dữ kiện trước khi kiểm, vai trò người thật xác nhận dữ kiện cụ thể nào và nội dung đã tự sửa chốt cuối cùng trên Google Docs chưa?\n" +
      "4. QUY TẮC TRUNG THỰC: Chỉ nhận xét dựa trên đúng nội dung tôi dán ở trên — tuyệt đối không tự mở tệp ngoài trên Drive và không tự đoán nội dung bình luận (Comments) trong Google Docs; nếu thiếu nguyên văn đoạn trích gốc hay thông tin xác nhận, hãy yêu cầu tôi dán trực tiếp vào đây để đối chiếu."
    );
  }

  function invalidateCopyState() {
    state.copiedTutorPrompt = false;
    state.showManualPromptBox = false;
    state.copiedCapstoneCard = false;
    state.showManualCapstoneBox = false;
    const tutorBtn = document.getElementById("b04-copy-prompt-btn");
    if (tutorBtn) tutorBtn.textContent = "📋 Sao chép câu lệnh nhờ Gia sư AI rà hộ";
    document.getElementById("b04-manual-prompt-wrap")?.remove();
    const capBtn = document.getElementById("b04-copy-capstone-btn");
    if (capBtn) capBtn.textContent = "📋 Sao chép Thẻ Kịch Bản 6–10 Trang (Mang sang Bài 05)";
    document.getElementById("b04-manual-capstone-wrap")?.remove();
  }

  function isWorkshopComplete(st) {
    if (!st.chuDe.trim() || !st.scqS.trim() || !st.scqC.trim() || !st.scqQ.trim()) return false;
    if (!st.tepChiDinh.trim() || !st.suonDuKien.trim()) return false;
    const completePages = (st.scriptPages || []).filter((p) => isScriptPageComplete(p));
    if (completePages.length < 1) return false;
    return Boolean(st.checkBefore.trim() && st.checkConfirmed.trim() && st.checkFinal.trim());
  }

  let workshopPhase = 0;
  let workshopSourcePicked = false;
  let workshopLastCoachKey = "";

  function isStep2FieldsComplete(st) {
    return Boolean(
      st.chuDe.trim() &&
      st.scqS.trim() &&
      st.scqC.trim() &&
      st.scqQ.trim() &&
      st.tepChiDinh.trim() &&
      st.suonDuKien.trim()
    );
  }

  function resolveWorkshopPhase() {
    if (workshopPhase === 1 || workshopPhase === 2 || workshopPhase === 3) return workshopPhase;
    const hasScriptWork = (st) =>
      (st.scriptPages || []).some((p) => p.title.trim() || p.narration.trim() || p.sceneDesc.trim() || p.citation.trim());
    if (isStep2FieldsComplete(state) || hasScriptWork(state) || state.checkBefore.trim() || state.checkConfirmed.trim() || state.checkFinal.trim()) {
      workshopPhase = 3;
    } else if (state.chuDe.trim() || state.scqS.trim() || state.scqC.trim() || state.scqQ.trim()) {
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
    if (!isStep2FieldsComplete(state)) {
      if (resolveWorkshopPhase() !== 2) {
        workshopPhase = 2;
        render();
      }
      if (!state.chuDe.trim()) return focusAndScroll("b04-chude", "👆 Hãy điền Ô 0 (Tên Đồ án / Dự án) ở Bước 2/3 trước khi đi tiếp.");
      if (!state.scqS.trim()) return focusAndScroll("b04-scq-s", "👆 Hãy điền Ô 1 (Hoàn cảnh S) ở Bước 2/3.");
      if (!state.scqC.trim()) return focusAndScroll("b04-scq-c", "👆 Hãy điền Ô 2 (Cái khó C) ở Bước 2/3.");
      if (!state.scqQ.trim()) return focusAndScroll("b04-scq-q", "👆 Hãy điền Ô 3 (Câu hỏi Q) ở Bước 2/3.");
      if (!state.tepChiDinh.trim()) return focusAndScroll("b04-tep", "👆 Hãy điền Ô 4 (Tên nguồn / tệp bạn chỉ định) ở Bước 2/3.");
      return focusAndScroll("b04-suon", "👆 Hãy điền Ô 5 (Sườn 6–10 trang dự kiến) ở Bước 2/3.");
    }
    if (resolveWorkshopPhase() !== 3) {
      workshopPhase = 3;
      render();
    }
    const pages = state.scriptPages || [];
    const hasOneComplete = pages.some((p) => isScriptPageComplete(p));
    if (!hasOneComplete) {
      const p0 = pages[0] || emptyScriptPage();
      if (!p0.title.trim()) return focusAndScroll("b04-page-0-title", "👆 Hãy điền đủ 4 ô cho ít nhất 1 trang kịch bản (bắt đầu từ Tiêu đề trang).");
      if (!p0.narration.trim()) return focusAndScroll("b04-page-0-narr", "👆 Hãy điền ô Lời dẫn của Trang 1.");
      if (!p0.sceneDesc.trim()) return focusAndScroll("b04-page-0-scene", "👆 Hãy điền ô Mô tả cảnh minh họa của Trang 1.");
      return focusAndScroll("b04-page-0-cite", "👆 Hãy điền ô Căn cứ trích dẫn của Trang 1.");
    }
    if (!state.checkBefore.trim()) return focusAndScroll("b04-check-before", "👆 Hãy điền ô 1 (Dữ kiện gốc trước khi kiểm) ở phần Kiểm cuối.");
    if (!state.checkConfirmed.trim()) return focusAndScroll("b04-check-confirmed", "👆 Hãy điền ô 2 (Vai trò người thật đã xác nhận & dữ kiện vừa chốt).");
    if (!state.checkFinal.trim()) return focusAndScroll("b04-check-final", "👆 Hãy điền ô 3 (Nội dung đã tự sửa chốt cuối cùng trên Google Docs).");
  }

  function buildCapstoneCardText() {
    const chuDe = state.chuDe.trim() || "(Chưa điền chủ đề Đồ án / Dự án)";
    const indexedPages = (state.scriptPages || []).map((p, idx) => ({ p, origIdx: idx + 1 }));
    const completePages = indexedPages.filter(({ p }) => isScriptPageComplete(p));
    const incompletePages = indexedPages.filter(
      ({ p }) => !isScriptPageComplete(p) && (p.title.trim() || p.narration.trim() || p.sceneDesc.trim() || p.citation.trim())
    );

    const readinessNote =
      completePages.length < 6
        ? `\n[LƯU Ý TRUNG THỰC: Hiện mới hoàn thành ${completePages.length}/6–10 trang đủ cả 4 ô — tiếp tục bổ sung trên Google Docs hoặc quay lại Trang 4 thêm trang trước khi vẽ trọn bộ ở Bài 05.]`
        : "";

    const completeBlock = completePages.length
      ? completePages
          .map(
            ({ p, origIdx }) =>
              `Trang ${origIdx}. ${p.title.trim()}\n` +
              `   - Lời dẫn: ${p.narration.trim()}\n` +
              `   - Mô tả cảnh minh họa: ${p.sceneDesc.trim()}\n` +
              `   - Căn cứ trích dẫn: ${p.citation.trim()}`
          )
          .join("\n")
      : "(Chưa có trang nào điền đủ cả 4 ô Tiêu đề · Lời dẫn · Mô tả cảnh · Căn cứ ở Trang 4)";

    const incompleteBlock = incompletePages.length
      ? "\n\n⚠️ TRANG CHƯA ĐỦ 4 MỤC (chưa đưa sang Bài 05 vẽ tranh cho tới khi điền đủ):\n" +
        incompletePages
          .map(
            ({ p, origIdx }) =>
              `- [Trang ${origIdx} chưa đủ] Tiêu đề: ${p.title.trim() || "(Thiếu)"} | Lời dẫn: ${p.narration.trim() || "(Thiếu)"} | Mô tả cảnh: ${p.sceneDesc.trim() || "(Thiếu)"} | Căn cứ: ${p.citation.trim() || "(Thiếu)"}`
          )
          .join("\n")
      : "";

    return (
      "=== THẺ MẢNH GHÉP ĐỒ ÁN #4 — KỊCH BẢN 6–10 TRANG & DẤU VẾT KIỂM NGUỒN (BÀI 04) ===\n" +
      `Chủ đề Đồ án / Dự án: ${chuDe}\n` +
      `Đường làm việc đã chọn: ${TAB_LABELS[state.workshopTab] || TAB_LABELS["tu-tim-workspace"]}\n` +
      `Sườn tự phác ban đầu: ${state.suonDuKien.trim() || "(Chưa ghi)"}\n\n` +
      "1. Các trang kịch bản đã đủ 4 mục (bàn giao sang Bài 05 vẽ tranh):" +
      readinessNote +
      "\n" +
      completeBlock +
      incompleteBlock +
      "\n\n2. Dấu vết kiểm nguồn & xác nhận dữ kiện từ người thật (nguyên liệu phần Hậu trường Đồ án cuối khóa):\n" +
      `   - Trạng thái kiểm: ${state.checkMode === "khop-sach" ? "Nguồn khớp sạch, đã xác nhận cùng người thật" : "Phát hiện điểm lệch & đã xác nhận sửa"}\n` +
      `   - Trước: ${state.checkBefore.trim() || "(Chưa điền)"}\n` +
      `   - Xác nhận: ${state.checkConfirmed.trim() || "(Chưa điền)"}\n` +
      `   - Chốt cuối trên Google Docs: ${state.checkFinal.trim() || "(Chưa điền)"}\n\n` +
      "3. Thao tác giữ bản sạch trên Google Docs:\n" +
      "   Mở bản Docs xuất từ Gemini → dùng thanh bên Hỏi Gemini chỉnh trang mẫu → bấm Chấp nhận / Chèn bản mới (Accept all / Insert) → tự xóa nháp cũ & bảng [?] → tự bấm Chia sẻ."
    );
  }

  function renderStorageWarningBanner() {
    return h(
      "div",
      { id: "b04-storage-error-banner", className: "b04-warn-banner", hidden: storageHealthy },
      "⚠️ ",
      h("strong", null, "Trình duyệt đang tắt lưu tự động: "),
      "Hãy dùng nút ",
      h("strong", null, "Sao lưu (.json)"),
      " trên thanh đầu trang để không mất bài làm."
    );
  }

  const SIDEBAR_COLLAPSE_KEY = "bai04ws_sb_collapsed";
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
    if (idx === 2) return allQuizPassed(state);
    if (idx === 3) return isWorkshopComplete(state);
    if (idx === 4) {
      return Boolean(
        state.f4Facts.trim() ||
        state.f4Feelings.trim() ||
        state.f4Findings.trim() ||
        state.f4Future.trim()
      ) || state.stepIndex > 4;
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
      badge.textContent = "Người lớn";
    }

    if (stageNumEl) stageNumEl.textContent = `Trang ${state.stepIndex + 1}/${STEPS.length}`;
    if (stageNameEl) stageNameEl.textContent = STEPS[state.stepIndex]?.shortTitle || "";

    syncSidebarBodyClasses();
    renderSidebar(false);

    const prevBtn = document.getElementById("dock-prev-btn");
    const nextBtn = document.getElementById("dock-next-btn");

    const stepId = STEPS[state.stepIndex]?.id || "";
    const isQuizStep = stepId === "ban-le";
    const qs = isQuizStep ? (DATA.activities?.[0]?.questionsAdult || []) : [];
    const qIdx = isQuizStep ? Math.max(0, Math.min(qs.length - 1, state.quiz0SubIndex || 0)) : 0;

    if (prevBtn) {
      if (isQuizStep && qIdx > 0) {
        prevBtn.textContent = "← Câu trước";
        prevBtn.onclick = () => {
          clearQuizGuardAndToast();
          state.quiz0SubIndex = qIdx - 1;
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
        const isSmallMobile = window.innerWidth <= 720;
        nextBtn.textContent =
          qIdx < qs.length - 1 ? (isSmallMobile ? `Câu ${qIdx + 2}/${qs.length} →` : `Sang Câu ${qIdx + 2}/${qs.length} →`) : "Tiếp tục →";
        nextBtn.onclick = () => {
          if (!curPassed) {
            quizGuardMsg =
              typeof curAnsVal === "number"
                ? "👆 Phương án vừa chọn chưa trúng ý cốt lõi — hãy chọn lại phương án đúng bên dưới."
                : "👆 Hãy chọn một phương án (A, B, C hoặc D) ở ngay bên dưới trước khi đi tiếp.";
          } else {
            const firstUnfinished = qs.findIndex((item) => state.quizAnswers[item.id] !== item.answer);
            if (firstUnfinished >= 0) state.quiz0SubIndex = firstUnfinished;
            quizGuardMsg = `👆 Hãy hoàn thành đủ ${qs.length} câu trước khi sang trang tiếp theo.`;
          }
          saveState();
          render();
          document.querySelector(".b04-quiz-guard-banner")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
        };
      } else if (isWorkshop && !canAdvance) {
        nextBtn.textContent = "Tiếp tục →";
        nextBtn.onclick = () => focusFirstIncompleteWorkshopField();
      } else if (isQuizStep && qIdx < qs.length - 1) {
        const isSmallMobile = window.innerWidth <= 720;
        nextBtn.textContent = isSmallMobile ? `Câu ${qIdx + 2}/${qs.length} →` : `Sang Câu ${qIdx + 2}/${qs.length} →`;
        nextBtn.onclick = () => {
          clearQuizGuardAndToast();
          state.quiz0SubIndex = qIdx + 1;
          saveState();
          render();
          window.scrollTo({ top: 0, behavior: "smooth" });
        };
      } else if (state.stepIndex >= STEPS.length - 1) {
        nextBtn.textContent = "Hoàn thành Bài 04 ✓";
        nextBtn.onclick = () =>
          showToast("Chúc mừng bạn hoàn thành Bài 04! Hãy sao chép Thẻ Kịch Bản 6–10 Trang mang sang Bài 05.");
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
    const adultCard = tracks[0] || { badge: "NGƯỜI LỚN", title: "Chia quyền 4 khâu, gom việc an toàn", meta: "🎬 1 video · 6 bước" };
    const studentCard = tracks[1] || { badge: "HỌC SINH", title: "Lớp 7–11", meta: "Sắp mở" };

    return h(
      "section",
      { className: "b04-hero-welcome" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b04-welcome-header" },
        h("span", { className: "b04-eyebrow" }, w.badge || "BÀI 04"),
        h("h1", { className: "b04-welcome-title" }, w.title || DATA.title)
      ),
      h(
        "div",
        { className: "b04-track-grid" },
        h(
          "article",
          {
            className: "b04-track-card active-track",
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
            { className: "b04-track-top" },
            h(
              "div",
              null,
              h("span", { className: "b04-eyebrow" }, adultCard.badge),
              h("h2", { style: "font-size:20px;font-weight:800;line-height:1.34;margin:6px 0 0;" }, adultCard.title)
            ),
            h("img", {
              className: "b04-sticker-avatar",
              src: stickerPath("Sticker-07-Vay-Chao-Than-Thien.png"),
              alt: "Nhân vật đồng hành Bài 04"
            })
          ),
          h(
            "div",
            { className: "b04-track-footer" },
            h("span", null, adultCard.meta),
            h("span", { className: "b04-arrow-circle", "aria-hidden": "true" }, "→")
          )
        ),
        h(
          "article",
          {
            className: "b04-track-card disabled-track",
            "aria-disabled": "true"
          },
          h(
            "div",
            { className: "b04-track-top" },
            h(
              "div",
              null,
              h("span", { className: "b04-eyebrow" }, studentCard.badge),
              h("h2", { style: "font-size:20px;font-weight:800;line-height:1.34;margin:6px 0 0;" }, studentCard.title)
            ),
            h("img", {
              className: "b04-sticker-avatar",
              src: stickerPath("Transparent-07-Vay-Chao-Than-Thien.png"),
              style: "opacity:0.65;",
              alt: "Nhánh Học sinh sắp mở"
            })
          ),
          h(
            "div",
            { className: "b04-track-footer" },
            h("span", { className: "b04-soon-pill" }, studentCard.meta || "Sắp mở")
          )
        )
      )
    );
  }

  /* -------------------- COMPONENT PHÁT VIDEO / STORYBOARD (M-17, M-18, M-24, M-28) -------------------- */
  function renderClipPlayerStage(vidCfg, sceneIndexKey, clipNum) {
    const scenes = vidCfg.scenes || [];
    const chapters = vidCfg.chapters || [];
    const curIdx = Math.max(0, Math.min(scenes.length - 1, state[sceneIndexKey] || 0));
    const curScene = scenes[curIdx] || scenes[0];

    const videoElId = clipNum === 1 ? "b04-main-video" : `b04-clip-video-${clipNum}`;
    const theaterTargetId = clipNum === 1 ? "b04-theater-target" : `b04-theater-target-${clipNum}`;
    const theaterCloseId = clipNum === 1 ? "b04-theater-close-btn" : `b04-theater-close-btn-${clipNum}`;
    const fullscreenBtnId = clipNum === 1 ? "b04-fullscreen-btn" : `b04-fullscreen-btn-${clipNum}`;
    const playOverlayId = clipNum === 1 ? "b04-sb-overlay-play" : `b04-sb-overlay-play-${clipNum}`;
    const playBtnId = clipNum === 1 ? "b04-sb-play-btn" : `b04-sb-play-btn-${clipNum}`;

    let mediaFrameContent = null;
    if (vidCfg.mp4Ready && vidCfg.src) {
      mediaFrameContent = h(
        "video",
        {
          id: videoElId,
          className: "b04-video-player",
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
      const activeImgSrc = (curScene.secondaryImgSrc && sbSubFrame === 1) ? curScene.secondaryImgSrc : curScene.imgSrc;
      const activeImgAlt = (curScene.secondaryImgSrc && sbSubFrame === 1 && curScene.secondaryLabel) ? curScene.secondaryLabel : (curScene.imgAlt || curScene.headline);
      mediaFrameContent = h(
        "div",
        { className: "b04-sb-canvas", role: "region", "aria-label": `Trình xem trước các cảnh Clip ${clipNum}` },
        h(
          "div",
          { className: "b04-sb-visual-wrap" },
          h("img", { className: "b04-sb-photo", src: activeImgSrc, alt: activeImgAlt }),
          curScene.secondaryImgSrc
            ? h(
                "div",
                { className: "b04-sb-subframe-bar", role: "group", "aria-label": "Chuyển khung hình trong cảnh" },
                h(
                  "button",
                  {
                    type: "button",
                    className: "b04-sb-subframe-btn" + (sbSubFrame === 0 ? " active" : ""),
                    onClick: () => { sbSubFrame = 0; render(); }
                  },
                  "Khung a"
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: "b04-sb-subframe-btn" + (sbSubFrame === 1 ? " active" : ""),
                    onClick: () => { sbSubFrame = 1; render(); }
                  },
                  curScene.secondaryLabel || "Khung b"
                )
              )
            : null,
          !isPlaying
            ? h(
                "button",
                {
                  type: "button",
                  id: playOverlayId,
                  className: "b04-sb-play-overlay",
                  onClick: () => toggleStoryboardPlayback(clipNum, scenes, sceneIndexKey)
                },
                "▶ Phát thử mạch clip"
              )
            : null,
          h(
            "div",
            { className: "b04-sb-progress-track", "aria-hidden": "true" },
            h("div", {
              id: `b04-sb-fill-${clipNum}`,
              className: "b04-sb-progress-fill",
              style: `width:${isPlaying ? Math.min(100, sbProgressPct).toFixed(1) : 0}%`
            })
          )
        ),
        h(
          "div",
          { className: "b04-sb-caption-bar" },
          h(
            "div",
            null,
            h("p", { className: "b04-sb-spoken" }, curScene.spoken),
            curScene.visualNote ? h("p", { className: "b04-sb-visual-note" }, curScene.visualNote) : null
          ),
          curScene.sticker ? h("img", { className: "b04-sb-sticker", src: curScene.sticker, alt: "Nhân vật hướng dẫn" }) : null
        ),
        h(
          "div",
          { className: "b04-sb-nav-row" },
          h(
            "div",
            { className: "b04-sb-play-controls" },
            h(
              "button",
              {
                type: "button",
                id: playBtnId,
                className: "b04-sb-play-btn" + (isPlaying ? " playing" : ""),
                onClick: () => toggleStoryboardPlayback(clipNum, scenes, sceneIndexKey)
              },
              isPlaying ? "⏸ Tạm dừng" : "▶ Phát thử"
            ),
            h(
              "button",
              {
                type: "button",
                className: "b04-sb-speed-btn",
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
              className: "b04-sb-step-btn",
              disabled: curIdx <= 0,
              onClick: () => {
                stopStoryboardPlayback(true);
                sbSubFrame = 0;
                state[sceneIndexKey] = Math.max(0, curIdx - 1);
                saveState();
                render();
              }
            },
            "‹ Trước"
          ),
          h(
            "div",
            { className: "b04-sb-dots", role: "group", "aria-label": "Chọn nhanh từng cảnh" },
            ...scenes.map((s, sIdx) =>
              h(
                "button",
                {
                  type: "button",
                  className: "b04-sb-num-btn" + (sIdx === curIdx ? " active" : ""),
                  "aria-pressed": String(sIdx === curIdx),
                  title: `${s.stepLabel} (${s.time})`,
                  onClick: () => {
                    stopStoryboardPlayback(true);
                    sbSubFrame = 0;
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
              className: "b04-sb-step-btn",
              disabled: curIdx >= scenes.length - 1,
              onClick: () => {
                stopStoryboardPlayback(true);
                sbSubFrame = 0;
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
      { className: "b04-video-stage" },
      !vidCfg.mp4Ready
        ? h(
            "div",
            { className: "b04-preview-ribbon" },
            h("span", null, "🎞️ " + vidCfg.previewNotice),
            h("span", { style: "color:#fde68a;font-weight:700;" }, `${curScene.stepLabel} · ${curScene.time}`)
          )
        : null,
      h(
        "div",
        { id: theaterTargetId, className: "b04-video-frame" },
        h(
          "div",
          { className: "b04-theater-topbar" },
          h(
            "button",
            { type: "button", id: theaterCloseId, className: "b04-theater-close-btn", "aria-label": "Đóng chế độ toàn màn hình ngang", onClick: () => exitTheaterIfActive(true) },
            "✕"
          )
        ),
        mediaFrameContent
      ),
      h(
        "div",
        { className: "b04-mobile-zoom-bar" },
        h("span", null, "📱 Mở trên điện thoại: Bấm Phóng toàn màn hình ngang để đọc rõ từng chữ."),
        h(
          "button",
          {
            type: "button",
            id: fullscreenBtnId,
            className: "b04-fullscreen-btn",
            onClick: () => {
              activeTheaterClipNum = clipNum;
              document.body.classList.add("b04-theater-active");
              const frame = document.getElementById(theaterTargetId);
              if (frame) frame.scrollTop = 0;
              const v = document.getElementById(videoElId);
              if (v && v.requestFullscreen) v.requestFullscreen().catch(() => {});
              document.getElementById(theaterCloseId)?.focus();
            }
          },
          "⛶ Phóng toàn màn hình ngang"
        )
      ),
      chapters.length
        ? h(
            "div",
            { className: "b04-scene-rail", role: "group", "aria-label": "Chuyển nhanh tới từng mốc Video" },
            ...chapters.map((ch, cIdx) => {
              const nextChapterScene = chapters[cIdx + 1]?.sceneIdx ?? scenes.length;
              const isActiveChapter = !vidCfg.mp4Ready && curIdx >= ch.sceneIdx && curIdx < nextChapterScene;
              return h(
                "button",
                {
                  type: "button",
                  className: "b04-scene-chip" + (isActiveChapter ? " active" : ""),
                  onClick: () => {
                    if (vidCfg.mp4Ready) {
                      const v = document.getElementById(videoElId);
                      if (v) {
                        v.currentTime = ch.sec;
                        v.play().catch(() => {});
                      }
                    } else {
                      stopStoryboardPlayback(true);
                      sbSubFrame = 0;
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

  /* -------------------- TRANG 1 / 6: VIDEO CHÍNH -------------------- */
  function renderStep1() {
    const vidCfg = DATA.clip1Adult || {};
    return h(
      "div",
      { className: "b04-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b04-card" },
        h("span", { className: "b04-eyebrow" }, `Video chính · ${vidCfg.durationLabel || "3:09"}`),
        h("h1", { style: "font-size:18.5px;font-weight:800;margin:2px 0 8px;line-height:1.28;" }, "Nối Gemini vào Drive, Gmail và Docs theo 4 khâu giao quyền"),
        renderClipPlayerStage(vidCfg, "clip1SceneIndex", 1),
        h(
          "details",
          { className: "b04-science-details" },
          h("summary", null, "🔬 Vì sao cách chia quyền 4 khâu này hiệu quả? & Điều kiện kỹ thuật ▾"),
          h(
            "ul",
            null,
            h("li", null, h("strong", null, "Parasuraman, Sheridan & Wickens (2000 · IEEE Trans. SMC—Part A, 30(3), 286–297): "), "Hệ thống phân chia mức độ tự động hóa độc lập theo 4 giai đoạn xử lý thông tin (Thu thập · Phân tích · Chọn quyết định · Thực thi), không nhất thiết đặt cùng một mức cao nhất cho cả 4 bước."),
            h("li", null, h("strong", null, "Parasuraman & Manzey (2010 · Human Factors, 52(3), 381–410): "), "Khi thấy máy trả lời nhanh và trôi chảy, con người dễ nảy sinh thiên lệch tin máy quá mức và bỏ qua bước tự kiểm tra tệp gốc."),
            h("li", null, h("strong", null, "Ranh giới trung thực & Điều kiện Google thật (Google Help 17434654 / 16476811 / 15229592): "), "Mô hình gốc xuất phát từ hàng không & y tế, được chuyển ngữ thành 4 khâu cho Workspace. Cổng A (gemini.google.com): tài khoản cá nhân từ 13+ (tùy khu vực và ngôn ngữ), không bị quản trị viên trường/cơ quan khóa, và bật Tính năng thông minh + Lưu hoạt động để nối Gmail, Tài liệu (Docs), Drive, Keep, Google Tasks và Lịch Google. Cổng B (nút Hỏi Gemini tích hợp trong Gmail & Google Docs trên gói Google AI Pro): yêu cầu tài khoản đủ 18+ đã xác minh tuổi. Kết nối Google Workspace không đọc được phần bình luận (Comments) trong Docs.")
          )
        )
      )
    );
  }

  /* -------------------- TRANG 2 / 6: CÔNG TẮC TÍN HIỆU ĐỘC LẬP -------------------- */
  function renderStep2() {
    const spec = DATA.toggleSpec || {};
    const isModeB = Boolean(state.toggleModeB);

    return h(
      "div",
      { className: "b04-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b04-toggle-hero" },
        h("span", { className: "b04-eyebrow" }, "Công tắc so sánh"),
        h("h1", { style: "font-size:20px;font-weight:800;margin:2px 0 8px;line-height:1.3;" }, spec.title),
        h(
          "div",
          { className: "b04-mode-switch", role: "group", "aria-label": "So sánh 2 cách giao việc cho AI" },
          h(
            "button",
            {
              type: "button",
              id: "b04-toggle-a",
              className: "b04-mode-btn" + (!isModeB ? " active-mode-a" : ""),
              "aria-pressed": String(!isModeB),
              onClick: () => {
                state.toggleModeB = false;
                saveState();
                render();
              }
            },
            "⚡ " + (spec.modeALabel || "Giao trợ lý tự làm hết A–Z")
          ),
          h(
            "button",
            {
              type: "button",
              id: "b04-toggle-b",
              className: "b04-mode-btn" + (isModeB ? " active-mode-b" : ""),
              "aria-pressed": String(isModeB),
              onClick: () => {
                state.toggleModeB = true;
                saveState();
                render();
              }
            },
            "✓ " + (spec.modeBLabel || "Chia quyền 4 khâu")
          )
        ),
        h(
          "div",
          { className: "b04-metrics-grid" },
          ...(spec.metrics || []).map((m) =>
            h(
              "div",
              { className: "b04-metric-box " + (isModeB ? "is-good" : "is-weak") },
              h("div", { className: "b04-metric-label" }, m.label),
              h("div", { className: "b04-metric-value" }, isModeB ? m.valB : m.valA),
              h("div", { className: "b04-metric-note" }, isModeB ? m.noteB : m.noteA)
            )
          )
        ),
        h(
          "p",
          { className: "b04-toggle-caption", style: "font-size:13px;color:var(--ink-secondary);margin:10px 0 0;" },
          isModeB ? "💡 " + (spec.modeBNote || "") : "⚠️ " + (spec.modeANote || "")
        )
      )
    );
  }

  /* -------------------- TRANG 3 / 6: 4 CÂU HỎI BẢN LỀ (W-02) -------------------- */
  function renderStep3() {
    const qs = DATA.activities?.[0]?.questionsAdult || [];
    const qIdx = Math.max(0, Math.min(qs.length - 1, state.quiz0SubIndex || 0));
    const q = qs[qIdx];
    const picked = state.quizAnswers[q.id];
    const isAnswered = typeof picked === "number";
    const isCorrect = isAnswered && picked === q.answer;
    const letters = ["A", "B", "C", "D"];

    return h(
      "div",
      { className: "b04-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b04-card" },
        h(
          "div",
          { className: "b04-quiz-progress" },
          h("span", { className: "b04-eyebrow", style: "margin-bottom:0;" }, `Câu ${qIdx + 1} / ${qs.length}`),
          h(
            "div",
            { className: "b04-q-dots", "aria-label": "Tiến độ câu hỏi" },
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
        h("div", { style: "font-size:13px;font-weight:700;color:var(--ink-muted);margin-bottom:4px;" }, DATA.activities?.[0]?.title || ""),
        h("h1", { style: "font-size:19px;font-weight:800;line-height:1.42;margin:2px 0 4px;" }, q.prompt),
        quizGuardMsg
          ? h(
              "div",
              {
                className: "b04-quiz-guard-banner",
                role: "alert",
                style: "background:#FEF3C7;border:1.5px solid #F59E0B;color:#92400E;border-radius:10px;padding:9px 13px;font-size:13.5px;font-weight:700;margin:10px 0 4px;line-height:1.42;"
              },
              quizGuardMsg
            )
          : null,
        h(
          "div",
          { className: "b04-opt-list" },
          ...q.options.flatMap((optText, oIdx) => {
            let cls = "b04-opt-btn";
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
                    document.querySelector(".b04-feedback-box")?.scrollIntoView({ block: "nearest", behavior: "smooth" });
                  });
                }
              },
              h("span", { className: "b04-opt-letter" }, letters[oIdx]),
              h("span", null, optText)
            );
            if (!isThisPicked) return [btnNode];
            return [
              btnNode,
              h(
                "div",
                { className: "b04-feedback-box " + (isCorrect ? "ok" : "retry"), role: "status", style: "margin:2px 0 6px;" },
                !isCorrect ? h("img", { src: stickerPath("Transparent-03-Giat-Minh-Phat-Hien-Bay.png"), alt: "Lưu ý hiểu nhầm", style: "width:42px;height:auto;flex-shrink:0;" }) : null,
                h("div", null, h("strong", null, isCorrect ? "✓ " : "💡 Chưa trúng ý cốt lõi — hãy chọn lại: "), q.explanations[picked])
              )
            ];
          })
        )
      )
    );
  }

  /* -------------------- TRANG 4 / 6: XƯỞNG VIỆC THẬT (3 BƯỚC DỌC · ĐÚNG 1 NÚT CHÉP GIA SƯ) -------------------- */
  /* -------------------- TRANG 4 / 6: XƯỞNG VIỆC THẬT (3 PHA THU GỌN + STICKER M-29) -------------------- */
  function buildB04CoachRow(initialCoach) {
    const img = h("img", {
      className: "b04-coach-sticker",
      src: stickerPath(initialCoach.sticker),
      alt: ""
    });
    const bubble = h("div", {
      className: "b04-coach-bubble",
      "aria-live": "polite"
    });
    bubble.innerHTML = initialCoach.html;
    workshopLastCoachKey = initialCoach.key;
    return { row: h("div", { className: "b04-coach-row" }, img, bubble), img, bubble };
  }

  function getB04CoachState(phase) {
    const hasStep2 = isStep2FieldsComplete(state);
    const hasPage = (state.scriptPages || []).some((p) => isScriptPageComplete(p));
    const hasCheck = Boolean(state.checkBefore.trim() && state.checkConfirmed.trim() && state.checkFinal.trim());

    if (phase === 1) {
      return {
        key: "p1",
        sticker: "Sticker-01-Chi-Tay-Dan-Chuyen.png",
        html: "Chọn 1 đường chuẩn bị tài liệu rồi sang phác sườn nhé!"
      };
    }
    if (phase === 2) {
      if (hasStep2) {
        return {
          key: "p2-ready",
          sticker: "Sticker-08-Hai-Tay-Gio-Like.png",
          html: "Đủ sườn rồi! Bấm sang <strong>Bước 3: Kịch bản</strong> nhé."
        };
      }
      return {
        key: "p2-fill",
        sticker: "Sticker-04-Ghi-Chep-Nghi-Truoc.png",
        html: "Phác <strong>S – C – Q</strong> và sườn 6–10 trang trước khi gọi AI nhé!"
      };
    }
    if (isWorkshopComplete(state)) {
      return {
        key: "p3-done",
        sticker: "Sticker-08-Hai-Tay-Gio-Like.png",
        html: "Chuẩn rồi! Chép lệnh Gia sư hoặc bấm <strong>Tiếp tục</strong> nhé."
      };
    }
    if (!hasPage) {
      return {
        key: "p3-page",
        sticker: "Sticker-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
        html: "Ghi đủ 1 trang kịch bản rồi kiểm lại <strong>tệp gốc</strong> nhé!"
      };
    }
    if (!hasCheck) {
      return {
        key: "p3-check",
        sticker: "Sticker-01-Chi-Tay-Dan-Chuyen.png",
        html: "Ghi dấu vết <strong>Kiểm cuối</strong> 3 ô bên dưới là xong!"
      };
    }
    return {
      key: "p3-step2",
      sticker: "Sticker-04-Ghi-Chep-Nghi-Truoc.png",
      html: "Quay lại Bước 2 điền đủ 6 ô phác sườn là xong."
    };
  }

  function updateB04CoachInPlace(coachRefs, phase) {
    if (!coachRefs) return;
    const next = getB04CoachState(phase);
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

  function renderStep4() {
    const curPhase = resolveWorkshopPhase();
    const curTab = VALID_TABS.has(state.workshopTab) ? state.workshopTab : "tu-tim-workspace";
    const topics = DATA.suggestedTopicsAdult || [];
    const packs = DATA.samplePacks || [];
    const step1Done = workshopSourcePicked || Boolean(state.chuDe.trim() || state.scqS.trim());
    const hasStep2 = isStep2FieldsComplete(state);
    const hasStep3 = Boolean(
      (state.scriptPages || []).some((p) => isScriptPageComplete(p)) &&
      state.checkBefore.trim() &&
      state.checkConfirmed.trim() &&
      state.checkFinal.trim()
    );

    let activeCoachRefs = null;

    function buildMiniSteps() {
      const steps = [
        { p: 1, label: "① Kết nối & Nguồn", cls: curPhase === 1 ? "active" : step1Done ? "done" : "" },
        { p: 2, label: "② Phác sườn S–C–Q", cls: curPhase === 2 ? "active" : hasStep2 ? "done" : "" },
        { p: 3, label: "③ Kịch bản & Kiểm", cls: curPhase === 3 ? "active" : hasStep3 ? "done" : "" }
      ];
      return h(
        "div",
        { className: "b04-mini-steps", role: "tablist", "aria-label": "3 bước thực hành" },
        ...steps.map((it) =>
          h(
            "button",
            {
              type: "button",
              className: "b04-mini-step " + it.cls,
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
      updateB04CoachInPlace(activeCoachRefs, curPhase);
    }

    const tabsBar = h(
      "div",
      { className: "b04-source-tabs", role: "tablist", "aria-label": "Ba đường chuẩn bị nguồn thực hành" },
      ...[
        { id: "tu-tim-workspace", label: "🎯 Tab 1 · Drive / Gmail" },
        { id: "nap-tep-rieng", label: "📁 Tab 2 · Nạp tệp riêng" },
        { id: "ho-so-mau", label: "📚 Tab 3 · 3 Hồ sơ mẫu" }
      ].map((tb) =>
        h(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": String(curTab === tb.id),
            className: "b04-source-tab" + (curTab === tb.id ? " active" : ""),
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
    if (curTab === "tu-tim-workspace") {
      tabPanel = h(
        "div",
        { className: "b04-source-panel" },
        h(
          "p",
          { style: "margin:0;font-size:13.8px;line-height:1.48;" },
          "Bật ",
          h("strong", null, "Google Workspace"),
          " trên gemini.google.com để gọi ",
          h("strong", null, "@Google Drive / @Gmail"),
          " tìm tài liệu Đồ án (hoặc chọn nhanh gợi ý):"
        ),
        h(
          "div",
          { className: "b04-chip-row" },
          ...topics.map((tp) =>
            h(
              "button",
              {
                type: "button",
                className: "b04-topic-chip",
                onClick: () => {
                  const hasText = Boolean(state.scqS.trim());
                  if (hasText && !confirm("Ô Hoàn cảnh (S) ở Bước 2/3 đang có nội dung bạn đã gõ. Bạn có muốn thay bằng gợi ý này không?")) return;
                  invalidateCopyState();
                  if (!state.chuDe.trim()) state.chuDe = "Cẩm nang Đồ án 6–10 trang";
                  state.scqS = tp;
                  workshopSourcePicked = true;
                  workshopPhase = 2;
                  saveState();
                  render();
                  showToast("Đã điền gợi ý vào Bước 2 (Phác sườn S – C – Q)!");
                }
              },
              "+ " + tp
            )
          )
        )
      );
    } else if (curTab === "nap-tep-rieng") {
      tabPanel = h(
        "div",
        { className: "b04-source-panel" },
        h(
          "p",
          { style: "margin:0;font-size:13.8px;line-height:1.5;" },
          "Với tệp trên máy (",
          h("strong", null, ".pdf, .docx, .txt"),
          "): trong ",
          h("strong", null, "gemini.google.com"),
          ", bấm ",
          h("strong", null, "+ → Tải tệp lên"),
          " hoặc đưa vào Google Docs để đối chiếu."
        )
      );
    } else {
      tabPanel = h(
        "div",
        { className: "b04-source-panel" },
        h("p", { style: "margin:0;font-size:13.6px;line-height:1.45;" }, "Tải 1 bộ hồ sơ ẩn danh dưới đây để thực hành đối chiếu chéo:"),
        ...packs.map((pk) =>
          h(
            "div",
            { style: "display:flex;flex-direction:column;gap:8px;background:var(--surface);padding:10px 12px;border-radius:10px;border:1px solid var(--border);" },
            h(
              "div",
              { style: "display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;" },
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
                  className: "b04-topic-chip",
                  onClick: () => {
                    const hasExisting = Boolean(state.chuDe.trim() || state.scqS.trim() || state.scqC.trim() || state.scqQ.trim() || state.tepChiDinh.trim() || state.suonDuKien.trim());
                    if (hasExisting && !confirm("Một số ô ở Bước 2/3 đang có chữ bạn đã gõ. Bạn có muốn thay bằng khung đề bài mẫu này không?")) return;
                    invalidateCopyState();
                    state.chuDe = pk.chuDePrefill;
                    state.scqS = pk.scqSPrefill;
                    state.scqC = pk.scqCPrefill;
                    state.scqQ = pk.scqQPrefill;
                    state.tepChiDinh = pk.tepChiDinhPrefill;
                    state.suonDuKien = pk.suonPrefill;
                    workshopSourcePicked = true;
                    workshopPhase = 2;
                    saveState();
                    render();
                    showToast("Đã điền khung đề bài " + pk.tabLabel + " sang Bước 2!");
                  }
                },
                "Dùng bộ hồ sơ này →"
              )
            ),
            h("p", { style: "margin:0;font-size:12.8px;color:var(--ink-secondary);line-height:1.42;" }, pk.summaryLine),
            h(
              "details",
              { className: "b04-science-details", style: "margin-top:0;padding:6px 11px;" },
              h("summary", { style: "font-size:12.6px;min-height:26px;" }, "Tự kiểm lại sau khi bạn làm xong ▾"),
              h("p", { style: "margin:6px 0 2px;font-size:12.8px;color:var(--ink-secondary);line-height:1.48;" }, pk.selfCheckAnswer)
            )
          )
        )
      );
    }

    const markDirtyIfCopied = () => {
      invalidateCopyState();
    };

    const refreshPocketBox = () => {
      const box = document.getElementById("b04-pocket-prompt-text");
      if (box) box.textContent = buildPocketPromptText();
    };

    const manualPromptWrap = state.showManualPromptBox
      ? h(
          "div",
          { id: "b04-manual-prompt-wrap", style: "margin-top:10px;" },
          h("p", { className: "b04-hint", style: "color:var(--ink);font-weight:700;" }, "Nhấn giữ chọn Sao chép (Ctrl+C / Cmd+C) câu lệnh Gia sư dưới đây:"),
          h("textarea", {
            className: "b04-textarea",
            rows: 6,
            readonly: true,
            value: buildTutorPrompt(),
            onClick: (e) => selectAllInTextarea(e.target)
          })
        )
      : null;

    const blocks = [renderStorageWarningBanner(), miniStepsWrap];

    if (curPhase === 1) {
      activeCoachRefs = buildB04CoachRow(getB04CoachState(1));
      blocks.push(
        h(
          "div",
          { className: "b04-card" },
          h("span", { className: "b04-eyebrow" }, "Bước 1/3 · Đồ nghề & Nguồn"),
          h("h1", { style: "font-size:20.5px;font-weight:800;margin:2px 0 0;" }, "Mở cổng kết nối & chọn đường chuẩn bị tài liệu"),
          activeCoachRefs.row,
          h(
            "details",
            { className: "b04-compact-details", style: "margin-top:0;" },
            h("summary", null, "🔑 Xem cách mở Cổng A (13+ · Workspace) & Cổng B (18+ · Hỏi Gemini trong Docs) ▸"),
            h(
              "div",
              { className: "b04-gate-grid", style: "margin:0;" },
              h(
                "div",
                { className: "b04-gate-card" },
                h("strong", null, "Cổng A (13+ · gemini.google.com): "),
                "Bật ",
                h("strong", null, "Tính năng thông minh + Lưu hoạt động"),
                " → ",
                h("strong", null, "Cài đặt → Ứng dụng đã kết nối → Google Workspace"),
                " (Gmail, Docs, Drive, Keep, Tasks, Lịch)."
              ),
              h(
                "div",
                { className: "b04-gate-card" },
                h("strong", null, "Cổng B (18+ · Google AI Pro): "),
                "Mở ",
                h("strong", null, "Google Docs"),
                " → bấm ngôi sao ",
                h("strong", null, "Hỏi Gemini"),
                " góc trên phải (học sinh <18 tuổi làm cùng phụ huynh)."
              )
            )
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
                setTimeout(() => document.getElementById("b04-chude")?.focus(), 40);
              }
            },
            "Xong chọn nguồn → Sang Bước 2: Phác sườn S–C–Q"
          )
        )
      );
    } else {
      blocks.push(
        h(
          "div",
          { className: "b04-phase-bar" + (step1Done ? "" : " is-pending") },
          h("span", { className: "b04-phase-status" }, step1Done ? "✓ Bước 1: Đã chọn nguồn & cổng kết nối" : "○ Bước 1: Chọn nguồn / Cổng kết nối"),
          h(
            "button",
            {
              type: "button",
              className: "b04-mini-btn",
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
      activeCoachRefs = buildB04CoachRow(getB04CoachState(2));
      blocks.push(
        h(
          "div",
          { className: "b04-card" },
          h("span", { className: "b04-eyebrow" }, "Bước 2/3 · Mình nghĩ trước"),
          h("h2", { style: "font-size:19px;font-weight:800;margin:2px 0 0;" }, "Phác sườn S – C – Q trước khi gọi AI"),
          activeCoachRefs.row,
          h(
            "div",
            { className: "b04-field-group" },
            h("label", { className: "b04-label", for: "b04-chude" }, "0. Tên Đồ án / Dự án bạn đang làm:"),
            h("input", {
              type: "text",
              id: "b04-chude",
              className: "b04-input",
              maxlength: MAX_TEXT_LEN,
              placeholder: "VD: Cẩm nang chọn phần mềm bán hàng, hoặc Dự án phim ngắn 20/11",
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
            { className: "b04-field-group" },
            h("label", { className: "b04-label", for: "b04-scq-s" }, "1. Hoàn cảnh (Situation):"),
            h("textarea", {
              id: "b04-scq-s",
              className: "b04-textarea",
              rows: 2,
              maxlength: MAX_TEXT_LEN,
              placeholder: "VD: Cần soạn cẩm nang 6 trang cho đội sự kiện từ các tài liệu hiện có.",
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
            { className: "b04-field-group" },
            h("label", { className: "b04-label", for: "b04-scq-c" }, "2. Cái khó (Complication):"),
            h("textarea", {
              id: "b04-scq-c",
              className: "b04-textarea",
              rows: 2,
              maxlength: MAX_TEXT_LEN,
              placeholder: "VD: Tài liệu nằm rải giữa nhiều tệp và chưa rõ chỗ nào đang ghi khác nhau.",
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
            { className: "b04-field-group" },
            h("label", { className: "b04-label", for: "b04-scq-q" }, "3. Câu hỏi cần trợ lý đối chiếu (Question):"),
            h("textarea", {
              id: "b04-scq-q",
              className: "b04-textarea",
              rows: 2,
              maxlength: MAX_TEXT_LEN,
              placeholder: "VD: Chỗ nào lệch giữa các tệp thì liệt kê giữ [?] và nháp giúp 1 trang mẫu.",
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
            { className: "b04-field-group" },
            h("label", { className: "b04-label", for: "b04-tep" }, "4. Tên nguồn / các tệp bạn chỉ định:"),
            h("input", {
              type: "text",
              id: "b04-tep",
              className: "b04-input",
              maxlength: MAX_TEXT_LEN,
              placeholder: "VD: Tờ Đúc Kết Bài 2 + Thẻ Dẫn Chứng Bài 3; hoặc Hồ sơ mẫu 01",
              value: state.tepChiDinh,
              onInput: (e) => {
                state.tepChiDinh = e.target.value;
                markDirtyIfCopied();
                refreshPocketBox();
                saveState();
                refreshLiveIndicators();
              }
            })
          ),
          h(
            "div",
            { className: "b04-field-group" },
            h("label", { className: "b04-label", for: "b04-suon" }, "5. Sườn 6–10 trang dự kiến do bạn tự phác trước:"),
            h("textarea", {
              id: "b04-suon",
              className: "b04-textarea",
              rows: 2,
              maxlength: MAX_TEXT_LEN,
              placeholder: "VD: Trang 1: Bìa & Lỗi hay gặp · Trang 2: Lịch tiền sản xuất · Trang 3: Lịch đăng ảnh...",
              value: state.suonDuKien,
              onInput: (e) => {
                state.suonDuKien = e.target.value;
                markDirtyIfCopied();
                refreshPocketBox();
                saveState();
                refreshLiveIndicators();
              }
            })
          ),
          h(
            "details",
            { className: "b04-compact-details" },
            h("summary", null, `📌 Xem câu lệnh bỏ túi theo ${TAB_LABELS[curTab] || "Tab đang chọn"} ▸`),
            h("div", { id: "b04-pocket-prompt-text", style: "white-space:pre-wrap;color:var(--ink-secondary);line-height:1.5;" }, buildPocketPromptText())
          ),
          h(
            "button",
            {
              type: "button",
              className: "btn-tactile",
              style: "width:100%;justify-content:center;",
              onClick: () => {
                if (!isStep2FieldsComplete(state)) {
                  showToast("Hãy điền đủ 6 ô phác sườn trước khi sang Bước 3 nhé.");
                  focusFirstIncompleteWorkshopField();
                  return;
                }
                workshopPhase = 3;
                render();
                setTimeout(() => document.getElementById("b04-page-0-title")?.focus(), 40);
              }
            },
            "Xong phác sườn → Sang Bước 3: Kịch bản & Kiểm cuối"
          )
        )
      );
    } else if (curPhase === 3) {
      blocks.push(
        h(
          "div",
          { className: "b04-phase-bar" + (hasStep2 ? "" : " is-pending") },
          h("span", { className: "b04-phase-status" }, hasStep2 ? "✓ Bước 2: Đã phác sườn S – C – Q" : "✏️ Bước 2: Chưa điền đủ 6 ô phác sườn"),
          h(
            "button",
            {
              type: "button",
              className: "b04-mini-btn",
              onClick: () => {
                workshopPhase = 2;
                render();
              }
            },
            "Sửa phác sườn ▾"
          )
        )
      );
    }

    if (curPhase === 3) {
      activeCoachRefs = buildB04CoachRow(getB04CoachState(3));
      blocks.push(
        h(
          "div",
          { className: "b04-card" },
          h("span", { className: "b04-eyebrow" }, "Bước 3/3 · Kịch bản & Kiểm cuối"),
          h("h2", { style: "font-size:19px;font-weight:800;margin:2px 0 0;" }, "Ghi tối thiểu 1 trang kịch bản & Dấu vết kiểm cuối"),
          activeCoachRefs.row,
          h(
            "details",
            { className: "b04-compact-details", style: "margin-top:0;" },
            h("summary", null, "💡 Xem đủ 4 mẫu nghiệm thu Đạt / Chưa đạt ▸"),
            h(
              "ul",
              { style: "margin:0 0 0 18px;padding:0;line-height:1.5;color:var(--ink-secondary);" },
              ...(DATA.workedExamples || []).map((ex) =>
                h("li", { style: "margin-bottom:8px;" }, h("strong", null, ex.title + ": "), h("div", { style: "white-space:pre-wrap;margin-top:2px;" }, ex.body))
              )
            )
          ),
          h(
            "div",
            { className: "b04-page-list" },
            ...(state.scriptPages || []).map((pg, idx) =>
              h(
                "div",
                { className: "b04-page-card" },
                h(
                  "div",
                  { className: "b04-page-head" },
                  h("strong", { style: "font-size:14.5px;" }, `Trang kịch bản #${idx + 1} (bàn giao Bài 05)`),
                  state.scriptPages.length > 1
                    ? h(
                        "button",
                        {
                          type: "button",
                          className: "btn-secondary",
                          style: "padding:4px 10px;min-height:30px;font-size:12.5px;",
                          onClick: () => {
                            const hasPgContent = Boolean(pg.title.trim() || pg.narration.trim() || pg.sceneDesc.trim() || pg.citation.trim());
                            if (hasPgContent && !confirm(`Trang kịch bản #${idx + 1} đang có nội dung bạn đã viết. Bạn có chắc muốn xóa trang này?`)) return;
                            invalidateCopyState();
                            state.scriptPages.splice(idx, 1);
                            saveState();
                            render();
                          }
                        },
                        "✕ Xóa trang"
                      )
                    : null
                ),
                h(
                  "div",
                  { className: "b04-page-grid" },
                  h(
                    "div",
                    null,
                    h("label", { className: "b04-label", for: `b04-page-${idx}-title` }, "1. Tiêu đề trang:"),
                    h("textarea", {
                      id: `b04-page-${idx}-title`,
                      className: "b04-textarea",
                      rows: 2,
                      maxlength: MAX_TEXT_LEN,
                      placeholder: "VD: Trang 3/6 — Lịch đăng ảnh giới thiệu & Trailer chuẩn",
                      value: pg.title,
                      onInput: (e) => {
                        state.scriptPages[idx].title = e.target.value;
                        markDirtyIfCopied();
                        saveState();
                        refreshLiveIndicators();
                      }
                    })
                  ),
                  h(
                    "div",
                    null,
                    h("label", { className: "b04-label", for: `b04-page-${idx}-narr` }, "2. Lời dẫn:"),
                    h("textarea", {
                      id: `b04-page-${idx}-narr`,
                      className: "b04-textarea",
                      rows: 2,
                      maxlength: MAX_TEXT_LEN,
                      placeholder: "VD: Ảnh giới thiệu đăng ngày 06/11 và phim giới thiệu lên ngày 08/11.",
                      value: pg.narration,
                      onInput: (e) => {
                        state.scriptPages[idx].narration = e.target.value;
                        markDirtyIfCopied();
                        saveState();
                        refreshLiveIndicators();
                      }
                    })
                  ),
                  h(
                    "div",
                    null,
                    h("label", { className: "b04-label", for: `b04-page-${idx}-scene` }, "3. Mô tả cảnh minh họa (cho Bài 05):"),
                    h("textarea", {
                      id: `b04-page-${idx}-scene`,
                      className: "b04-textarea",
                      rows: 2,
                      maxlength: MAX_TEXT_LEN,
                      placeholder: "VD: Nhân vật cầm hai tờ lịch đặt cạnh nhau: tờ 01/11 gạch nhẹ, tờ 06/11 đóng dấu rõ.",
                      value: pg.sceneDesc,
                      onInput: (e) => {
                        state.scriptPages[idx].sceneDesc = e.target.value;
                        markDirtyIfCopied();
                        saveState();
                        refreshLiveIndicators();
                      }
                    })
                  ),
                  h(
                    "div",
                    null,
                    h("label", { className: "b04-label", for: `b04-page-${idx}-cite` }, "4. Căn cứ trích dẫn:"),
                    h("textarea", {
                      id: `b04-page-${idx}-cite`,
                      className: "b04-textarea",
                      rows: 2,
                      maxlength: MAX_TEXT_LEN,
                      placeholder: "VD: Bảng lịch truyền thông 1B & Xác nhận Gmail nhóm trưởng truyền thông.",
                      value: pg.citation,
                      onInput: (e) => {
                        state.scriptPages[idx].citation = e.target.value;
                        markDirtyIfCopied();
                        saveState();
                        refreshLiveIndicators();
                      }
                    })
                  )
                )
              )
            )
          ),
          state.scriptPages.length < 10
            ? h(
                "button",
                {
                  type: "button",
                  className: "btn-secondary",
                  style: "margin-bottom:14px;font-size:13px;",
                  onClick: () => {
                    if (state.scriptPages.length < 10) {
                      invalidateCopyState();
                      state.scriptPages.push(emptyScriptPage());
                      saveState();
                      render();
                    }
                  }
                },
                `+ Thêm trang (${state.scriptPages.length}/10)`
              )
            : null,
          h(
            "div",
            { className: "b04-evidence-box" },
            h(
              "div",
              { className: "b04-ev-head" },
              h("strong", { style: "font-size:15px;" }, "📌 Kiểm cuối & Xác nhận dữ kiện"),
              h(
                "div",
                { className: "b04-ev-mode-pills", role: "group", "aria-label": "Chọn kết quả tự kiểm tệp gốc" },
                h(
                  "button",
                  {
                    type: "button",
                    className: "b04-ev-pill" + (state.checkMode === "phat-hien-lech" ? " active-fix" : ""),
                    "aria-pressed": String(state.checkMode === "phat-hien-lech"),
                    onClick: () => {
                      invalidateCopyState();
                      state.checkMode = "phat-hien-lech";
                      saveState();
                      render();
                    }
                  },
                  "Phát hiện điểm lệch dữ kiện & đã xác nhận sửa"
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: "b04-ev-pill" + (state.checkMode === "khop-sach" ? " active-solid" : ""),
                    "aria-pressed": String(state.checkMode === "khop-sach"),
                    onClick: () => {
                      invalidateCopyState();
                      state.checkMode = "khop-sach";
                      saveState();
                      render();
                    }
                  },
                  "Các tài liệu nguồn đã khớp sạch, đã xác nhận"
                )
              )
            ),
            h(
              "div",
              { className: "b04-field-group", style: "margin-bottom:10px;" },
              h("label", { className: "b04-label", for: "b04-check-before" }, "1. Dữ kiện gốc trước khi kiểm (không nhập tên thật/email):"),
              h("textarea", {
                id: "b04-check-before",
                className: "b04-textarea",
                rows: 2,
                maxlength: MAX_TEXT_LEN,
                placeholder: "VD: Ảnh giới thiệu 01/11 (1A) vs 06/11 (1B) — AI đang giữ dấu [?].",
                value: state.checkBefore,
                onInput: (e) => {
                  state.checkBefore = e.target.value;
                  markDirtyIfCopied();
                  saveState();
                  refreshLiveIndicators();
                }
              })
            ),
            h(
              "div",
              { className: "b04-field-group", style: "margin-bottom:10px;" },
              h("label", { className: "b04-label", for: "b04-check-confirmed" }, "2. Vai trò người thật đã xác nhận & dữ kiện vừa chốt:"),
              h("textarea", {
                id: "b04-check-confirmed",
                className: "b04-textarea",
                rows: 2,
                maxlength: MAX_TEXT_LEN,
                placeholder: "VD: Nhóm trưởng truyền thông xác nhận qua Gmail ảnh đăng 06/11, phim đăng 08/11.",
                value: state.checkConfirmed,
                onInput: (e) => {
                  state.checkConfirmed = e.target.value;
                  markDirtyIfCopied();
                  saveState();
                  refreshLiveIndicators();
                }
              })
            ),
            h(
              "div",
              { className: "b04-field-group", style: "margin-bottom:0;" },
              h("label", { className: "b04-label", for: "b04-check-final" }, "3. Nội dung đã tự sửa chốt cuối cùng trên Google Docs:"),
              h("textarea", {
                id: "b04-check-final",
                className: "b04-textarea",
                rows: 2,
                maxlength: MAX_TEXT_LEN,
                placeholder: "VD: Sửa thẳng 06/11 và 08/11 vào Trang 3 Docs, xóa bảng [?] rồi tự bấm Chia sẻ.",
                value: state.checkFinal,
                onInput: (e) => {
                  state.checkFinal = e.target.value;
                  markDirtyIfCopied();
                  saveState();
                  refreshLiveIndicators();
                }
              })
            )
          ),
          h(
            "details",
            { className: "b04-compact-details" },
            h("summary", null, "⚠️ Lưu ý giới hạn Google Workspace (Comments & Lưu lịch) ▸"),
            h(
              "p",
              { style: "margin:0;color:var(--ink-secondary);line-height:1.5;" },
              "Kết nối ",
              h("strong", null, "Google Workspace"),
              " không đọc được bình luận (Comments) trong Google Docs và không mặc định dừng hỏi lại trước khi lưu lịch. Bạn bắt buộc tự mở tệp gốc kiểm ngày/tên, tự đọc bình luận của người thật trên Docs và tự bấm lưu lịch."
            )
          ),
          h(
            "div",
            { className: "b04-tutor-cta-box" },
            h(
              "button",
              {
                type: "button",
                id: "b04-copy-prompt-btn",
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
                  showToast(ok ? "Đã sao chép câu lệnh nhờ Gia sư AI rà hộ!" : "Hãy sao chép thủ công câu lệnh trong hộp bên dưới.");
                }
              },
              state.copiedTutorPrompt ? "✓ Đã chép câu lệnh nhờ Gia sư AI rà hộ (Bấm lại nếu vừa sửa)" : "📋 Sao chép câu lệnh nhờ Gia sư AI rà hộ"
            ),
            h(
              "p",
              { style: "font-size:13.2px;font-weight:700;margin:8px 0 0;color:var(--ink-secondary);line-height:1.45;" },
              "Dán vào khung chat Gemini đang mở (hoặc thanh bên Hỏi Gemini trong Google Docs)."
            ),
            manualPromptWrap
          )
        )
      );
    }

    return h("div", { className: "b04-container" }, ...blocks);
  }

  /* -------------------- TRANG 5 / 6: ĐÚC KẾT 4F -------------------- */
  function renderStep5() {
    const completeCount = (state.scriptPages || []).filter((p) => isScriptPageComplete(p)).length;
    const fields = [
      { id: "b04-f4-facts", key: "f4Facts", title: "1. Facts · Sự việc thực tế bạn vừa kiểm", ph: "Hôm nay bạn đã nối tài liệu nào, tự mở tệp gốc kiểm chỗ nào và hỏi ai xác nhận?" },
      { id: "b04-f4-feelings", key: "f4Feelings", title: "2. Feelings · Cảm nhận khi giữ dấu [?] và tự bấm nút cuối", ph: "Cảm giác khác gì giữa việc để máy đoán bừa cho nhanh với việc giữ dấu [?] chờ kiểm?" },
      { id: "b04-f4-findings", key: "f4Findings", title: "3. Findings · Nguyên tắc rút ra", ph: "Từ nay khi dùng Gemini nối Workspace, phần nào bạn giao máy và phần nào bạn giữ lại?" },
      { id: "b04-f4-future", key: "f4Future", title: "4. Future · Áp dụng trong 7 ngày tới", ph: "Công việc hoặc Đồ án nào tuần này bạn sẽ áp dụng quy trình 4 khâu này?" }
    ];

    return h(
      "div",
      { className: "b04-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b04-card" },
        h(
          "div",
          { style: "display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:8px;" },
          h(
            "div",
            null,
            h("span", { className: "b04-eyebrow" }, "Đúc kết 4F"),
            h("h1", { style: "font-size:20.5px;font-weight:800;margin:2px 0 0;" }, "Ghi lại bài học rút ra trước khi xuất Thẻ Đồ án")
          ),
          h("img", { className: "b04-sticker-inline", src: stickerPath("Sticker-05-Chong-Cam-Suy-Ngam.png"), alt: "Suy ngẫm 4F" })
        ),
        h(
          "div",
          { className: "b04-pin-summary" },
          h("strong", null, "📌 Bản nháp bạn vừa soạn ở Trang 4: "),
          `${state.chuDe.trim() || "(Chưa ghi tên Đồ án)"} · Đã hoàn thành ${completeCount} trang đủ 4 mục · Kiểm cuối: `,
          state.checkFinal.trim() ? state.checkFinal.trim() : "(Chưa ghi bản chốt cuối)"
        ),
        ...fields.map((f) =>
          h(
            "div",
            { className: "b04-field-group" },
            h("label", { className: "b04-label", for: f.id }, f.title),
            h("textarea", {
              id: f.id,
              className: "b04-textarea",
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
      )
    );
  }

  /* -------------------- TRANG 6 / 6: THẺ MẢNH GHÉP ĐỒ ÁN #4 + HỘP CLIP PHỤ B2B -------------------- */
  function renderB2BWidget() {
    const clip = DATA.b2bClipAdult || {};
    return h(
      "details",
      {
        id: "b04-extra-clip-details",
        className: "b04-science-details",
        style: "background:var(--surface);margin-top:14px;",
        open: b2bDetailsOpen,
        onToggle: (e) => {
          b2bDetailsOpen = Boolean(e.target.open);
        }
      },
      h("summary", null, `🎬 Clip mở rộng (${clip.durationLabel || "0:53"}): Bật/tắt công tắc tổng bảo mật & Nháp lịch nhắc sang Lịch Google ▾`),
      h(
        "div",
        { style: "margin-top:10px;" },
        renderClipPlayerStage(clip, "b2bSceneIndex", 2)
      )
    );
  }

  function renderStep6() {
    const cardText = buildCapstoneCardText();
    const manualBox = state.showManualCapstoneBox
      ? h(
          "div",
          { id: "b04-manual-capstone-wrap", style: "margin-top:10px;" },
          h("p", { className: "b04-hint", style: "color:var(--ink);font-weight:700;" }, "Nhấn giữ chọn Sao chép toàn bộ Thẻ Đồ Án dưới đây:"),
          h("textarea", {
            className: "b04-textarea",
            rows: 6,
            readonly: true,
            value: cardText,
            onClick: (e) => selectAllInTextarea(e.target)
          })
        )
      : null;

    return h(
      "div",
      { className: "b04-container" },
      renderStorageWarningBanner(),
      h(
        "div",
        { className: "b04-capstone-card" },
        h(
          "div",
          { style: "display:flex;align-items:center;justify-content:space-between;gap:14px;" },
          h(
            "div",
            null,
            h("span", { className: "b04-eyebrow" }, "Mảnh ghép Đồ án #4"),
            h("h1", { style: "font-size:20px;font-weight:800;margin:2px 0 4px;" }, "Thẻ Kịch Bản 6–10 Trang & Dấu vết Xác nhận (Mang sang Bài 05)")
          ),
          h("img", { className: "b04-sticker-avatar", src: stickerPath("Transparent-08-Hai-Tay-Gio-Like.png"), alt: "Hoàn thành Bài 04" })
        ),
        h(
          "div",
          { className: "b04-warn-banner", style: "margin-top:10px;margin-bottom:8px;" },
          "📄 ",
          h("strong", null, "Bàn giao sang Bài 05 (Vẽ bộ tranh đồng nhất): "),
          "Chép Thẻ bên dưới dán vào bản ",
          h("strong", null, "Google Docs"),
          " sạch đã chốt để làm nguyên liệu đầu vào cho Bài 05 và phần Hậu trường Đồ án cuối khóa."
        ),
        h("div", { className: "b04-pre-block" }, cardText),
        h(
          "div",
          { style: "display:flex;flex-wrap:wrap;gap:10px;" },
          h(
            "button",
            {
              type: "button",
              id: "b04-copy-capstone-btn",
              className: "btn-tactile",
              onClick: async () => {
                const ok = await copyTextWithFallback(cardText, () => {
                  state.showManualCapstoneBox = true;
                });
                state.copiedCapstoneCard = Boolean(ok);
                if (!ok) state.showManualCapstoneBox = true;
                saveState();
                render();
                showToast(ok ? "Đã sao chép Thẻ Kịch Bản 6–10 Trang!" : "Hãy sao chép văn bản trong hộp vừa mở.");
              }
            },
            state.copiedCapstoneCard
              ? "✓ Đã chép Thẻ Kịch Bản (Bấm lại nếu vừa sửa)"
              : "📋 Sao chép Thẻ Kịch Bản 6–10 Trang (Mang sang Bài 05)"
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
    if (blob.size > MAX_BACKUP_BYTES) {
      showToast("Dữ liệu sao lưu vượt quá giới hạn 2 MB — hãy rút gọn bớt nội dung trước khi xuất.");
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bai-04-tro-ly-workspace-bai-lam.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Đã tải tệp sao lưu bài làm Bài 04 (.json)");
  }

  function importJsonBackup(file) {
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) {
      showToast("Tệp vượt quá 2 MB — không phải tệp sao lưu hợp lệ.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        const validatedNext = validateStrictBackupPayload(parsed);
        const existing = loadStateFor("adult");
        if (hasAnyUserWork(state) || hasAnyUserWork(existing)) {
          if (!confirm("Bài đang làm hiện tại sẽ bị thay thế bằng dữ liệu trong tệp sao lưu. Bạn có chắc muốn tiếp tục?")) return;
        }
        stopStoryboardPlayback(true);
        exitTheaterIfActive();
        sbSubFrame = 0;
        state = validatedNext;
        state.stepIndex = Math.min(state.stepIndex, maxAllowedStep(state));
        saveState();
        location.hash = state.track ? "#/" + STEPS[state.stepIndex].id : "#/chon-hanh-trinh";
        render();
        showToast("Đã khôi phục bài làm từ tệp sao lưu!");
      } catch (err) {
        showToast("Tệp .json không đúng chuẩn sao lưu Bài 04 — giữ nguyên bài hiện tại.");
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
    (root || document).querySelectorAll("textarea.b04-textarea").forEach(fitTextareaHeight);
  }

  function syncRouteFromHash() {
    const hash = (location.hash || "").replace(/^#\/?/, "");
    if (!hash || hash === "chon-hanh-trinh") {
      state.track = "";
      return;
    }
    const idx = STEPS.findIndex((s) => s.id === hash);
    if (idx >= 0) {
      state.track = "adult";
      const allowed = maxAllowedStep(state);
      if (idx > allowed) {
        state.stepIndex = allowed;
        const allowedHash = "#/" + STEPS[allowed].id;
        if (location.hash !== allowedHash) {
          suppressHashChange = true;
          location.hash = allowedHash;
        }
        showToast(`🔒 Hãy hoàn thành xong “${STEPS[allowed]?.shortTitle || "bước hiện tại"}” trước khi mở Trang ${idx + 1} nhé!`);
      } else {
        state.stepIndex = idx;
      }
    }
  }

  const STEP_RENDERERS = {
    "video-chinh": renderStep1,
    "cong-tac": renderStep2,
    "ban-le": renderStep3,
    "xuong-viec-that": renderStep4,
    "duc-ket-4f": renderStep5,
    "the-do-an": renderStep6
  };

  function render() {
    const main = document.getElementById("stage-main");
    if (!main) return;
    updateChrome();
    if (!state.track) {
      main.replaceChildren(renderWelcome());
      return;
    }
    const stepId = STEPS[state.stepIndex]?.id || "video-chinh";
    const fn = STEP_RENDERERS[stepId] || renderStep1;
    main.replaceChildren(fn());
    fitAllTextareas(main);
    requestAnimationFrame(() => fitAllTextareas(main));
  }

  document.addEventListener("input", (ev) => {
    if (ev.target && ev.target.matches && ev.target.matches("textarea.b04-textarea")) fitTextareaHeight(ev.target);
    if (STEPS[state.stepIndex]?.id === "xuong-viec-that") updateChrome();
  });

  document.addEventListener("toggle", (ev) => {
    if (ev.target && ev.target.tagName === "DETAILS") fitAllTextareas(ev.target);
  }, true);

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && document.body.classList.contains("b04-theater-active")) {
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
        stopStoryboardPlayback(true);
        exitTheaterIfActive();
        sbSubFrame = 0;
        b2bDetailsOpen = false;
        delete memoryTrackStates.adult;
        try {
          localStorage.removeItem(storageKeyFor("adult"));
        } catch (e) {}
        state = defaultState();
        memoryTrackStates.adult = cloneState(state);
        location.hash = "#/chon-hanh-trinh";
        render();
        showToast("Đã xóa dữ liệu bài làm hiện tại.");
      }
    });
    syncRouteFromHash();
    render();
  });
})();
