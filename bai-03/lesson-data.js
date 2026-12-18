/* ==========================================================================
   Dữ liệu Bài 03 — Săn nguồn chuẩn & vạch mặt bẫy SEO cùng Deep Research
   depends_on: B03DR-B0-v3.2, B03DR-B1-v2.2, B03DR-B2-v2.3, B03DR-B2B-v2.1, ADR-0015
   Factory: Hung-Course-Factory v1.9 (W-01 · W-02 · C-01..C-06 · V-01..V-09 · M-17..M-28)
   ========================================================================== */

window.LESSON_DATA = {
  lessonId: "bai-03-deep-research",
  lessonBadge: "BÀI 03 · DEEP RESEARCH",
  title: "Săn nguồn chuẩn & vạch mặt bẫy SEO cùng Deep Research",
  storageKeyAdult: "hung_bai03dr_adult_v1",
  storageKeyStudent: "hung_bai03dr_student_v1",

  /* Màn chào tối giản theo Luật W-01: <= 55 âm tiết, 0 subtitle, 0 description */
  welcome: {
    badge: "BÀI 03",
    title: "Săn nguồn chuẩn & vạch mặt bẫy SEO cùng Deep Research",
    tracks: [
      {
        id: "adult",
        badge: "NGƯỜI LỚN",
        title: "Soi nguồn mở, gạt bẫy bài bán hàng",
        meta: "🎬 2 video · 6 bước",
        enabled: true
      },
      {
        id: "student",
        badge: "HỌC SINH",
        title: "Lớp 7–11 · Tự soi tin trên mạng",
        meta: "🎬 2 video · 6 bước",
        enabled: true
      }
    ]
  },

  steps: [
    { id: "clip-1", shortTitle: "Clip 1 · Cơ chế SEO" },
    { id: "tram-doan", shortTitle: "Trạm đoán phá vây" },
    { id: "clip-2", shortTitle: "Clip 2 · Deep Research" },
    { id: "ban-le", shortTitle: "4 Câu hỏi Bản lề" },
    { id: "xuong-viec-that", shortTitle: "Xưởng Việc Thật" },
    { id: "duc-ket-4f", shortTitle: "Đúc kết 4F & Đồ án" }
  ],

  /* -------------------- CLIP 1 v3 (121,6s / 2:02 — Giọng Nam Ti 2, SERP Google thật, Sticker scaleX(-1)) -------------------- */
  clip1Adult: {
    mp4Ready: true,
    src: "media/bai03-clip1-seo-co-che-adult-720p.mp4",
    poster: "media/poster-clip1-adult.jpg",
    vtt: "media/subtitles-clip1-adult.vtt",
    durationLabel: "2:02",
    previewNotice: "Clip 1 (2:02) — Giải mã Quảng cáo & SEO trên Google thật + rủi ro khi hỏi AI câu ngắn",
    chapters: [
      { label: "0:00 · Top 1 Google ≠ Đúng", sec: 0, sceneIdx: 0 },
      { label: "0:22 · Ví dụ tìm trên Google", sec: 22.14, sceneIdx: 1 },
      { label: "0:45 · Nghề tối ưu SEO", sec: 44.975, sceneIdx: 2 },
      { label: "1:24 · Khi hỏi AI 1 câu ngắn", sec: 83.585, sceneIdx: 3 },
      { label: "1:48 · Tìm tin khoa học nhất", sec: 108.125, sceneIdx: 4 }
    ],
    scenes: [
      {
        idx: 0,
        durationSec: 22.14,
        stepLabel: "Cảnh 1 / 5",
        time: "0:00 – 0:22",
        headline: "TOP 1 GOOGLE ≠ ĐÚNG · VÌ SAO?",
        imgSrc: "media/illustrations/c1_s01_hook_search.png",
        imgAlt: "Hook Top 1 Google chưa chắc đã đúng và 2 cửa Quảng cáo hoặc SEO",
        sticker: "media/stickers/Transparent-01-Chi-Tay-Dan-Chuyen.png",
        spoken: "“Bài đứng top 1 Google chưa chắc đã đúng — vì sao? Nhiều khi bạn đã tự tìm trên mạng rồi, nhưng chuyện tốn tiền hay liên quan sức khỏe mà tin ngay thì dễ mắc bẫy. Vì kết quả đầu trang Google không đứng đó nhờ chính xác, mà nhờ hai cửa: mua quảng cáo, hoặc tối ưu để leo top gọi là SEO.”"
      },
      {
        idx: 1,
        durationSec: 22.84,
        stepLabel: "Cảnh 2 / 5",
        time: "0:22 – 0:45",
        headline: "VÍ DỤ TÌM TRÊN GOOGLE",
        imgSrc: "media/illustrations/c1_s02_ads_vs_organic.png",
        imgAlt: "Ảnh chụp tìm thật trên Google tách Kết Quả Được Tài Trợ và nhiều bài tự nhiên bên dưới",
        sticker: "media/stickers/Transparent-02-Khoan-Da-Dung-Lai.png",
        spoken: "“Thử gõ tìm câu: Viên uống tăng chiều cao tuổi dậy thì có hiệu quả không? Nhìn trang đầu hiện ra: nhóm trên cùng gắn chữ Được tài trợ là quảng cáo trả tiền. Nhưng nhìn xuống danh sách tự nhiên không mua quảng cáo bên dưới, mở thử vài bài đầu vẫn thấy có trang vừa khuyên sức khỏe vừa gắn nút đặt hàng ngay bên cạnh.”"
      },
      {
        idx: 2,
        durationSec: 38.61,
        stepLabel: "Cảnh 3 / 5",
        time: "0:45 – 1:24",
        headline: "NGUYÊN LÝ NGHỀ LÀM SEO",
        imgSrc: "media/illustrations/c1_s03_seo_principle.png",
        imgAlt: "Giải thích nghề làm SEO Search Engine Optimization Tối ưu hóa công cụ tìm kiếm qua 4 dấu hiệu",
        sticker: "media/stickers/Transparent-01-Chi-Tay-Dan-Chuyen.png",
        spoken: "“Tại sao không mua quảng cáo mà bài bán hàng vẫn đứng top? Vì phía sau có những người được trả tiền để tối ưu bài viết giúp leo hạng — kỹ thuật đó gọi là SEO, viết đầy đủ tiếng Anh là Search Engine Optimization, tức Tối ưu hóa công cụ tìm kiếm. Hiểu đơn giản là họ chỉnh từ khóa, đặt tiêu đề, dàn bài dễ đọc và kéo nhiều trang dẫn link trỏ về cho hợp cách chấm của Google. Khảo sát 7.392 câu tìm sản phẩm cho thấy bài xếp cao rất hay kèm link ăn hoa hồng, chứ vị trí cao không phải chứng nhận kiến thức đúng.”"
      },
      {
        idx: 3,
        durationSec: 24.54,
        stepLabel: "Cảnh 4 / 5",
        time: "1:24 – 1:48",
        headline: "KHI HỎI AI MỘT CÂU NGẮN",
        imgSrc: "media/illustrations/c1_s04_ai_short_query.png",
        imgAlt: "Cơ chế AI trả lời câu ngắn gộp văn bản làm giỏ hàng và nút mua biến mất",
        sticker: "media/stickers/Transparent-03-Giat-Minh-Phat-Hien-Bay.png",
        spoken: "“Còn khi bạn gõ một câu ngắn hỏi trợ lý AI thông thường thì sao? Hoặc máy tự trả lời từ điều đã học, hoặc máy tự tìm trên web rồi viết gộp lại. Nguy hiểm là máy vô tình lau sạch dấu vết bán hàng: giỏ hàng biến mất, câu văn nghe như chuyên gia. Không phải lúc nào hỏi ngắn cũng sai, nhưng càng thiếu bối cảnh càng dễ bị kéo theo phe đông.”"
      },
      {
        idx: 4,
        durationSec: 13.49,
        stepLabel: "Cảnh 5 / 5",
        time: "1:48 – 2:02",
        headline: "TÌM NGUỒN CHUẨN THẾ NÀO?",
        imgSrc: "media/illustrations/c1_s05_cliffhanger.png",
        imgAlt: "Câu hỏi chuyển tiếp tìm thông tin có cơ sở khoa học nhất",
        sticker: "media/stickers/Transparent-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
        spoken: "“Khi bài đứng đầu Google chưa chắc đã đúng, mà hỏi ngắn một câu cũng dễ gặp lời quảng cáo viết lại cho mượt. Vậy nếu muốn tìm được những thông tin có cơ sở khoa học nhất, mình cần làm thế nào?”"
      }
    ]
  },

  /* -------------------- CLIP 2 v4 (170,1s / 2:50 — Hook gọn 14s, Neon Medium + viên uống tăng chiều cao, Chỉnh kế hoạch, 3 nhóm lọc tin) -------------------- */
  clip2Adult: {
    mp4Ready: true,
    src: "media/bai03-clip2-deep-research-adult-720p.mp4",
    poster: "media/poster-clip2-adult.jpg",
    vtt: "media/subtitles-clip2-adult.vtt",
    durationLabel: "2:50",
    previewNotice: "Clip 2 (2:50) — Deep Research thật (Neon Medium), dặn 1 câu chỉnh kế hoạch, Đọc ngang Long Châu & chia 3 nhóm lọc tin",
    chapters: [
      { label: "0:00 · Deep Research trong Gemini", sec: 0, sceneIdx: 0 },
      { label: "0:15 · Bật Deep Research (Tư duy/Pro)", sec: 14.79, sceneIdx: 1 },
      { label: "0:29 · Đặt đề bài gọn S – C – Q", sec: 28.505, sceneIdx: 2 },
      { label: "0:53 · Chỉnh kế hoạch (dặn 1 câu)", sec: 52.523, sceneIdx: 3 },
      { label: "1:18 · Mở báo cáo & nguồn Long Châu", sec: 77.931, sceneIdx: 4 },
      { label: "1:41 · Đọc ngang Nhà thuốc Long Châu", sec: 101.058, sceneIdx: 5 },
      { label: "1:53 · PubMed & Dịch tiếng Việt", sec: 112.718, sceneIdx: 6 },
      { label: "2:15 · Bác sĩ nhi & chia 3 nhóm", sec: 134.792, sceneIdx: 7 },
      { label: "2:39 · Kết bài 3 bước", sec: 159.365, sceneIdx: 8 }
    ],
    scenes: [
      {
        idx: 0,
        stepLabel: "Cảnh 1 / 9",
        time: "0:00 – 0:15",
        headline: "DEEP RESEARCH TRONG GEMINI",
        imgSrc: "media/illustrations/c2_s01_lecture_intro.png",
        imgAlt: "Xem trước giao diện Deep Research thật cùng 3 bước ngắn và Sticker hướng dẫn",
        sticker: "media/stickers/Transparent-01-Chi-Tay-Dan-Chuyen.png",
        spoken: "“Đã tự tìm trên mạng mà vẫn rối, nhất là chuyện tốn tiền hay sức khỏe? Dùng Deep Research trong Gemini — trợ lý tự lên kế hoạch, tự đọc hàng chục trang rồi gom báo cáo kèm nguồn. Vào thử ngay nhé!”"
      },
      {
        idx: 1,
        stepLabel: "Cảnh 2 / 9",
        time: "0:15 – 0:29",
        headline: "MỞ DEEP RESEARCH TRÊN GEMINI",
        imgSrc: "media/illustrations/c2_s02_open_deep_research.png",
        imgAlt: "Bố cục gemini.google.com trên máy tính chọn Pro hoặc Tư duy (Neon Medium) và bật More tools -> Deep research",
        sticker: null,
        spoken: "“Vào Gemini trên máy tính, chọn mức Tư duy hoặc Pro để chạy sâu hơn. Bấm dấu cộng, vào Công cụ khác — tức More tools — rồi bật Deep research.”"
      },
      {
        idx: 2,
        stepLabel: "Cảnh 3 / 9",
        time: "0:29 – 0:53",
        headline: "ĐẶT ĐỀ BÀI GỌN S – C – Q",
        imgSrc: "media/illustrations/c2_s03_type_scq.png",
        imgAlt: "Gõ đề bài gọn 3 ý có cụm viên uống tăng chiều cao trên Neon Medium",
        sticker: null,
        spoken: "“Mình đặt đề bài thật gọn theo ba ý. Hoàn cảnh: con 13 tuổi khỏe mạnh, tôi đã tự tìm về viên uống tăng chiều cao nhưng bài nào cũng khen. Cái khó: hộp nào cũng đắt, khó phân biệt đâu là quảng cáo. Câu hỏi: tôi có nên mua không, khi nào mới cần bổ sung, và nên làm gì trước khi mua? Bấm gửi,”"
      },
      {
        idx: 3,
        stepLabel: "Cảnh 4 / 9",
        time: "0:53 – 1:18",
        headline: "CHỈNH KẾ HOẠCH (DẶN 1 CÂU)",
        imgSrc: "media/illustrations/c2_s04_edit_plan.png",
        imgAlt: "Bấm Chỉnh sửa kế hoạch dặn đúng 1 câu tách bài bán hàng lấy nghiên cứu độc lập",
        sticker: null,
        spoken: "“Gemini sẽ đưa ra kế hoạch nghiên cứu trước. Đừng bấm chạy vội — bấm Chỉnh sửa kế hoạch, rồi dặn đúng một câu ngắn: Tách riêng bài bán hàng ra, chỉ lấy nghiên cứu độc lập để kết luận cho tôi. Chỉ cần một câu dặn này để AI không vơ bài quảng cáo làm kết luận. Xong mới bấm Bắt đầu nghiên cứu và chờ vài phút.”"
      },
      {
        idx: 4,
        stepLabel: "Cảnh 5 / 9",
        time: "1:18 – 1:41",
        headline: "MỞ BÁO CÁO & SOI NGUỒN",
        imgSrc: "media/illustrations/c2_s05a_open_report.png",
        imgAlt: "Zoom phần kết luận không nên mua và danh sách nguồn thật có PubMed, Viện Dinh dưỡng và nhathuoclongchau.com.vn",
        sticker: null,
        spoken: "“Xong việc, bấm Open mở báo cáo bên khung phải. Ngay đầu báo cáo kết luận: trẻ 13 tuổi khỏe mạnh thì không nên mua. Nhưng đừng tin vội, kéo xuống danh sách nguồn để mình tự kiểm. Ngoài PubMed và Viện Dinh dưỡng, vẫn thấy xen vào trang Nhà thuốc Long Châu đang bán sản phẩm.”"
      },
      {
        idx: 5,
        stepLabel: "Cảnh 6 / 9",
        time: "1:41 – 1:53",
        headline: "ĐỌC NGANG TRA CHỦ TRANG",
        imgSrc: "media/illustrations/c2_s05b_lateral_tab.png",
        imgAlt: "Mở thẻ mới đọc ngang trang Nhà thuốc Long Châu có trong nguồn báo cáo",
        sticker: null,
        spoken: "“Mở thẻ mới đọc ngang chính trang đó: thấy niêm yết giá hơn 1 triệu đồng kèm nút Chọn mua. Người bán vẫn có thể nói đúng, nhưng mình không dùng làm căn cứ duy nhất.”"
      },
      {
        idx: 6,
        stepLabel: "Cảnh 7 / 9",
        time: "1:53 – 2:15",
        headline: "ĐỐI CHIẾU ĐOẠN GỐC PUBMED",
        imgSrc: "media/illustrations/c2_s06a_pubmed_v07.png",
        zoomImgSrc: "media/illustrations/c2_s06a_pubmed_crop_1to1.png",
        zoomImgLabel: "Ảnh cắt 1:1 đoạn gốc PubMed thật (PMID 17636098 · Winzenberg et al., 2007)",
        imgAlt: "Zoom đoạn gốc PubMed kèm hướng dẫn chuột phải Dịch sang tiếng Việt và hộp bản dịch",
        sticker: null,
        spoken: "“Mình mở sang đoạn gốc PubMed năm 2007 về bổ sung canxi. Nếu gặp trang tiếng Anh, bạn bấm chuột phải chọn Dịch sang tiếng Việt trên trình duyệt — mình giữ nguyên dòng gốc kèm bản dịch ngay đây để bạn tự đọc kết quả ở trẻ khỏe mạnh nhé.” → [Dừng 6,1 giây đọc đối chiếu]"
      },
      {
        idx: 7,
        stepLabel: "Cảnh 8 / 9",
        time: "2:15 – 2:39",
        headline: "CHIA 3 NHÓM KHI LỌC TIN",
        imgSrc: "media/illustrations/c2_s06b_notebook_labels.png",
        imgAlt: "Nhắc khám bác sĩ nhi nếu lo lắng và chia 3 nhóm dễ hiểu: Giữ lại dùng, Khoanh xem thêm, Bỏ qua",
        sticker: "media/stickers/Transparent-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
        spoken: "“Con khỏe, ăn ngủ và vận động đủ thì chưa cần mua viên uống. Nếu còn lo, hãy cho con đi khám bác sĩ nhi hoặc xét nghiệm trước. Khi lọc thông tin từ báo cáo để dùng, bạn cứ chia làm ba nhóm: ý nào đã đối chiếu khớp đoạn gốc thì giữ lại dùng; ý nào mới nghe một phía chưa kiểm được thì khoanh lại xem thêm; còn lời quảng cáo thổi phồng thì bỏ qua.”"
      },
      {
        idx: 8,
        stepLabel: "Cảnh 9 / 9",
        time: "2:39 – 2:50",
        headline: "BA BƯỚC SĂN NGUỒN CHUẨN",
        imgSrc: "media/illustrations/c2_s07_outro.png",
        imgAlt: "Màn hình Kết bài sơ đồ 3 bước săn nguồn chuẩn",
        sticker: null,
        spoken: "“Nhớ ba bước gọn: dặn lọc nguồn trước khi chạy, đọc ngang xem ai đứng sau, và mở đoạn gốc rồi mới giữ lại dùng.”"
      }
    ]
  },

  /* -------------------- CLIP 1 HỌC SINH (120,287s / 2:00 — Giọng Nam Ti 2, ngôi thứ nhất 13 tuổi) -------------------- */
  clip1Student: {
    mp4Ready: true,
    src: "media/bai03-clip1-bay-seo-student-720p.mp4",
    poster: "media/poster-clip1-student.jpg",
    vtt: "media/subtitles-clip1-student.vtt",
    durationLabel: "2:00",
    previewNotice: "Clip 1 Học sinh (2:00) — Vì sao bài top 1 Google chưa chắc đúng & bẫy hỏi AI một câu ngắn",
    chapters: [
      { label: "0:00 · Top 1 Google ≠ Đúng", sec: 0, sceneIdx: 0 },
      { label: "0:22 · Ví dụ tìm trên Google", sec: 22.232, sceneIdx: 1 },
      { label: "0:45 · Nghề tối ưu SEO", sec: 44.621, sceneIdx: 2 },
      { label: "1:23 · Khi hỏi AI 1 câu ngắn", sec: 82.899, sceneIdx: 3 },
      { label: "1:47 · Tìm tin khoa học nhất", sec: 106.83, sceneIdx: 4 }
    ],
    scenes: [
      {
        idx: 0,
        durationSec: 22.232,
        stepLabel: "Cảnh 1 / 5",
        time: "0:00 – 0:22",
        headline: "TOP 1 GOOGLE ≠ ĐÚNG · VÌ SAO?",
        imgSrc: "media/illustrations-student/hs_s01_scroll_study.png",
        imgAlt: "Học sinh 13 tuổi tự tìm hiểu thông tin trên máy tính với công thức 2 cửa Quảng cáo và SEO",
        sticker: "media/stickers-student/Transparent-02-Khoan-Da-Dung-Lai.png",
        spoken: "“Bài đứng top 1 Google chưa chắc đã đúng — vì sao? Nhiều khi tụi mình tự tìm trên mạng rồi, nhưng chuyện tốn tiền hay liên quan sức khỏe mà tin ngay thì dễ mắc bẫy. Vì kết quả đầu trang Google không đứng đó nhờ chính xác, mà nhờ hai cửa: mua quảng cáo, hoặc tối ưu để leo top gọi là SEO.”"
      },
      {
        idx: 1,
        durationSec: 22.389,
        stepLabel: "Cảnh 2 / 5",
        time: "0:22 – 0:45",
        headline: "VÍ DỤ TÌM TRÊN GOOGLE",
        imgSrc: "media/illustrations/c1_s02_ads_vs_organic.png",
        imgAlt: "Ảnh chụp thật kết quả Google gồm nhóm Được tài trợ và bài tự nhiên vẫn gắn nút Chọn mua",
        sticker: null,
        spoken: "“Thử gõ tìm câu: Viên uống tăng chiều cao tuổi dậy thì có hiệu quả không? Nhìn trang đầu hiện ra: nhóm trên cùng gắn chữ Được tài trợ là quảng cáo trả tiền. Nhưng nhìn xuống danh sách tự nhiên không mua quảng cáo bên dưới, mở thử vài bài đầu vẫn thấy có trang vừa khuyên sức khỏe vừa gắn nút đặt hàng ngay bên cạnh.”"
      },
      {
        idx: 2,
        durationSec: 38.278,
        stepLabel: "Cảnh 3 / 5",
        time: "0:45 – 1:23",
        headline: "NGUYÊN LÝ NGHỀ LÀM SEO",
        imgSrc: "media/illustrations/c1_s03_seo_principle.png",
        imgAlt: "4 dấu hiệu SEO (Từ khóa, Tiêu đề, Dàn bài, Link trỏ về) và khảo sát ECIR 2024 (7.392 câu)",
        sticker: "media/stickers-student/Transparent-01-Chi-Tay-Dan-Chuyen.png",
        spoken: "“Tại sao không mua quảng cáo mà bài bán hàng vẫn đứng top? Vì phía sau có những người được trả tiền để tối ưu bài viết giúp leo hạng — kỹ thuật đó gọi là SEO, viết đầy đủ tiếng Anh là Search Engine Optimization, tức Tối ưu hóa công cụ tìm kiếm. Hiểu đơn giản là họ chỉnh từ khóa, đặt tiêu đề, dàn bài dễ đọc và kéo nhiều trang dẫn link trỏ về cho hợp cách chấm của Google. Khảo sát 7.392 câu tìm sản phẩm cho thấy bài xếp cao rất hay kèm link ăn hoa hồng, chứ vị trí cao không phải chứng nhận kiến thức đúng.”"
      },
      {
        idx: 3,
        durationSec: 23.931,
        stepLabel: "Cảnh 4 / 5",
        time: "1:23 – 1:47",
        headline: "KHI HỎI AI MỘT CÂU NGẮN",
        imgSrc: "media/illustrations/c1_s04_ai_short_query.png",
        imgAlt: "Giao diện Gemini hỏi ngắn ẩn nút bán hàng sau nút nguồn dr187growup.com",
        sticker: null,
        spoken: "“Còn khi mình gõ một câu ngắn hỏi trợ lý AI thông thường thì sao? Hoặc máy tự trả lời từ điều đã học, hoặc máy tự tìm trên web rồi viết gộp lại. Nguy hiểm là máy vô tình lau sạch dấu vết bán hàng: giỏ hàng biến mất, câu văn nghe như chuyên gia. Không phải lúc nào hỏi ngắn cũng sai, nhưng càng thiếu bối cảnh càng dễ bị kéo theo phe đông.”"
      },
      {
        idx: 4,
        durationSec: 13.457,
        stepLabel: "Cảnh 5 / 5",
        time: "1:47 – 2:00",
        headline: "TÌM NGUỒN CHUẨN THẾ NÀO?",
        imgSrc: "media/illustrations/c1_s05_cliffhanger.png",
        imgAlt: "Câu hỏi mở khóa Clip 2: Làm sao tìm thông tin có cơ sở khoa học nhất?",
        sticker: "media/stickers-student/Transparent-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
        spoken: "“Khi bài đứng đầu Google chưa chắc đã đúng, mà hỏi ngắn một câu cũng dễ gặp lời quảng cáo viết lại cho mượt. Vậy nếu muốn tìm được những thông tin có cơ sở khoa học nhất, tụi mình cần làm thế nào?”"
      }
    ]
  },

  /* -------------------- CLIP 2 HỌC SINH (169,895s / 2:50 — Deep Research thực chiến ngôi 13 tuổi) -------------------- */
  clip2Student: {
    mp4Ready: true,
    src: "media/bai03-clip2-deep-research-student-720p.mp4",
    poster: "media/poster-clip2-student.jpg",
    vtt: "media/subtitles-clip2-student.vtt",
    durationLabel: "2:50",
    previewNotice: "Clip 2 Học sinh (2:50) — Tự chạy Deep Research (S–C–Q 13 tuổi), Đọc ngang tra chủ trang & Mở PubMed gốc",
    chapters: [
      { label: "0:00 · Deep Research trong Gemini", sec: 0, sceneIdx: 0 },
      { label: "0:15 · Bật Deep Research (Tư duy/Pro)", sec: 15.311, sceneIdx: 1 },
      { label: "0:29 · Đặt đề bài S – C – Q (13 tuổi)", sec: 28.919, sceneIdx: 2 },
      { label: "0:55 · Chỉnh sửa kế hoạch (Dặn 1 câu)", sec: 55.186, sceneIdx: 3 },
      { label: "1:21 · Mở báo cáo & Soi nguồn", sec: 81.131, sceneIdx: 4 },
      { label: "1:44 · Đọc ngang tra chủ trang", sec: 104.483, sceneIdx: 5 },
      { label: "1:56 · Mở PubMed + Dịch Việt", sec: 116.312, sceneIdx: 6 },
      { label: "2:18 · Chia 3 nhóm khi lọc tin", sec: 137.618, sceneIdx: 7 },
      { label: "2:40 · Ba bước săn nguồn chuẩn", sec: 159.59, sceneIdx: 8 }
    ],
    scenes: [
      {
        idx: 0,
        durationSec: 15.311,
        stepLabel: "Cảnh 1 / 9",
        time: "0:00 – 0:15",
        headline: "DEEP RESEARCH TRONG GEMINI",
        imgSrc: "media/illustrations/c2_s01_lecture_intro.png",
        imgAlt: "Preview Deep Research đang quét web kèm 3 bước tự lên kế hoạch, tự đọc chục trang và gom báo cáo",
        sticker: "media/stickers-student/Transparent-01-Chi-Tay-Dan-Chuyen.png",
        spoken: "“Đã tự tìm trên mạng mà vẫn rối, nhất là chuyện tốn tiền hay sức khỏe? Dùng Deep Research trong Gemini — trợ lý tự lên kế hoạch, tự đọc hàng chục trang rồi gom báo cáo kèm nguồn. Vào thử ngay nhé!”"
      },
      {
        idx: 1,
        durationSec: 13.608,
        stepLabel: "Cảnh 2 / 9",
        time: "0:15 – 0:29",
        headline: "MỞ DEEP RESEARCH TRÊN GEMINI",
        imgSrc: "media/illustrations/c2_s02_open_deep_research.png",
        imgAlt: "Thao tác trên Gemini: chọn Tư duy / Pro, bấm dấu +, vào More tools rồi bật Deep research",
        sticker: null,
        spoken: "“Vào Gemini trên máy tính, chọn mức Tư duy hoặc Pro để chạy sâu hơn. Bấm dấu cộng, vào Công cụ khác — tức More tools — rồi bật Deep research.”"
      },
      {
        idx: 2,
        durationSec: 26.267,
        stepLabel: "Cảnh 3 / 9",
        time: "0:29 – 0:55",
        headline: "ĐẶT ĐỀ BÀI GỌN S – C – Q",
        imgSrc: "media/illustrations/c2_s03_type_scq.png",
        imgAlt: "Gõ đề bài S-C-Q ngôi thứ nhất 13 tuổi và bấm nút gửi trong Gemini Deep Research",
        sticker: null,
        spoken: "“Mình đặt đề bài thật gọn theo ba ý. Hoàn cảnh: mình 13 tuổi, ăn ngủ và chơi thể thao bình thường, đã tự tìm về viên uống tăng chiều cao nhưng bài nào cũng khen. Cái khó: hộp nào cũng đắt, khó phân biệt đâu là quảng cáo. Câu hỏi: mình có thật sự cần mua không, khi nào mới cần bổ sung và nên làm gì trước khi mua? Bấm gửi,”"
      },
      {
        idx: 3,
        durationSec: 25.945,
        stepLabel: "Cảnh 4 / 9",
        time: "0:55 – 1:21",
        headline: "CHỈNH KẾ HOẠCH (DẶN 1 CÂU)",
        imgSrc: "media/illustrations/c2_s04_edit_plan.png",
        imgAlt: "Bấm Chỉnh sửa kế hoạch, dặn tách riêng bài bán hàng rồi mới bấm Bắt đầu nghiên cứu",
        sticker: null,
        spoken: "“Gemini sẽ đưa ra kế hoạch nghiên cứu trước. Đừng bấm chạy vội — bấm Chỉnh sửa kế hoạch, rồi dặn đúng một câu ngắn: Tách riêng bài bán hàng ra, chỉ lấy nghiên cứu độc lập để kết luận cho mình. Chỉ cần một câu dặn này để AI không vơ bài quảng cáo làm kết luận. Xong mới bấm Bắt đầu nghiên cứu và chờ vài phút.”"
      },
      {
        idx: 4,
        durationSec: 23.352,
        stepLabel: "Cảnh 5 / 9",
        time: "1:21 – 1:44",
        headline: "MỞ BÁO CÁO & SOI NGUỒN",
        imgSrc: "media/illustrations/c2_s05a_open_report.png",
        imgAlt: "Bấm Open mở báo cáo và kéo danh sách nguồn phát hiện lẫn trang Nhà thuốc Long Châu",
        sticker: null,
        spoken: "“Xong việc, bấm Open mở báo cáo bên khung phải. Ngay đầu báo cáo kết luận: ở tuổi dậy thì khỏe mạnh thì không nên mua. Nhưng đừng tin vội, kéo xuống danh sách nguồn để mình tự kiểm. Ngoài PubMed và Viện Dinh dưỡng, vẫn thấy xen vào trang Nhà thuốc Long Châu đang bán sản phẩm.”"
      },
      {
        idx: 5,
        durationSec: 11.829,
        stepLabel: "Cảnh 6 / 9",
        time: "1:44 – 1:56",
        headline: "ĐỌC NGANG TRA CHỦ TRANG",
        imgSrc: "media/illustrations/c2_s05b_lateral_tab.png",
        imgAlt: "Mở thẻ mới đọc ngang trang Nhà thuốc Long Châu niêm yết giá hơn 1 triệu đồng kèm nút Chọn mua",
        sticker: null,
        spoken: "“Mở thẻ mới đọc ngang chính trang đó: thấy niêm yết giá hơn 1 triệu đồng kèm nút Chọn mua. Người bán vẫn có thể nói đúng, nhưng mình không dùng làm căn cứ duy nhất.”"
      },
      {
        idx: 6,
        durationSec: 21.306,
        stepLabel: "Cảnh 7 / 9",
        time: "1:56 – 2:18",
        headline: "ĐỐI CHIẾU ĐOẠN GỐC PUBMED",
        imgSrc: "media/illustrations/c2_s06a_pubmed_v07.png",
        zoomImgSrc: "media/illustrations/c2_s06a_pubmed_crop_1to1.png",
        zoomImgLabel: "Ảnh cắt 1:1 đoạn gốc PubMed thật (PMID 17636098 · Winzenberg et al., 2007)",
        imgAlt: "Zoom đoạn gốc PubMed kèm hướng dẫn chuột phải Dịch sang tiếng Việt và bản dịch tiếng Việt",
        sticker: null,
        spoken: "“Mình mở sang đoạn gốc PubMed năm 2007 về bổ sung canxi. Nếu gặp trang tiếng Anh, mình bấm chuột phải chọn Dịch sang tiếng Việt trên trình duyệt — mình giữ nguyên dòng gốc kèm bản dịch ngay đây để các bạn tự đọc kết quả thực tế nhé.” → [Dừng 6,1 giây đọc đối chiếu]"
      },
      {
        idx: 7,
        durationSec: 21.972,
        stepLabel: "Cảnh 8 / 9",
        time: "2:18 – 2:40",
        headline: "CHIA 3 NHÓM KHI LỌC TIN",
        imgSrc: "media/illustrations-student/hs_s06b_notebook_desk.png",
        imgAlt: "Sổ tay chia 3 nhóm dễ nhớ: Giữ lại dùng, Khoanh xem thêm, Bỏ qua",
        sticker: "media/stickers-student/Transparent-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
        spoken: "“Ăn ngủ và vận động đủ thì chưa cần mua viên uống. Nếu còn lo, hãy đi khám bác sĩ hoặc xét nghiệm trước. Khi lọc thông tin từ báo cáo để dùng, tụi mình cứ chia làm ba nhóm: ý nào đã đối chiếu khớp đoạn gốc thì giữ lại dùng; ý nào mới nghe một phía chưa kiểm được thì khoanh lại xem thêm; còn lời quảng cáo thổi phồng thì bỏ qua.”"
      },
      {
        idx: 8,
        durationSec: 10.305,
        stepLabel: "Cảnh 9 / 9",
        time: "2:40 – 2:50",
        headline: "BA BƯỚC SĂN NGUỒN CHUẨN",
        imgSrc: "media/illustrations/c2_s07_outro.png",
        imgAlt: "Màn hình Kết bài sơ đồ 3 bước săn nguồn chuẩn",
        sticker: null,
        spoken: "“Nhớ ba bước gọn: dặn lọc nguồn trước khi chạy, đọc ngang xem ai đứng sau, và mở đoạn gốc rồi mới giữ lại dùng.”"
      }
    ]
  },

  /* -------------------- 2 BỘ TRẮC NGHIỆM: TRẠM ĐOÁN (TRANG 2) + BẢN LỀ (TRANG 4) -------------------- */
  activities: [
    {
      id: "tram-doan-clip1",
      kind: "quiz",
      /* answers: [2, 0, 1] · kiểm tra check_lesson_data.py tỷ lệ <= 1.25x */
      questionsAdult: [
        {
          id: "td1",
          prompt: "Trên trang kết quả đầu tiên của Google, làm sao phân biệt nhanh quảng cáo trả tiền với bài lên hạng tự nhiên?",
          options: [
            "Những trang có giá sản phẩm hoặc nút mua ngay đặt ở góc phải đều là quảng cáo trả tiền.",
            "Các bài xếp từ vị trí thứ hai trở xuống đều do Google trả tiền mua giúp trang chủ.",
            "Nhóm đứng trên cùng gắn chữ Được tài trợ là quảng cáo trả tiền, khác danh sách tự nhiên.",
            "Mọi trang có tên miền kết thúc bằng chữ vn hoặc com đều thuộc danh sách quảng cáo."
          ],
          answer: 2,
          explanations: [
            "Có nút mua hàng chỉ cho biết trang có hoạt động bán hàng, còn quảng cáo tìm kiếm của Google bắt buộc gắn nhãn Được tài trợ.",
            "Danh sách tự nhiên bên dưới được xếp hạng bằng nhiều tín hiệu đánh giá chất lượng và độ liên quan của Google, còn SEO là cách trang web tối ưu theo các dấu hiệu đó.",
            "Nhãn Được tài trợ (Sponsored) tách riêng phần quảng cáo trả tiền khỏi các kết quả xếp hạng tự nhiên bên dưới.",
            "Đuôi tên miền không quyết định đó là quảng cáo trả tiền hay kết quả tự nhiên."
          ]
        },
        {
          id: "td2",
          prompt: "Khi chỉ hỏi trợ lý AI một câu ngắn về sản phẩm sức khỏe, rủi ro lớn nhất dễ khiến người đọc chủ quan là gì?",
          options: [
            "Máy gộp thông tin thành đoạn văn trơn tru như chuyên gia, vô tình làm mất dấu vết bán hàng.",
            "Máy luôn từ chối trả lời mọi câu hỏi liên quan đến sản phẩm thương mại hay sức khỏe.",
            "Máy bắt buộc chỉ đọc đúng hai trang báo chí nhà nước nên thường bỏ sót mọi số liệu mới.",
            "Máy tự động hiện thêm khung giỏ hàng và giá khuyến mãi ngay bên dưới mỗi đoạn giải thích."
          ],
          answer: 0,
          explanations: [
            "Đúng: văn phong gọn gàng dễ khiến nút Đặt hàng hoặc hoa hồng trên web gốc biến mất khỏi mắt bạn — nên vẫn phải mở kiểm nguồn.",
            "AI vẫn thường trả lời câu hỏi ngắn từ kiến thức sẵn có hoặc tổng hợp tìm kiếm nhanh.",
            "AI không giới hạn chỉ đọc báo nhà nước; nguồn web thương mại hoàn toàn có thể lọt vào bản tóm tắt.",
            "AI thường không bê giỏ hàng hay nút mua vào đoạn văn tóm tắt — đó mới là lý do ta dễ mất cảnh giác."
          ]
        },
        {
          id: "td3",
          prompt: "Trước khi mở Clip 2, hướng nào dưới đây hợp lý nhất nếu muốn tìm thông tin có cơ sở khoa học thay vì lời khuyên kèm bán hàng?",
          options: [
            "Chỉ đọc trang đứng hạng một của Google rồi chép lại ý chung được nhiều bài lặp lại nhất.",
            "Chạy công cụ nghiên cứu sâu có dặn tìm nguồn độc lập trước, rồi tự mở thẻ kiểm chủ trang.",
            "Chỉ hỏi trợ lý AI thêm một câu thật ngắn gọn nữa và yêu cầu viết ngắn gọn trong ba dòng.",
            "Bỏ qua hết các kết quả trên máy tính và chỉ hỏi kinh nghiệm truyền miệng trong nhóm trò chuyện."
          ],
          answer: 1,
          explanations: [
            "Nhiều bài cùng chép lại một lời quảng bá rất dễ tạo cảm giác an tâm giả nếu không truy nguồn gốc.",
            "Đặt đề bài rõ ràng, chỉnh kế hoạch tìm nguồn độc lập rồi mở thẻ kiểm chủ trang & đoạn gốc là cách đi vững nhất.",
            "Hỏi ngắn thêm lần nữa vẫn giữ nguyên rủi ro thiếu bối cảnh và chưa kiểm nguồn.",
            "Kinh nghiệm truyền miệng chưa kiểm chứng không thay thế được nguồn nghiên cứu độc lập."
          ]
        }
      ],
      questionsStudent: [
        {
          id: "td1",
          prompt: "Trên trang kết quả đầu tiên của Google, làm sao tụi mình nhận nhanh quảng cáo trả tiền khác với bài tự nhiên?",
          options: [
            "Trang có gắn nút đặt hàng hoặc bảng giá ngay góc phải đều là quảng cáo Google.",
            "Các bài xếp từ vị trí thứ hai trở xuống đều được Google trả tiền mua giúp.",
            "Nhóm đứng trên cùng gắn nhãn Được tài trợ là quảng cáo trả tiền tách biệt hẳn.",
            "Mọi trang có tên miền kết thúc bằng chữ vn hoặc com đều là tin quảng cáo."
          ],
          answer: 2,
          explanations: [
            "Có nút đặt hàng chỉ cho thấy trang đó đang bán hàng; quảng cáo tìm kiếm Google luôn gắn nhãn Được tài trợ.",
            "Danh sách tự nhiên xếp hạng dựa theo các tín hiệu tối ưu SEO và mức độ khớp từ khóa, không phải bài trả tiền trực tiếp cho Google.",
            "Nhãn Được tài trợ tách riêng phần quảng cáo trả tiền khỏi danh sách tự nhiên bên dưới.",
            "Đuôi tên miền (.vn hay .com) không quyết định trang đó là quảng cáo trả tiền hay không."
          ]
        },
        {
          id: "td2",
          prompt: "Khi chỉ hỏi trợ lý AI một câu ngắn về sản phẩm sức khỏe, điều gì dễ làm mình mất cảnh giác?",
          options: [
            "Máy viết gộp thành đoạn văn mượt như chuyên gia, vô tình che mất dấu vết bán hàng.",
            "Máy luôn từ chối trả lời mọi câu hỏi liên quan đến sản phẩm thương mại hay sức khỏe.",
            "Máy bắt buộc chỉ đọc hai trang báo nhà nước nên bỏ sót gần như mọi số liệu mới.",
            "Máy tự động chèn thêm giỏ hàng và nút mua trực tiếp ngay dưới từng dòng giải thích."
          ],
          answer: 0,
          explanations: [
            "Chuẩn rồi: câu văn mượt làm nút đặt hàng và hoa hồng ở trang gốc biến mất, nên mình vẫn cần bấm kiểm nguồn.",
            "AI vẫn trả lời trơn tru câu hỏi ngắn từ dữ liệu đã học hoặc tìm kiếm nhanh trên mạng.",
            "AI hoàn toàn có thể gộp nội dung từ blog bán hàng hoặc trang tối ưu SEO.",
            "Trợ lý AI thường không bê giỏ hàng vào câu trả lời, nên người đọc mới dễ tưởng đó là kiến thức trung lập."
          ]
        },
        {
          id: "td3",
          prompt: "Trước khi mở Clip 2, hướng nào hợp lý nhất nếu mình muốn tìm thông tin có cơ sở khoa học?",
          options: [
            "Chỉ đọc bài xếp hạng một trên Google rồi chép lại ý nào được nhiều trang lặp lại.",
            "Dùng công cụ nghiên cứu sâu có dặn lọc nguồn độc lập trước, rồi tự mở kiểm chủ trang.",
            "Hỏi lại trợ lý AI thêm một câu thật ngắn nữa và dặn máy trả lời gọn trong ba dòng.",
            "Bỏ hết kết quả tìm kiếm và chỉ tin lời khuyên truyền miệng ở các nhóm bình luận mạng."
          ],
          answer: 1,
          explanations: [
            "Nhiều bài cùng chép lại một thông điệp quảng cáo rất dễ tạo cảm giác đáng tin giả.",
            "Đặt đề bài S–C–Q rõ, dặn lọc nguồn độc lập trước khi chạy rồi mở kiểm chủ trang & đoạn gốc là cách vững nhất.",
            "Hỏi ngắn thêm lần nữa vẫn giữ nguyên rủi ro thiếu bối cảnh và khó tra nguồn.",
            "Lời khuyên truyền miệng chưa kiểm chứng không thay thế được bài nghiên cứu độc lập."
          ]
        }
      ]
    },
    {
      id: "hinge-quiz-clip2",
      kind: "quiz",
      /* answers: [1, 3, 0, 2] · phân bố đều 1-1-1-1 · tỷ lệ <= 1.25x */
      questionsAdult: [
        {
          id: "q1",
          prompt: "Khi Deep Research hiện thẻ Kế hoạch nghiên cứu sau câu hỏi S – C – Q, thao tác nào đúng quy trình?",
          options: [
            "Bấm ngay nút Bắt đầu nghiên cứu cho nhanh vì kế hoạch mặc định của máy luôn chuẩn sẵn.",
            "Dừng đọc, bấm Chỉnh sửa kế hoạch dặn truy gốc số liệu và tìm nguồn độc lập trước khi chạy.",
            "Đóng thẻ kế hoạch ngay lập tức và quay lại hỏi AI một câu thật ngắn ở khung chat bình thường.",
            "Dặn máy xóa bỏ toàn bộ các bài viết có tên doanh nghiệp để báo cáo chỉ còn đúng một nguồn."
          ],
          answer: 1,
          explanations: [
            "Kế hoạch mặc định có thể trộn bài blog SEO phổ biến nếu bạn chưa dặn truy gốc và tìm nguồn độc lập.",
            "Dừng kiểm và Chỉnh sửa kế hoạch giúp AI biết phải truy xuất xuất xứ số liệu, chủ trang và nguồn y tế/chuyên môn độc lập.",
            "Quay lại hỏi ngắn sẽ mất sức mạnh quét đa nguồn và khó kiểm chứng đầu mối.",
            "Không tự loại máy móc từ đầu; vẫn ghi nhận rõ trang đó là của ai rồi lấy nguồn độc lập để đối chiếu."
          ]
        },
        {
          id: "q2",
          prompt: "Trong lúc Đọc ngang ở tab mới, bạn phát hiện bài báo cáo vừa trích thuộc về một đại lý đang bán đúng viên uống đó. Bước tiếp theo nên làm gì?",
          options: [
            "Gắn ngay nhãn Bỏ không cần đối chiếu thêm vì bất kỳ trang nào có bán hàng đều viết sai hết.",
            "Gắn nhãn Giữ nếu trang đó đứng đầu Google và bài viết trình bày đẹp, dễ đọc cho người mới.",
            "Chép nguyên văn câu kết luận của đại lý vào Đồ án nhưng xóa bỏ đường link dẫn về trang bán.",
            "Không dùng làm căn cứ duy nhất; mở nguồn chuyên môn độc lập để kiểm đoạn gốc và phạm vi."
          ],
          answer: 3,
          explanations: [
            "Có lợi ích bán hàng là dấu hiệu xung đột lợi ích buộc phải kiểm chéo (nhóm Khoanh xem thêm / Chưa xác minh), không kết luận Bỏ qua máy móc khi chưa đối chiếu.",
            "Vị trí top đầu hay trình bày đẹp không chứng minh nội dung khoa học là chính xác.",
            "Xóa link nguồn sẽ làm mất tính minh bạch và mang rủi ro thông tin quảng cáo vào Đồ án.",
            "Giữ thái độ điềm tĩnh, không dùng trang có lợi ích bán hàng làm căn cứ duy nhất mà đối chiếu sang nguồn độc lập."
          ]
        },
        {
          id: "q3",
          prompt: "Khi đã mở tới bài nghiên cứu gốc (ví dụ trên PubMed), bộ 3 yếu tố nào bắt buộc phải khớp trước khi xếp nhóm Giữ lại dùng (nhãn Giữ)?",
          options: [
            "Đúng nguyên văn đoạn gốc đỡ cho kết luận, đúng thời điểm công bố và đúng đối tượng áp dụng.",
            "Đúng tên thương hiệu đang bán chạy, đủ bảng màu sắc bắt mắt và có chữ tiếng Anh chuyên ngành.",
            "Đúng câu chữ trùng khớp một trăm phần trăm với trang đầu tiên xuất hiện trên mạng xã hội.",
            "Đúng số lượt người chia sẻ cao trên diễn đàn kèm lời khen trực tiếp từ người quen giới thiệu."
          ],
          answer: 0,
          explanations: [
            "Một nghiên cứu thật vẫn có thể bị trích lệch đối tượng (như nghiên cứu trẻ dưới 5 tuổi gán sang tuổi dậy thì) hoặc quá cũ — nên phải khớp đủ cả 3 yếu tố.",
            "Màu sắc, tiếng Anh hay độ bán chạy không bảo chứng cho giá trị khoa học của trích dẫn.",
            "Trang mạng xã hội thường chỉ sao chép lại hoặc tóm tắt thiếu ngữ cảnh.",
            "Lượt chia sẻ cao không phải chuẩn kiểm định chứng cứ."
          ]
        },
        {
          id: "q4",
          prompt: "Trường hợp nào sau đây phải xếp nhóm Khoanh xem thêm (Chưa xác minh) thay vì vội chọn Giữ lại dùng hoặc Bỏ qua?",
          options: [
            "Đã đối chiếu trực tiếp bảng giá niêm yết trên trang chính chủ công ty phần mềm và thấy khớp.",
            "Đã mở đoạn gốc nghiên cứu thấy họ đo mật độ xương nhưng bài quảng cáo lại ghi tăng chiều cao.",
            "Khẳng định công dụng chỉ nằm trên blog nhận hoa hồng và bạn chưa mở được nguồn độc lập đối chiếu.",
            "Bài gốc trên tạp chí chuyên môn ghi rõ không có khác biệt có ý nghĩa thống kê về chiều cao."
          ],
          answer: 2,
          explanations: [
            "Với thông số giá hoặc điều khoản chính thức của một hãng, trang chính chủ của hãng là nguồn có thẩm quyền — khớp nguyên văn & ngày kiểm tra thì xếp Giữ lại dùng (Giữ).",
            "Đo mật độ xương mà trích thành tăng chiều cao là sai lệch chỉ số đo — trường hợp này xếp thẳng Bỏ qua (Bỏ).",
            "Chưa mở được đoạn gốc hoặc chưa có nguồn độc lập để kiểm chéo thì xếp Khoanh xem thêm / Chưa xác minh (tuyệt đối chưa đưa vào thân Đồ án).",
            "Đây là kết luận đúng trích từ bài nghiên cứu gốc — nếu khớp phạm vi và ngày công bố thì được xếp Giữ lại dùng (Giữ), chỉ lời quảng cáo thổi phồng trái ngược mới Bỏ qua (Bỏ)."
          ]
        }
      ],
      questionsStudent: [
        {
          id: "q1",
          prompt: "Khi Deep Research hiện thẻ Kế hoạch nghiên cứu sau đề bài S – C – Q, tụi mình nên làm gì?",
          options: [
            "Bấm ngay nút Bắt đầu nghiên cứu cho nhanh vì kế hoạch mặc định của máy luôn chuẩn sẵn.",
            "Dừng lại, bấm Chỉnh sửa kế hoạch để dặn tách bài bán hàng, chỉ lấy nguồn độc lập kết luận.",
            "Tắt thẻ kế hoạch ngay lập tức và quay lại hỏi AI một câu ngắn ở khung chat bình thường.",
            "Dặn máy xóa sạch mọi tên công ty khỏi báo cáo để kết quả chỉ giữ lại đúng một trang."
          ],
          answer: 1,
          explanations: [
            "Nếu không dặn trước, máy dễ trộn cả bài bán hàng đứng top vào phần kết luận.",
            "Bấm Chỉnh sửa kế hoạch giúp máy tách riêng bài quảng cáo, ưu tiên nghiên cứu và tổ chức y tế/chuyên môn độc lập.",
            "Quay lại chat ngắn sẽ mất khả năng quét đa nguồn và khó đối chiếu.",
            "Không cần xóa cơ học mọi tên trang — chỉ cần phân biệt rõ ai bán hàng và dùng nguồn độc lập để kiểm chéo."
          ]
        },
        {
          id: "q2",
          prompt: "Lúc Đọc ngang ở thẻ mới, bạn thấy bài báo cáo vừa trích thuộc về nhà thuốc đang bán chính hộp viên uống đó. Nên xử lý thế nào?",
          options: [
            "Gắn nhãn Bỏ qua ngay lập tức mà không cần kiểm chéo vì trang bán hàng luôn nói sai sự thật.",
            "Gắn nhãn Giữ lại dùng nếu trang đó đứng đầu Google và giao diện trình bày rất bắt mắt, dễ đọc.",
            "Chép nguyên câu kết luận của nhà thuốc vào bài nhưng xóa đi đường link dẫn về trang bán sản phẩm.",
            "Không dùng làm căn cứ duy nhất; mở thêm nguồn độc lập để kiểm chứng đoạn gốc và phạm vi áp dụng."
          ],
          answer: 3,
          explanations: [
            "Trang bán hàng vẫn có thể trích đúng vài ý, nhưng mình không tin ngay mà phải kiểm chéo ở nguồn độc lập.",
            "Đứng top hay trình bày đẹp không chứng minh kết luận khoa học là đúng.",
            "Xóa link nguồn sẽ che mất xung đột lợi ích và làm sai nguyên tắc trung thực khi làm bài.",
            "Đúng: giữ bình tĩnh đọc ngang, ghi nhận lợi ích bán hàng rồi mở nguồn độc lập để đối chiếu đoạn gốc."
          ]
        },
        {
          id: "q3",
          prompt: "Khi mở sang bài nghiên cứu gốc trên PubMed, 3 điểm nào bắt buộc phải khớp trước khi đưa vào nhóm Giữ lại dùng?",
          options: [
            "Đúng nguyên văn đoạn gốc đỡ cho kết luận, đúng thời điểm công bố và đúng đối tượng nghiên cứu.",
            "Đúng tên thương hiệu đang bán chạy, đủ màu sắc đẹp mắt và có thêm nhiều từ tiếng Anh chuyên ngành.",
            "Đúng câu chữ trùng khớp hoàn toàn với bài viết được nhiều người chia sẻ nhất trên mạng xã hội.",
            "Đúng số lượt thả tim thật cao kèm lời khen trực tiếp từ những tài khoản bình luận ở bên dưới."
          ],
          answer: 0,
          explanations: [
            "Bài gốc có thật vẫn có thể bị gán nhầm tuổi (ví dụ trẻ dưới 5 tuổi sang tuổi dậy thì) hoặc quá cũ, nên phải khớp đủ 3 điểm.",
            "Thương hiệu bán chạy hay nhiều từ tiếng Anh không bảo chứng cho nội dung trích dẫn.",
            "Mạng xã hội thường cắt ghép thiếu bối cảnh nghiên cứu gốc.",
            "Lượt thả tim hay bình luận khen ngợi không phải căn cứ kiểm định khoa học."
          ]
        },
        {
          id: "q4",
          prompt: "Trường hợp nào sau đây nên xếp vào nhóm Khoanh xem thêm (Chưa xác minh) chứ chưa vội dùng ngay?",
          options: [
            "Đã mở đúng trang chính chủ của hãng phần mềm và kiểm tra khớp ngày công bố lẫn bảng giá niêm yết.",
            "Bài nghiên cứu gốc chỉ đo mật độ xương nhưng bài quảng cáo lại tự ý viết thành tăng chiều cao nhanh.",
            "Lời khen công dụng mới thấy trên blog ăn hoa hồng và bạn chưa mở được nguồn độc lập để đối chiếu.",
            "Đoạn gốc trên PubMed kết luận rõ việc bổ sung canxi không làm thay đổi chiều cao ở trẻ khỏe mạnh."
          ],
          answer: 2,
          explanations: [
            "Giá hoặc điều khoản chính thức trên trang chính chủ của hãng, đã kiểm khớp ngày, có thể xếp Giữ lại dùng.",
            "Suy diễn sai lệch từ mật độ xương thành tăng chiều cao nhanh là thổi phồng sai gốc → xếp Bỏ qua.",
            "Mới nghe một phía từ trang hưởng hoa hồng và chưa mở được nguồn độc lập kiểm chéo → xếp Khoanh xem thêm.",
            "Đây là kết luận khớp trực tiếp đoạn gốc PubMed → xếp Giữ lại dùng."
          ]
        }
      ]
    }
  ],

  /* -------------------- HỒ SƠ THỰC HÀNH & LỆNH KẾ HOẠCH (ĐỒNG BỘ CLIP 2 V3) -------------------- */
  planEditTemplate:
    "Tách riêng bài bán hàng ra, chỉ lấy nghiên cứu độc lập để kết luận cho tôi. (Nếu tìm sâu thêm về sức khỏe: yêu cầu nêu rõ độ tuổi đối tượng gốc và khi nào cần hỏi bác sĩ.)",

  suggestedTopicsAdult: [
    "Con 13 tuổi khỏe mạnh — đã tự tìm nhiều bài khen nhưng có nên mua viên uống tăng chiều cao không?",
    "App luyện trí nhớ 15 phút/ngày — chứng cứ khoa học thật có giúp tăng điểm số không?",
    "Phần mềm bán hàng cho cửa hàng nhỏ — chi phí thật & đánh giá độc lập thế nào?"
  ],

  samplePacks: [
    {
      id: "pack-01",
      tabLabel: "Hồ sơ 01 · Sức khỏe (Viên uống chiều cao)",
      scqPrefill: "Con 13 tuổi khỏe mạnh, tôi đã tự tìm về viên uống tăng chiều cao nhưng bài nào cũng khen.",
      cPrefill: "Hộp nào cũng đắt, khó phân biệt đâu là quảng cáo.",
      qPrefill: "Có nên mua không? Khi nào cần bổ sung và nên làm gì trước khi mua?",
      pdfFile: "tai-lieu/01-Ho-so-Doi-chieu-Vien-uong-Chieu-cao-va-Nghien-cuu-Goc.pdf",
      mdFile: "tai-lieu/01-Ho-so-Doi-chieu-Vien-uong-Chieu-cao-va-Nghien-cuu-Goc.md",
      pdfTitle: "Tải Hồ sơ 01 · Viên uống chiều cao & 3 bài PubMed thật (.pdf)",
      mdTitle: "Tải Hồ sơ 01 bản chữ (.md)"
    },
    {
      id: "pack-02",
      tabLabel: "Hồ sơ 02 · Học tập (App luyện trí nhớ)",
      scqPrefill: "Đang tìm hiểu về ứng dụng trò chơi luyện trí nhớ 15 phút mỗi ngày.",
      cPrefill: "Các trang đánh giá công nghệ thường trích nghiên cứu nhưng mình không biết nguồn gốc thực sự kết luận thế nào.",
      qPrefill: "Chứng cứ khoa học thực sự ra sao về việc tăng điểm số học tập tổng quát?",
      pdfFile: "tai-lieu/02-Ho-so-Thuc-hanh-Ung-dung-Luyen-Tri-Nho-15-Phut.pdf",
      mdFile: "tai-lieu/02-Ho-so-Thuc-hanh-Ung-dung-Luyen-Tri-Nho-15-Phut.md",
      pdfTitle: "Tải Hồ sơ 02 · App luyện trí nhớ & PubMed 2013/2016 (.pdf)",
      mdTitle: "Tải Hồ sơ 02 bản chữ (.md)"
    },
    {
      id: "pack-03",
      tabLabel: "Hồ sơ 03 · Kinh doanh (Top phần mềm bán hàng)",
      scqPrefill: "Đang chọn phần mềm quản lý bán hàng cho một cửa hàng nhỏ.",
      cPrefill: "Các bài 'Top phần mềm tốt nhất' xếp đầu tìm kiếm thường gắn mã giới thiệu hoặc nhận hoa hồng.",
      qPrefill: "Chi phí thực tế, phí khởi tạo ẩn và đánh giá độc lập của từng phần mềm thế nào?",
      pdfFile: "tai-lieu/03-Ho-so-Thuc-hanh-Top-Phan-mem-Ban-hang.pdf",
      mdFile: "tai-lieu/03-Ho-so-Thuc-hanh-Top-Phan-mem-Ban-hang.md",
      pdfTitle: "Tải Hồ sơ 03 · Top phần mềm bán hàng & Bảng giá chính chủ (.pdf)",
      mdTitle: "Tải Hồ sơ 03 bản chữ (.md)"
    }
  ],

  suggestedTopicsStudent: [
    "Mình 13 tuổi, ăn ngủ và chơi thể thao bình thường — đã tự tìm nhiều bài khen nhưng có nên mua viên uống tăng chiều cao không?",
    "App luyện trí nhớ 15 phút/ngày — chứng cứ khoa học thật có giúp tăng điểm học tập không?",
    "Tai nghe chống ồn học bài dưới 1 triệu — bài review top Google toàn gắn link sàn thương mại, thực hư sao?"
  ],

  samplePacksStudent: [
    {
      id: "pack-01",
      tabLabel: "Hồ sơ 01 · Sức khỏe (Viên uống chiều cao · 13 tuổi)",
      scqPrefill: "Mình 13 tuổi, ăn ngủ và chơi thể thao bình thường, đã tự tìm trên mạng về viên uống tăng chiều cao nhưng bài nào cũng khen.",
      cPrefill: "Hộp nào cũng đắt, khó phân biệt đâu là quảng cáo.",
      qPrefill: "Mình có thật sự cần mua không? Khi nào mới cần bổ sung và nên làm gì trước khi mua?",
      pdfFile: "tai-lieu/01-Ho-so-Doi-chieu-Vien-uong-Chieu-cao-va-Nghien-cuu-Goc.pdf",
      mdFile: "tai-lieu/01-Ho-so-Doi-chieu-Vien-uong-Chieu-cao-va-Nghien-cuu-Goc.md",
      pdfTitle: "Tải Hồ sơ 01 · Viên uống chiều cao & 3 bài PubMed thật (.pdf)",
      mdTitle: "Tải Hồ sơ 01 bản chữ (.md)"
    },
    {
      id: "pack-02",
      tabLabel: "Hồ sơ 02 · Học tập (App luyện trí nhớ)",
      scqPrefill: "Mình đang tìm hiểu về ứng dụng trò chơi luyện trí nhớ 15 phút mỗi ngày để ôn thi.",
      cPrefill: "Các trang đánh giá hay trích nghiên cứu nhưng mình không biết nguồn gốc thực sự kết luận thế nào.",
      qPrefill: "Chứng cứ khoa học thực sự ra sao về việc tăng điểm số học tập tổng quát?",
      pdfFile: "tai-lieu/02-Ho-so-HS-Ung-dung-Luyen-Tri-Nho-15-Phut.pdf",
      mdFile: "tai-lieu/02-Ho-so-HS-Ung-dung-Luyen-Tri-Nho-15-Phut.md",
      pdfTitle: "Tải Hồ sơ 02 · App luyện trí nhớ & PubMed 2013/2016 (.pdf)",
      mdTitle: "Tải Hồ sơ 02 bản chữ (.md)"
    },
    {
      id: "pack-03",
      tabLabel: "Hồ sơ 03 · Dự án bán hàng câu lạc bộ (Top phần mềm)",
      scqPrefill: "Nhóm mình đang chuẩn bị dự án bán hàng hội chợ ở trường và cần chọn phần mềm quản lý bán hàng.",
      cPrefill: "Các bài 'Top phần mềm tốt nhất' xếp đầu Google thường gắn mã giới thiệu nhận hoa hồng.",
      qPrefill: "Chi phí thực tế, phí khởi tạo ẩn và đánh giá độc lập của từng phần mềm bán hàng thế nào?",
      pdfFile: "tai-lieu/03-Ho-so-Thuc-hanh-Top-Phan-mem-Ban-hang.pdf",
      mdFile: "tai-lieu/03-Ho-so-Thuc-hanh-Top-Phan-mem-Ban-hang.md",
      pdfTitle: "Tải Hồ sơ 03 · Top phần mềm bán hàng & Bảng giá chính chủ (.pdf)",
      mdTitle: "Tải Hồ sơ 03 bản chữ (.md)"
    }
  ],

  /* -------------------- CLIP PHỤ MỞ RỘNG (B2B · 36,0s / 0:36 — Xuất sang Tài liệu & Tổng quan âm thanh) -------------------- */
  b2bClipAdult: {
    id: "b03-extra-clip-b2b",
    mp4Ready: true,
    src: "media/bai03-extra-docs-audio-adult-720p.mp4",
    poster: "media/poster-b2b-adult.jpg",
    vtt: "media/subtitles-b2b-adult.vtt",
    badge: "CLIP MỞ RỘNG · 0:36",
    title: "Xuất báo cáo sang Google Docs (Bài 04) & Nghe Tổng quan bằng âm thanh",
    previewNotice: "Clip mở rộng (0:36) — Xuất báo cáo sang Google Docs & dùng Tổng quan bằng âm thanh",
    scenes: [
      {
        idx: 0,
        label: "0:00 · Xuất sang Tài liệu",
        headline: "XUẤT SANG TÀI LIỆU GOOGLE DOCS",
        imgSrc: "media/illustrations/b2b_export_audio.png",
        note: "Nút Chia sẻ và xuất -> Xuất sang Tài liệu góc trên phải báo cáo.",
        spoken: "“Khi đã kiểm kỹ con số rồi, làm sao đẩy sang Google Docs viết kịch bản bài sau? Góc trên báo cáo, bấm Chia sẻ và xuất rồi chọn Xuất sang Tài liệu để mở file Docs mới.”",
        sticker: "media/stickers/Transparent-04-Ghi-Chep-Nghi-Truoc.png"
      },
      {
        idx: 1,
        label: "0:12 · Dán thẻ chống nhầm",
        headline: "BÁO CÁO THÔ — CHƯA LỌC",
        imgSrc: "media/illustrations/b2b_export_audio.png",
        note: "Đặt Thẻ Đã Kiểm [Giữ] ở dòng 1, dưới gõ BÁO CÁO THÔ — CHƯA LỌC.",
        spoken: "“Mẹo tránh nhầm: đặt thẻ dẫn chứng đã kiểm ở dòng một, ngay dưới gõ dòng Báo cáo thô chưa lọc nhé.”",
        sticker: null
      },
      {
        idx: 2,
        label: "0:20 · Tổng quan âm thanh",
        headline: "NGHE THỬ TỔNG QUAN ÂM THANH",
        imgSrc: "media/illustrations/b2b_export_audio.png",
        note: "Bấm Tạo -> Tổng quan bằng âm thanh để nghe bản tóm tắt khi rảnh tay.",
        spoken: "“Còn lúc đi đường mỏi mắt, bấm Tạo rồi chọn Tổng quan bằng âm thanh để nghe bản tóm tắt.”",
        sticker: null
      },
      {
        idx: 3,
        label: "0:28 · Dò lại đoạn gốc",
        headline: "DÒ LẠI ĐOẠN GỐC TRƯỚC KHI DÙNG",
        imgSrc: "media/illustrations/b2b_export_audio.png",
        note: "Luôn dò lại con số trực tiếp với đoạn gốc trước khi trích dẫn.",
        spoken: "“Nghe xong nhớ dò lại số liệu với đoạn gốc chứ không dùng bản nghe để trích dẫn nhé.”",
        sticker: "media/stickers/Transparent-06-Cam-Kinh-Lup-Kiem-Cuoi.png"
      }
    ]
  }
};
