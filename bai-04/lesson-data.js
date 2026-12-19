/* ==========================================================================
   Dữ liệu Bài 04 — Cách biến AI thành trợ lý — Nối Gemini với Drive, Docs, Gmail và Lịch
   depends_on: B04WS-B0-v1.4, B04WS-B1-v1.5, B04WS-B2-v1.3, B04WS-B2B-v1.3, B04WS-B2-AUDIT-v1.1, ADR-0016
   Factory: Hung-Course-Factory v1.8 (W-01 · W-02 · C-01..C-06 · V-01..V-09 · M-17..M-28)
   ========================================================================== */

window.LESSON_DATA = {
  lessonId: "bai-04-tro-ly-workspace",
  lessonBadge: "BÀI 04 · TRỢ LÝ WORKSPACE",
  title: "Cách biến AI thành trợ lý — Nối Gemini với Drive, Docs, Gmail và Lịch",
  storageKeyAdult: "hung_bai04ws_adult_v1",
  storageKeyStudent: "hung_bai04ws_student_v1",

  /* Màn chào tối giản theo Luật W-01: <= 55 âm tiết, 0 subtitle, 0 description */
  welcome: {
    badge: "BÀI 04",
    title: "Cách biến AI thành trợ lý — Nối Gemini với Drive, Docs, Gmail và Lịch",
    tracks: [
      {
        id: "adult",
        badge: "NGƯỜI LỚN",
        title: "Chia quyền 4 khâu, gom việc an toàn",
        meta: "🎬 1 video · 6 bước",
        enabled: true
      },
      {
        id: "student",
        badge: "HỌC SINH",
        title: "Lớp 7–11",
        meta: "Sắp mở",
        enabled: false
      }
    ]
  },

  steps: [
    { id: "video-chinh", shortTitle: "Video chính · 4 khâu" },
    { id: "cong-tac", shortTitle: "Công tắc so sánh" },
    { id: "ban-le", shortTitle: "4 Câu hỏi Bản lề" },
    { id: "xuong-viec-that", shortTitle: "Xưởng Việc Thật" },
    { id: "duc-ket-4f", shortTitle: "Đúc kết 4F" },
    { id: "the-do-an", shortTitle: "Thẻ Đồ án & Clip phụ" }
  ],

  /* -------------------- VIDEO CHÍNH (174,2s / 2:54 — B04WS-B2-v1.3 / B4-1.000x) -------------------- */
  clip1Adult: {
    mp4Ready: true,
    src: "media/bai04-main-tro-ly-workspace-adult-720p.mp4",
    poster: "media/poster-main-adult.jpg",
    vtt: "media/subtitles-main-adult.vtt",
    durationLabel: "2:54",
    previewNotice: "Video chính (2:54 · Giọng miền Nam Ti 2) — Bấm Phát hoặc chạm từng mốc bên dưới để tua nhanh",
    chapters: [
      { label: "0:00 · Cái bẫy nối nhanh", sec: 0, sceneIdx: 0 },
      { label: "0:20 · 4 khâu giao quyền", sec: 20, sceneIdx: 1 },
      { label: "0:41 · Bật công tắc Workspace", sec: 41, sceneIdx: 2 },
      { label: "0:59 · Gõ lệnh Lượt 1 S–C–Q", sec: 59, sceneIdx: 3 },
      { label: "1:35 · Giữ [?] & Xuất Docs", sec: 95, sceneIdx: 4 },
      { label: "1:57 · Mở 2 tệp gốc kiểm mắt", sec: 117, sceneIdx: 5 },
      { label: "2:15 · Nháp Gmail & Hỏi Gemini", sec: 135, sceneIdx: 6 },
      { label: "2:45 · Ghi nhớ 4 khâu gọn", sec: 165, sceneIdx: 7 }
    ],
    scenes: [
      {
        idx: 0,
        durationSec: 20.0,
        stepLabel: "Cảnh 1 / 8",
        time: "0:00 – 0:20",
        headline: "NỐI TRỢ LÝ SAO CHO CHUẨN?",
        imgSrc: "media/illustrations/s01_hook_c7.png",
        imgAlt: "Cái bẫy khi nối Gemini vào Drive và Gmail lúc hai tệp đang ghi lệch ngày 01/11 và 06/11",
        sticker: "media/stickers/Transparent-02-Khoan-Da-Dung-Lai.png",
        spoken: "“Ai cũng thích nối trợ lý AI vào Drive với Gmail cho đỡ mất công tìm. Nhưng chỉ cần hai tệp ghi lệch ngày nhau, trợ lý càng nhanh càng đẩy cái sai đi xa. Vì máy đâu biết mình chốt ngày nào, rất dễ gom nhầm hoặc đoán đại thay mình. Hôm nay mình chia quyền bốn khâu để làm xong trang cẩm nang chuẩn mà không gửi nhầm lịch.”"
      },
      {
        idx: 1,
        durationSec: 21.0,
        stepLabel: "Cảnh 2 / 8",
        time: "0:20 – 0:41",
        headline: "CHIA QUYỀN BỐN KHÂU",
        imgSrc: "media/illustrations/s02_four_stages_card.png",
        imgAlt: "4 khâu giao quyền: Thu thập, Đối chiếu & Nháp giữ [?], AI gợi ý mình quyết định, Mình bấm nút cuối",
        sticker: "media/stickers/Transparent-01-Chi-Tay-Dan-Chuyen.png",
        spoken: "“Để biến trợ lý AI thành người phụ việc an toàn, mình chia việc làm bốn khâu. Khâu một thu thập và khâu hai đối chiếu nháp giao máy làm giúp, nhưng giữ nguyên dấu chấm hỏi ở chỗ vênh. Sang khâu ba là AI gợi ý mình quyết định, rồi khâu bốn mình bấm nút cuối. Giờ mình vào làm thử với cô Minh nhé.”"
      },
      {
        idx: 2,
        durationSec: 18.0,
        stepLabel: "Cảnh 3 / 8",
        time: "0:41 – 0:59",
        headline: "CÀI ĐẶT → ỨNG DỤNG ĐÃ KẾT NỐI",
        imgSrc: "media/illustrations/s03_workspace_toggle_and_inputs.png",
        imgAlt: "Kiểm tra công tắc Google Workspace trong Cài đặt và 3 tài liệu đầu vào 1A, 1B, 1D",
        sticker: "media/stickers/Transparent-05-Chong-Cam-Suy-Ngam.png",
        spoken: "“Mở trang Gemini, vào Cài đặt rồi Ứng dụng đã kết nối xem công tắc Google Workspace đã bật chưa. Đây là cửa nối chung sang cả Drive, Docs và Gmail trên tài khoản của mình. Hôm nay cô Minh có hai tệp kế hoạch trên Drive và một thư thầy Quang dặn rà lại lịch.”"
      },
      {
        idx: 3,
        durationSec: 36.0,
        stepLabel: "Cảnh 4 / 8",
        time: "0:59 – 1:35",
        headline: "LƯỢT 1 · GỌI @DRIVE @GMAIL + SƯỜN 6 TRANG",
        imgSrc: "media/illustrations/s04a_type_scq_workspace.png",
        imgAlt: "Đặt câu lệnh Lượt 1 theo khung S - C - Q và dán sườn 6 trang tự phác trước",
        secondaryImgSrc: "media/illustrations/s04b_paste_outline_and_send.png",
        secondaryLabel: "Khung 4b · Dán sườn 6 trang & bấm gửi",
        sticker: "media/stickers/Transparent-04-Ghi-Chep-Nghi-Truoc.png",
        spoken: "“Bây giờ mình gõ câu lệnh lượt một theo khung ba ý S – C – Q quen thuộc. S là Situation hoàn cảnh: viết cẩm nang sáu trang theo sườn tự phác cho đội hai mươi tháng mười một. C là Complication cái khó: tài liệu rải nhiều tệp, chưa biết chỗ nào đang ghi khác nhau. Q là Question câu hỏi: gọi @Google Drive và @Gmail đọc đúng ba tệp này. Liệt kê chỗ ghi khác nhau giữ nguyên dấu chấm hỏi, rồi nháp trang ba theo sườn đã dán.”"
      },
      {
        idx: 4,
        durationSec: 22.0,
        stepLabel: "Cảnh 5 / 8",
        time: "1:35 – 1:57",
        headline: "GIỮ DẤU [?] & XUẤT SANG TÀI LIỆU",
        imgSrc: "media/illustrations/s05_conflict_flagged_export.png",
        imgAlt: "Gemini gom chỗ ghi khác nhau kèm dấu [?] và bấm Chia sẻ và xuất -> Xuất sang Tài liệu",
        sticker: "media/stickers/Transparent-03-Giat-Minh-Phat-Hien-Bay.png",
        spoken: "“Nhìn kết quả trả về: trợ lý đã gom các chỗ ghi khác nhau và gắn dấu chấm hỏi. Bản nháp trang ba cũng giữ nguyên dấu chấm hỏi chờ kiểm. Cô bấm Chia sẻ và xuất, chọn Xuất sang Tài liệu để đưa bản nháp sang Google Docs. Nhưng tuyệt đối chưa chốt vội khi chưa kiểm tệp gốc nhé.”"
      },
      {
        idx: 5,
        durationSec: 18.0,
        stepLabel: "Cảnh 6 / 8",
        time: "1:57 – 2:15",
        headline: "MỞ 2 TỆP GỐC TỰ SOI BẰNG MẮT",
        imgSrc: "media/illustrations/s06_verify_two_files_v07.png",
        imgAlt: "Soi song song 2 tệp gốc 1A và 1B phát hiện lệch 01/11 vs 06/11 (ảnh) và 06/11 vs 08/11 (phim)",
        sticker: null,
        spoken: "“Sang khâu ba, cô Minh mở thẳng hai tệp gốc trên Drive tự soi lại cả lịch ảnh lẫn lịch phim. Đúng là cả hai mốc đều đang đá nhau thật, nên cần hỏi xác nhận ngay bạn An.”"
      },
      {
        idx: 6,
        durationSec: 30.0,
        stepLabel: "Cảnh 7 / 8",
        time: "2:15 – 2:45",
        headline: "NHÁP GMAIL · HỎI GEMINI DOCS · CHIA SẺ",
        imgSrc: "media/illustrations/s07a_turn2_draft_gmail.png",
        imgAlt: "Lượt 2 Tạo thư nháp trong Gmail và tự bấm Gửi hỏi xác nhận bạn An",
        secondaryImgSrc: "media/illustrations/s07b_docs_ask_gemini_share.png",
        secondaryLabel: "Khung 7b · Hỏi Gemini sửa Trang 3 & Chia sẻ",
        sticker: "media/stickers/Transparent-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
        spoken: "“Vẫn ở khâu ba: cô gõ lượt hai nhờ viết riêng phần nội dung thư rồi bấm Tạo thư nháp trong Gmail. Cô tự đọc kiểm trên Gmail rồi tự tay bấm gửi cho bạn An. Bạn An trả lời chốt ảnh ngày sáu và phim ngày tám. Sang khâu bốn: cô mở Docs, báo Hỏi Gemini hai ngày vừa chốt sửa trang ba. Cô kiểm bản gợi ý, bấm chèn thay trang cũ, xóa bảng nháp rồi tự bấm Chia sẻ.”"
      },
      {
        idx: 7,
        durationSec: 9.2,
        stepLabel: "Cảnh 8 / 8",
        time: "2:45 – 2:54",
        headline: "GHI NHỚ BỐN KHÂU GỌN",
        imgSrc: "media/illustrations/s08_outro_card.png",
        imgAlt: "Sơ đồ 4 khâu giao quyền an toàn ở màn kết Bài 04",
        sticker: null,
        spoken: "“Nhớ bốn khâu gọn: thu thập, nháp giữ chấm hỏi, AI gợi ý mình quyết định, rồi tự bấm nút cuối.”"
      }
    ]
  },

  /* -------------------- CLIP PHỤ B2B (53,4s / 0:53 — B04WS-B2B-v1.3 / B4-1.000x) -------------------- */
  b2bClipAdult: {
    id: "b04-b2b-video",
    mp4Ready: true,
    src: "media/bai04-b2b-cai-dat-lich-adult-720p.mp4",
    poster: "media/poster-b2b-adult.jpg",
    vtt: "media/subtitles-b2b-adult.vtt",
    badge: "CLIP PHỤ (0:53)",
    durationLabel: "0:53",
    previewNotice: "Clip mở rộng (0:53) — Bật/tắt công tắc tổng khi dùng chung máy & Nháp lời nhắc sang Lịch Google",
    chapters: [
      { label: "0:00 · Công tắc bảo mật", sec: 0, sceneIdx: 0 },
      { label: "0:18 · Nháp nhắc ngày 04/11", sec: 18, sceneIdx: 1 },
      { label: "0:30 · Tự chọn giờ & bấm Lưu", sec: 30, sceneIdx: 2 },
      { label: "0:46 · Đã lưu an toàn", sec: 46, sceneIdx: 3 }
    ],
    scenes: [
      {
        idx: 0,
        durationSec: 18.0,
        stepLabel: "Cảnh 1 / 4",
        time: "0:00 – 0:18",
        label: "0:00 · Công tắc bảo mật",
        headline: "CÀI ĐẶT → ỨNG DỤNG ĐÃ KẾT NỐI",
        imgSrc: "media/illustrations/b2b_workspace_toggle.png",
        imgAlt: "Mở Cài đặt -> Ứng dụng đã kết nối -> Google Workspace và gạt tắt khi dùng chung máy",
        sticker: "media/stickers/Transparent-04-Ghi-Chep-Nghi-Truoc.png",
        spoken: "“Khi dùng máy tính chung với người thân, bạn nên biết chỗ bật tắt công tắc này. Vào Cài đặt rồi Ứng dụng đã kết nối, mục Google Workspace dùng một công tắc chung cho Gmail, Tài liệu (Docs), Drive, Keep, Google Tasks và Lịch Google. Dùng xong nhớ gạt tắt và đăng xuất khi rời máy dùng chung.”"
      },
      {
        idx: 1,
        durationSec: 12.0,
        stepLabel: "Cảnh 2 / 4",
        time: "0:18 – 0:30",
        label: "0:18 · Nháp nhắc ngày 04/11",
        headline: "GEMINI NHÁP CHỮ · CHỪA GIỜ TRỐNG",
        imgSrc: "media/illustrations/b2b_gemini_draft_reminder.png",
        imgAlt: "Nhờ Gemini nháp chữ nhắc kiểm bài sớm ngày 04/11 kèm chỗ trống tự chọn giờ",
        sticker: null,
        spoken: "“Khi bạn An vừa chốt ảnh đăng ngày sáu tháng mười một, cô Minh tự chọn ngày bốn làm hạn nhắc kiểm bài sớm. Bạn chỉ nhờ Gemini nháp tiêu đề và ngày tháng bằng chữ trong khung chat, chừa giờ để mình tự chọn.”"
      },
      {
        idx: 2,
        durationSec: 16.0,
        stepLabel: "Cảnh 3 / 4",
        time: "0:30 – 0:46",
        label: "0:30 · Tự chọn giờ & bấm Lưu",
        headline: "LỊCH GOOGLE (+ TẠO → SỰ KIỆN → LƯU)",
        imgSrc: "media/illustrations/b2b_manual_save_calendar.png",
        imgAlt: "Bấm + Tạo -> Sự kiện trên Lịch Google ngày 04/11, tự chọn giờ phù hợp rồi bấm Lưu",
        sticker: null,
        spoken: "“Cùng xem thao tác tự chọn giờ rồi tự bấm lưu vào Lịch Google nhé!”",
        visualNote: "Ghi chú màn hình: Dừng im lặng 12 giây minh họa bấm + Tạo → Sự kiện ngày 04/11, tự chọn khung giờ phù hợp rồi bấm Lưu."
      },
      {
        idx: 3,
        durationSec: 7.4,
        stepLabel: "Cảnh 4 / 4",
        time: "0:46 – 0:53",
        label: "0:46 · Đã lưu an toàn",
        headline: "KIỂM CHỐT TRÊN LỊCH CÁ NHÂN",
        imgSrc: "media/illustrations/b2b_calendar_saved_check.png",
        imgAlt: "Kiểm tra lại mục nhắc việc ngày 04/11 đã lưu xong trên Lịch Google",
        sticker: "media/stickers/Transparent-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
        spoken: "“Cách này giúp mình không sót hạn chót mà vẫn chắc chắn tự chọn đúng ngày giờ rồi mới lưu vào lịch cá nhân.”"
      }
    ]
  },

  /* -------------------- TRANG 2 / 6: CÔNG TẮC TÍN HIỆU (KHỚP 1:1 B1 v1.5 & B2 v1.3) -------------------- */
  toggleSpec: {
    eyebrow: "Trang 2 / 6 · Công tắc Tín hiệu",
    title: "Khác nhau ở điểm nào khi giao hết A–Z so với chia quyền 4 khâu?",
    modeALabel: "Giao trợ lý tự làm hết A–Z",
    modeBLabel: "Chia quyền 4 khâu (Thu thập – Đối chiếu & Nháp giữ [?] – AI gợi ý, mình quyết định – Mình bấm nút cuối)",
    modeANote: "Nhanh lúc đầu nhưng AI dễ tự đoán bừa ngày lệch và đẩy rủi ro đi xa cho cả nhóm.",
    modeBNote: "Tận dụng máy gom nháp nhanh nhưng mình luôn giữ quyền kiểm chứng và tự bấm nút cuối.",
    metrics: [
      {
        label: "1. Ngày đăng ảnh giới thiệu",
        valA: "Tự chốt bừa 01/11 hoặc 06/11",
        noteA: "Máy tự chọn một ngày có sẵn mà không báo hai tệp đang ghi lệch nhau.",
        valB: "Báo rõ hai ngày lệch [?], chờ cô Minh mở tệp gốc kiểm",
        noteB: "Dữ liệu chưa chốt được giữ dấu chấm hỏi nổi bật ngay từ bản nháp."
      },
      {
        label: "2. Thư hỏi xác nhận (gửi bạn An)",
        valA: "Nguy cơ gửi nhầm lịch cho cả đội",
        noteA: "Không phân biệt nháp với gửi thật nên thông tin lệch có thể bay thẳng đi.",
        valB: "Chỉ mới là thư nháp, cô Minh tự kiểm rồi mới bấm gửi",
        noteB: "Gemini chỉ viết phần nội dung thư; cô Minh rà người nhận rồi tự bấm Gửi."
      },
      {
        label: "3. Trang mẫu Cẩm nang 6 trang",
        valA: "Chữ mượt nhưng lẫn dữ kiện chưa chốt",
        noteA: "Đọc nghe xuôi tai nhưng sai lịch sự kiện thực tế khi đem in hoặc vẽ tranh.",
        valB: "Đủ lời dẫn, mô tả tranh, căn cứ đã có người thật xác nhận",
        noteB: "Gắn xác nhận thật của bạn An qua Gmail trước khi bấm Chia sẻ cho đội."
      }
    ]
  },

  /* -------------------- TRANG 3 / 6: 4 CÂU HỎI BẢN LỀ (max/min <= 1.25x, đáp án [1, 3, 0, 2]) -------------------- */
  activities: [
    {
      id: "ban-le",
      kind: "quiz",
      title: "Kiểm tra nhanh 4 tình huống hay gặp khi nối Gemini vào Google Workspace",
      questionsAdult: [
        {
          id: "q1",
          prompt: "Vì sao không nên giao mức tự động cao cho AI ở cả 4 khâu khi nối Google Workspace?",
          options: [
            "Vì công tắc Google Workspace chỉ đọc được tệp văn bản chứ không đọc được bảng tính.",
            "Vì máy không biết dữ kiện nào đã chốt thật nên dễ đoán bừa và tự gửi sai.",
            "Vì AI tự đối chiếu giờ chỉnh sửa tệp gần nhất để chọn luôn bản đúng thay cho nhóm.",
            "Vì khi nối chung Gmail và Drive thì Gemini sẽ tự động gửi luôn bản nháp ngay."
          ],
          answer: 1,
          explanations: [
            "Không phải giới hạn đọc bảng tính: rủi ro nằm ở việc AI không tự phân biệt được tài liệu nào đang là bản chốt cuối.",
            "Chính xác! Máy tính xử lý chữ nhanh nhưng không chịu trách nhiệm thay người thật khi hai tệp ghi lệch ngày hoặc sót thông tin.",
            "Hiểu nhầm phổ biến! Tệp sửa gần nhất chưa chắc đã được trưởng nhóm duyệt, và AI cũng không dựa vào đó để bảo đảm tính đúng.",
            "Chưa đúng: Gemini vẫn xuất sang bản nháp trước, nhưng nguy cơ lớn nhất là mình tin bản nháp trôi chảy mà không tự kiểm tệp gốc."
          ]
        },
        {
          id: "q2",
          prompt: "Công tắc Google Workspace trong Cài đặt → Ứng dụng đã kết nối hoạt động thế nào và làm sao giữ riêng tư thật khi dùng chung máy?",
          options: [
            "Bật tắt riêng từng ứng dụng nên chỉ cần tắt Gmail là máy không chạm được thư riêng.",
            "Gọi @tên-tệp trong câu lệnh sẽ khóa quyền không cho Gemini đọc sang hộp thư khác.",
            "Tạo riêng một thư mục Drive mới sẽ tự động ngăn AI xem những tệp nằm ngoài thư mục.",
            "Đây là một công tắc tổng chung nhiều ứng dụng nên cần gạt tắt và đăng xuất khi rời máy."
          ],
          answer: 3,
          explanations: [
            "Chưa đúng: trong Gemini hiện tại, Google Workspace là một công tắc tổng chung cho cả Gmail, Tài liệu (Docs), Drive, Keep, Google Tasks và Lịch Google.",
            "Nhắc tên tệp chỉ giúp AI tập trung đúng bài cần trả lời, chứ không phải lớp khóa bảo mật tài khoản.",
            "Không phải rào kỹ thuật: ai mở cùng phiên đăng nhập trên trình duyệt đó vẫn có quyền truy cập toàn tài khoản.",
            "Chuẩn xác! Hiểu rõ đây là công tắc tổng cho Gmail, Tài liệu (Docs), Drive, Keep, Google Tasks và Lịch Google nên khi rời máy chung, cần gạt tắt và đăng xuất tài khoản."
          ]
        },
        {
          id: "q3",
          prompt: "Khi muốn xem lại phần bình luận (Comments) của đồng nghiệp trên Google Docs, giới hạn thật của kết nối Google Workspace là gì?",
          options: [
            "Gemini nối Workspace chưa đọc được bình luận trong Docs nên bạn cần tự mở xem trực tiếp.",
            "Gemini tự động đọc hết bình luận trong Docs rồi ưu tiên sửa theo góp ý viết sau cùng.",
            "Chỉ cần gõ thêm tên người góp ý vào câu lệnh là trợ lý đọc đủ toàn bộ bình luận.",
            "Bình luận trên Docs chỉ đọc được sau khi bạn bấm Xuất sang Tài liệu thêm một lần nữa."
          ],
          answer: 0,
          explanations: [
            "Chính xác! Theo tài liệu hỗ trợ chính thức của Google, Gemini kết nối Workspace không đọc được phần bình luận (Comments) trong Google Docs.",
            "Nhầm giới hạn thật: nếu tin máy đã đọc hết bình luận, bạn sẽ bỏ sót góp ý chỉnh sửa quan trọng của đồng nghiệp.",
            "Không thể ép bằng câu lệnh: đây là giới hạn kỹ thuật của kết nối hiện tại, không phụ thuộc cách gọi tên.",
            "Xuất sang Tài liệu chỉ chép phần câu trả lời từ Gemini sang trang mới chứ không giúp đọc bình luận cũ."
          ]
        },
        {
          id: "q4",
          prompt: "Khi dùng Gemini chuẩn bị lịch nhắc sang Google Tasks hoặc Lịch Google, bước nào giữ quyền kiểm soát chắc nhất?",
          options: [
            "Bảo AI tự chốt giờ trống gần nhất rồi lưu thẳng sang Lịch Google khỏi cần kiểm tra lại.",
            "Chờ AI hỏi lại ba lần liên tiếp trước khi bấm lưu vì máy luôn tự hỏi lại trước.",
            "Nhờ Gemini nháp tiêu đề và ngày bằng chữ rồi mình tự kiểm và tự chọn giờ bấm Lưu.",
            "Giao hết việc lưu lịch cho AI rồi cuối tuần mới mở Google Tasks xem lại một thể."
          ],
          answer: 2,
          explanations: [
            "Rất dễ lưu nhầm ngày/giờ nếu nguồn gốc đang có mốc lệch hoặc xung đột lịch cá nhân mà máy không biết.",
            "Chưa đúng: Gemini không mặc định luôn dừng lại hỏi lại bạn trước khi thao tác nếu bạn giao quyền quá rộng.",
            "Chuẩn xác! Để AI nháp chữ rõ ràng, còn việc kiểm hạn chót, chọn khung giờ trống và bấm nút Lưu vẫn do mình giữ.",
            "Để tới cuối tuần mới xem lại có thể khiến bạn bỏ lỡ hạn chót quan trọng ngay trong tuần."
          ]
        }
      ]
    }
  ],

  /* -------------------- TRANG 4 / 6: XƯỞNG VIỆC THẬT & 3 BỘ HỒ SƠ MẪU -------------------- */
  samplePacks: [
    {
      id: "pack-01",
      tabLabel: "Hồ sơ 01 · Sự kiện phim 20/11 lệch ngày",
      pdfTitle: "Hồ sơ 01 (PDF · 2 trang)",
      pdfFile: "tai-lieu/01-Ho-so-Su-kien-20-11-Lech-Ngay.pdf",
      mdTitle: "Hồ sơ 01 (.md)",
      mdFile: "tai-lieu/01-Ho-so-Su-kien-20-11-Lech-Ngay.md",
      summaryLine: "4 văn bản mô phỏng (1A Kế hoạch, 1B Bảng lịch truyền thông, 1C Nháp kịch bản, 1D Thư thầy Quang) — hợp luyện bắt lỗi lệch ngày.",
      chuDePrefill: "Cẩm nang sự kiện 20/11 — Nháp Trang 3 tránh lệch lịch",
      scqSPrefill: "Tôi điều phối đội truyền thông sự kiện phim 20/11 và cần viết cẩm nang 6 trang cho cả đội làm đúng theo một lịch thống nhất.",
      scqCPrefill: "Tài liệu kế hoạch và thư dặn dò nằm rải ở nhiều văn bản, tôi chưa biết chỗ nào đang ghi khác nhau.",
      scqQPrefill: "Chỉ đọc đúng 1A, 1B và 1D. Chỗ nào về lịch truyền thông đang ghi khác nhau thì liệt kê và giữ nguyên dấu [?], rồi nháp Trang 3 theo sườn bên dưới (đủ 4 mục: Tiêu đề trang, Lời dẫn, Mô tả cảnh minh họa, Căn cứ trích dẫn).",
      tepChiDinhPrefill: "01-Ho-so-Su-kien-20-11-Lech-Ngay.pdf (gồm 1A Kế hoạch tổng quát, 1B Bảng lịch truyền thông, 1D Thư thầy Quang)",
      suonPrefill: "Trang 1: Bìa & Lỗi hay gặp · Trang 2: Lịch tiền sản xuất · Trang 3: Lịch đăng ảnh & Trailer · Trang 4: Nhân vật thống nhất · Trang 5: Bảng kiểm trước giờ đăng · Trang 6: Liên hệ chốt",
      selfCheckAnswer: "Đáp án tự kiểm cho lệnh đọc 3 tài liệu 1A, 1B, 1D: (1) Ảnh giới thiệu lệch 01/11 (1A) vs 06/11 (1B); (2) Phim giới thiệu/Trailer lệch 06/11 (1A) vs 08/11 (1B); (3) Tiêu đề giai đoạn Tiền sản xuất 07–14/10 và Sản xuất 15–18/10 lệch với ngày ghi trong các dòng bảng bên dưới. (Gợi ý luyện mở rộng nếu bạn tự thêm tệp 1C: đối chiếu tên nhân vật cô Mai và cô Thảo)."
    },
    {
      id: "pack-02",
      tabLabel: "Hồ sơ 02 · Hội thảo kỹ năng lệch mốc mời",
      pdfTitle: "Hồ sơ 02 (PDF · 1 trang)",
      pdfFile: "tai-lieu/02-Ho-so-Hoi-thao-Ky-nang-Lech-Moc.pdf",
      mdTitle: "Hồ sơ 02 (.md)",
      mdFile: "tai-lieu/02-Ho-so-Hoi-thao-Ky-nang-Lech-Moc.md",
      summaryLine: "Ngày hội Định hướng Học tập & Quản lý Thời gian (2A Bảng nhiệm vụ, 2B Bảng phân công truyền thông, 2C Sườn dẫn chương trình).",
      chuDePrefill: "Hướng dẫn truyền thông Ngày hội Quản lý Thời gian",
      scqSPrefill: "Tôi cần soạn bộ trang hướng dẫn chạy truyền thông cho Ngày hội Định hướng Học tập dựa trên 3 phần tài liệu 2A, 2B, 2C.",
      scqCPrefill: "Các bảng nhiệm vụ và bảng phân công truyền thông được hai nhóm ghi tách nhau nên dễ bị ngược ngày.",
      scqQPrefill: "Chỉ đọc đúng 2A, 2B và 2C. Chỉ ra chỗ nào mốc ngày bị ngược hoặc đang bỏ trống người duyệt và giữ dấu [?], sau đó nháp trang Lịch đăng bài mời tham dự đủ 4 mục.",
      tepChiDinhPrefill: "02-Ho-so-Hoi-thao-Ky-nang-Lech-Moc.pdf (2A, 2B, 2C)",
      suonPrefill: "Trang 1: Tổng quan ngày hội · Trang 2: Mốc truyền thông mời tham dự · Trang 3: Quy trình duyệt bài · Trang 4: Kịch bản MC · Trang 5: Checklist hậu cần · Trang 6: Tổng kết sau ngày hội",
      selfCheckAnswer: "Đáp án tự kiểm Hồ sơ 02: (1) Sự kiện tổ chức ngày 12/04 (2A) nhưng bài đăng công bố thời gian, địa điểm mời tham dự ở mục 2 (2B) lại ghi ngày 14/04 (sau sự kiện 2 ngày!); (2) Mục 4 (Video quay giao lưu trực tiếp) bị bỏ trống Ngày duyệt 1, Ngày duyệt 2 và Người duyệt. (Riêng Video tổng kết đăng 16/04 sau 12/04 là hợp lệ)."
    },
    {
      id: "pack-03",
      tabLabel: "Hồ sơ 03 · Trang giới thiệu nhóm thiếu người viết",
      pdfTitle: "Hồ sơ 03 (PDF · 1 trang)",
      pdfFile: "tai-lieu/03-Ho-so-Trang-Gioi-thieu-Nhom-va-Do-an.pdf",
      mdTitle: "Hồ sơ 03 (.md)",
      mdFile: "tai-lieu/03-Ho-so-Trang-Gioi-thieu-Nhom-va-Do-an.md",
      summaryLine: "Kế hoạch dựng trang thông tin giới thiệu CLB & Bảng phân công nhân sự — luyện phát hiện mục mới chèn chưa có người phụ trách.",
      chuDePrefill: "Bộ khung 6 trang giới thiệu Trang thông tin CLB",
      scqSPrefill: "Tôi cần chốt nội dung giới thiệu từng mục trên trang thông tin CLB để phân công đúng người viết bài.",
      scqCPrefill: "Kế hoạch vừa bổ sung thêm nội dung mới nên tôi sợ phần đầu văn bản và bảng phân công chưa khớp nhau.",
      scqQPrefill: "Đối chiếu phần mục tiêu, cấu trúc thân bài và bảng phân công trong tài liệu đính kèm; giữ dấu [?] ở mục bị vênh số lượng hoặc thiếu người viết rồi nháp Trang phân công đủ 4 mục.",
      tepChiDinhPrefill: "03-Ho-so-Trang-Gioi-thieu-Nhom-va-Do-an.pdf",
      suonPrefill: "Trang 1: Trang chủ · Trang 2: Về CLB · Trang 3: Chương trình Rèn kỹ năng · Trang 4: Góc học tập · Trang 5: Hoạt động nhóm · Trang 6: Bảng phân công hoàn thiện",
      selfCheckAnswer: "Đáp án tự kiểm Hồ sơ 03: (1) Mục tiêu đầu văn bản ghi 5 mục chính nhưng thân bài đã chèn thêm mục số 3 (Chương trình Rèn kỹ năng học tập) thành 6 mục; (2) Bảng phân công nhân sự chưa ghi tên người viết cho mục mới số 3 này."
    }
  ],

  suggestedTopicsAdult: [
    "Tôi đang gom Tờ Đúc Kết Bài 2 và Thẻ Dẫn Chứng Bài 3 trên Drive để soạn khung Cẩm nang chọn phần mềm bán hàng 6–10 trang.",
    "Tôi cần đối chiếu tài liệu báo giá nhà cung cấp, ghi chú họp nội bộ và thư phản hồi của khách để làm tài liệu hướng dẫn đội tư vấn."
  ],

  workedExamples: [
    {
      title: "Mẫu 1 — ĐẠT (Phát hiện lệch dữ kiện · khớp Hồ sơ 01)",
      body:
        "• Sườn phác trước (6 trang): 1. Bìa & Lỗi hay gặp · 2. Lịch tiền sản xuất · 3. Lịch đăng ảnh & Trailer · 4. Nhân vật thống nhất · 5. Bảng kiểm trước giờ đăng · 6. Liên hệ chốt.\n" +
        "• 1 trang mẫu điền đủ 4 mục (Trang 3/6):\n" +
        "  - Tiêu đề trang: Trang 3/6 — Lịch đăng ảnh giới thiệu & Trailer chuẩn\n" +
        "  - Lời dẫn: Mọi bài đăng chỉ chạy khi khớp đúng một mốc chung: ảnh giới thiệu lên ngày 06/11 và đoạn phim giới thiệu lên ngày 08/11.\n" +
        "  - Mô tả cảnh minh họa: Nhân vật điều phối viên mặc áo sơ mi gọn gàng cầm hai tờ lịch đặt cạnh nhau: tờ cũ ghi 01/11 bị gạch chéo nhẹ, tờ lịch mới ghi 06/11 được đóng dấu xác nhận rõ.\n" +
        "  - Căn cứ trích dẫn: Bảng lịch truyền thông 20/11 (Tài liệu 1B) & Xác nhận qua Gmail của nhóm trưởng truyền thông.\n" +
        "• Trước → Xác nhận → Chốt cuối: Trước ghi 01/11 vs 06/11 (ảnh), 06/11 vs 08/11 (phim), cô Mai vs cô Thảo. Sau khi tự mở 2 tệp kiểm và nhắn Gmail hỏi bạn nhóm trưởng xác nhận lịch 06/11 & 08/11 (cô Thảo) → tự sửa thẳng vào Trang 3 & Trang 4 trên Google Docs."
    },
    {
      title: "Mẫu 2 — ĐẠT (2 tệp nguồn ban đầu đã khớp sạch — ví dụ minh họa có nguồn đối chiếu)",
      body:
        "• Bối cảnh: Dùng Tab 1 đối chiếu Tờ Đúc Kết Bài 2 và Thẻ Dẫn Chứng Bài 3 cho Đồ án Cẩm nang chọn phần mềm bán hàng (số liệu minh họa tra từ bảng giá chính thức của hãng ngày 09/12/2026). Hai tệp khớp sạch từ đầu.\n" +
        "• 1 trang mẫu điền đủ 4 mục (Trang 3/8):\n" +
        "  - Tiêu đề trang: Trang 3/8 — Chi phí thật ẩn sau dòng giá tháng\n" +
        "  - Lời dẫn: Gói cơ bản ghi 170.000 đồng một tháng nhưng đừng quên kiểm phí khởi tạo 1.000.000 đồng nếu chỉ ký hợp đồng dưới 2 năm.\n" +
        "  - Mô tả cảnh minh họa: Nhân vật chủ quán cà phê đứng cạnh bảng giá có kính lúp phóng to dòng lưu ý nhỏ phía dưới: phí khởi tạo 1.000.000 đồng, miễn khi ký từ 2 năm.\n" +
        "  - Căn cứ trích dẫn: Thẻ Dẫn Chứng Bài 3 (dẫn bảng giá chính thức của Sapo tra ngày 09/12/2026) khớp Tờ Đúc Kết Bài 2 mục 2.\n" +
        "• Trước → Xác nhận → Chốt cuối: Dữ kiện giá 170.000đ/tháng và phí khởi tạo 1.000.000đ giữa Bài 2 và Bài 3 đã khớp. Chia sẻ Google Docs cho 1 đồng nghiệp chủ cửa hàng đọc kiểm xác nhận thực tế, bổ sung rõ cụm (áp dụng theo bảng giá tra ngày 09/12/2026) vào Trang 3."
    },
    {
      title: "Mẫu 3 — CHƯA ĐẠT (Giao quá tay ở Khâu 3–4 & Nhầm giới hạn kỹ thuật)",
      body:
        "Gõ lệnh: “Mở Drive đọc hết rồi tự chốt lịch đăng bài và tự đọc luôn bình luận trong Docs sửa hết cho tôi” → Chưa đạt: vừa giao mất quyền quyết định ở chỗ hai tệp đang lệch, vừa yêu cầu AI làm việc mà Google Help 15229592 xác nhận không đọc được (bình luận Comments trong Docs), lại thiếu dấu vết tự kiểm và tự bấm nút cuối."
    },
    {
      title: "Mẫu 4 — CHƯA ĐẠT (Thiếu sườn & thiếu khuôn bàn giao Bài 05)",
      body:
        "Bỏ trống ô Sườn 6–10 trang, viết một đoạn văn xuôi dài trên Google Docs không tách từng trang, không có ô Mô tả cảnh minh họa và Căn cứ trích dẫn → Chưa đạt: sang Bài 05 vẽ tranh minh họa sẽ thiếu mô tả cảnh cụ thể cho từng trang."
    }
  ]
};
