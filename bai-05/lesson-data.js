/* ==========================================================================
   Dữ liệu Bài 05 (v1.0 — 3 Clip Chuyển Tiếp + Công Tắc Độc Lập + 4 Câu Bản Lề + Xưởng & Đồ Án #5)
   depends_on: B05NB-B0-v2.2, B05NB-B1-v1.4, B05NB-B2-v1.3, B05NB-B2-AUDIT-v1.3, ADR-0017
   Từ vựng đồng bộ (M-20): Ảnh Bảng mẫu chuẩn · Ảnh từng trang · Đúng mẫu / Lệch mẫu · Cặp ảnh Trước – Sau
   Factory: Hung-Course-Factory v1.10 (W-01 · W-02 · W-03 · M-17..M-30)
   ========================================================================== */

window.LESSON_DATA = {
  lessonId: "bai-05-nano-banana",
  lessonBadge: "BÀI 05 · NANO BANANA",
  title: "Tạo & chỉnh sửa bộ ảnh đồng nhất cùng Nano Banana",
  coreTakeaway: "Chốt mẫu trước, vẽ từng trang, so lại từng ảnh.",
  storageKeyAdult: "hung_bai05nb_adult_v1",
  storageKeyStudent: "hung_bai05nb_student_v1",

  /* Màn chào Tầng 1 <= 55 âm tiết (Luật W-01 — đo 35 âm tiết) */
  welcome: {
    badge: "BÀI 05",
    title: "Tạo & chỉnh sửa bộ ảnh đồng nhất cùng Nano Banana",
    tracks: [
      {
        id: "adult",
        badge: "NGƯỜI LỚN",
        title: "Chốt bảng mẫu, vẽ bộ tranh đồng nhất",
        meta: "🎬 3 clip · 7 bước",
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

  /* 1 nguồn tên ngắn thống nhất cho Sidebar trái & Pill báo trang trên Header (M-30) */
  steps: [
    { id: "clip-1", navLabel: "Clip 1 · Chốt mẫu", shortTitle: "Clip 1 · Chốt mẫu", nextLabel: "Sang Công tắc →" },
    { id: "cong-tac", navLabel: "Công tắc mẫu", shortTitle: "Công tắc mẫu", nextLabel: "Sang Clip 2 →" },
    { id: "clip-2", navLabel: "Clip 2 · Vẽ 6 trang", shortTitle: "Clip 2 · Vẽ 6 trang", nextLabel: "Sang Clip 3 →" },
    { id: "clip-3", navLabel: "Clip 3 · Soi & tải", shortTitle: "Clip 3 · Soi & tải", nextLabel: "Sang 4 Câu bản lề →" },
    { id: "ban-le", navLabel: "4 Câu bản lề", shortTitle: "4 Câu bản lề", nextLabel: "Vào Xưởng việc thật →" },
    { id: "xuong", navLabel: "Xưởng việc thật", shortTitle: "Xưởng việc thật", nextLabel: "Sang Đúc kết 4F →" },
    { id: "do-an", navLabel: "4F & Đồ án #5", shortTitle: "4F & Đồ án #5", nextLabel: "Hoàn thành ✓" }
  ],

  /* ==================== 3 CLIP CHUYỂN TIẾP (khớp B2 v1.3 · M-17 · M-18 · M-28) ==================== */
  clips: {
    clip1: {
      id: "clip1",
      mp4Ready: false,
      src: "media/Bai-05-Adult-Clip1-720p.mp4",
      poster: "media/poster-clip1-adult.jpg",
      vtt: "media/subtitles-clip1-adult.vtt",
      durationLabel: "2:21",
      eyebrow: "Clip 1/3 · Chốt & thử Ảnh Bảng mẫu chuẩn (2:21)",
      headline: "Vì sao vẽ rời từng trang hay đổi mặt nhân vật — và cách quán anh Nam chốt Ảnh Bảng mẫu chuẩn trước khi vẽ?",
      bridgeTip:
        "💡 Lưu ý giao diện thật: Trên gemini.google.com tiếng Anh, mục tạo ảnh nằm ở thanh bên trái tên là Images, nút tải bản đầy đủ nằm trong dấu ba chấm (…) → Download (hiện Downloading full size... → Image downloaded). Các clip bài học sẽ quay theo đúng một ngôn ngữ thống nhất khi phát hành.",
      mobileHint: "📱 Bấm phóng ngang để nhìn rõ từng câu lệnh S – C – Q, Ảnh Bảng mẫu chuẩn và nút tải về.",
      chapters: [
        { label: "0:00 · Bẫy nhảy mặt & 3 bước", sec: 0.0 },
        { label: "0:23 · Bảng mẫu chuẩn (Model Sheet)", sec: 22.61 },
        { label: "0:38 · Mở Gemini & tách 2 cột", sec: 37.63 },
        { label: "1:01 · Gõ S–C–Q tạo mẫu & tải", sec: 61.27 },
        { label: "1:47 · Thử đổi dáng Trang 2/6", sec: 106.64 },
        { label: "2:13 · Kết chuyển tiếp Clip 1", sec: 132.52 }
      ],
      scenes: [
        {
          id: "C1_S01",
          chapterLabel: "0:00 · Bẫy nhảy mặt & 3 bước",
          img: "media/illustrations/c1_s01.jpg",
          durationSec: 22.61,
          stickerFile: "Transparent-03-Giat-Minh-Phat-Hien-Bay.png",
          caption:
            "Mình từng vẽ từng trang cho cẩm nang, cứ tưởng gõ kỹ là xong. Nhưng sang trang sau, mặt nhân vật lại đổi khác còn món chuẩn sai chi tiết. Còn đây là bộ sáu trang quán anh Nam làm xong trong một buổi, vẫn nhận ra cùng một nhân viên. Bí quyết gói gọn ba bước: chốt mẫu trước, vẽ từng trang, rồi so lại từng ảnh."
        },
        {
          id: "C1_S02",
          chapterLabel: "0:23 · Bảng mẫu chuẩn (Model Sheet)",
          img: "media/illustrations/c1_s02.jpg",
          durationSec: 15.02,
          stickerFile: "Transparent-01-Chi-Tay-Dan-Chuyen.png",
          caption:
            "Trong hoạt hình, tờ gốc khóa ngoại hình gọi là Bảng mẫu chuẩn (Model Sheet). Trước khi mở Nano Banana, anh Nam tách hai cột: chi tiết phải giữ và phần được đổi."
        },
        {
          id: "C1_S03",
          chapterLabel: "0:38 · Mở Gemini & tách 2 cột",
          img: "media/illustrations/c1_s03.jpg",
          durationSec: 23.64,
          stickerFile: "Transparent-04-Ghi-Chep-Nghi-Truoc.png",
          caption:
            "Trên máy tính, mình mở trang Gemini rồi bấm vào mục tạo hình ảnh ở thanh bên trái. Anh Nam cầm sẵn kịch bản sáu trang từ Bài bốn và hai cột chi tiết vừa lọc trên tay. Thay vì vẽ ngay trang một, mình tạo đúng một Ảnh Bảng mẫu chuẩn trước."
        },
        {
          id: "C1_S04",
          chapterLabel: "1:01 · Gõ S–C–Q tạo mẫu & tải",
          img: "media/illustrations/c1_s04.jpg",
          durationSec: 45.37,
          stickerFile: "Transparent-05-Chong-Cam-Suy-Ngam.png",
          caption:
            "Bây giờ mình gõ câu lệnh theo khung ba ý S – C – Q quen thuộc: S là Situation hoàn cảnh, C là Complication cái khó, Q là Question câu hỏi để tạo tờ ảnh mẫu sạch chữ. Kiểm ảnh mẫu hiện ra đạt rồi, mình bấm nút tải xuống kích thước đầy đủ về máy."
        },
        {
          id: "C1_S05",
          chapterLabel: "1:47 · Thử đổi dáng Trang 2/6",
          img: "media/illustrations/c1_s05.jpg",
          durationSec: 25.88,
          stickerFile: "Transparent-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
          caption:
            "Giờ mình mở chính Ảnh Bảng mẫu chuẩn vừa tạo để giữ nguyên nhân vật làm gốc. Mình thử gõ lệnh giữ nguyên dáng người, chỉ đổi sang cảnh đứng nghiêng nâng ly kiểm cỡ. Nhìn kỹ lại: gương mặt, tóc buộc và tạp dề xanh lá vẫn giữ đúng theo ảnh mẫu."
        },
        {
          id: "C1_S06",
          chapterLabel: "2:13 · Kết chuyển tiếp Clip 1",
          img: "media/illustrations/c1_s06.jpg",
          durationSec: 8.20,
          stickerFile: null,
          caption:
            "Xong bước một: có Ảnh Bảng mẫu chuẩn rồi, giờ mình trả lời hai câu hỏi bên dưới nhé."
        }
      ]
    },

    clip2: {
      id: "clip2",
      mp4Ready: false,
      src: "media/Bai-05-Adult-Clip2-720p.mp4",
      poster: "media/poster-clip2-adult.jpg",
      vtt: "media/subtitles-clip2-adult.vtt",
      durationLabel: "1:33",
      eyebrow: "Clip 2/3 · Neo Ảnh Bảng mẫu chuẩn vẽ trọn 6 Ảnh từng trang (1:33)",
      headline: "Lấy mô tả cảnh từ Bài 04 và luôn quay về Ảnh Bảng mẫu chuẩn gốc để vẽ đủ 6 trang sạch chữ như thế nào?",
      bridgeTip:
        "💡 Lưu ý chạy thử thật (L2 #4): Trong kiểm thử thực tế trên gemini.google.com, mở chính Ảnh Bảng mẫu chuẩn gốc rồi bấm Edit (Describe your edit) mất khoảng 12–25 giây mỗi trang và giữ ổn định hơn hẳn so với gõ nối dài trong luồng chat.",
      mobileHint: "📱 Bấm phóng ngang để xem rõ từng trang 1 → 6 sạch chữ và khung ngang 16:9 đồng bộ.",
      chapters: [
        { label: "0:00 · Sạch chữ & cùng khung 16:9", sec: 0.0 },
        { label: "0:20 · Lấy Bài 4 vẽ Trang 1 & 3", sec: 20.22 },
        { label: "0:49 · Neo mẫu gốc vẽ 4, 5, 6", sec: 49.39 },
        { label: "1:12 · Soi lướt cả 6 ảnh", sec: 72.35 },
        { label: "1:25 · Kết chuyển tiếp Clip 2", sec: 84.95 }
      ],
      scenes: [
        {
          id: "C2_S01",
          chapterLabel: "0:00 · Sạch chữ & cùng khung 16:9",
          img: "media/illustrations/c2_s01.jpg",
          durationSec: 20.22,
          stickerFile: "Transparent-01-Chi-Tay-Dan-Chuyen.png",
          caption:
            "Khi đã có Ảnh Bảng mẫu chuẩn trong tay, giờ mình bắt đầu vẽ trọn bộ sáu Ảnh từng trang. Nhớ giữ hai quy tắc: mọi bức ảnh đều sạch chữ và khóa cùng một khung hình ngang. Còn lời hướng dẫn mình giữ bên chữ để sang Bài sáu ghép lên trang web."
        },
        {
          id: "C2_S02",
          chapterLabel: "0:20 · Lấy Bài 4 vẽ Trang 1 & 3",
          img: "media/illustrations/c2_s02.jpg",
          durationSec: 29.17,
          stickerFile: "Transparent-04-Ghi-Chep-Nghi-Truoc.png",
          caption:
            "Mở kịch bản Bài bốn, mình lấy mô tả cảnh trang một đưa vào khung nhập. Bám đúng Ảnh Bảng mẫu chuẩn rồi dặn rõ: giữ nguyên nhân vật, chỉ đổi dáng chào khách. Tới trang ba là cảnh bày nguyên liệu rời trên khay gỗ sáng màu: hai lát đào, một lát cam, không trân châu."
        },
        {
          id: "C2_S03",
          chapterLabel: "0:49 · Neo mẫu gốc vẽ 4, 5, 6",
          img: "media/illustrations/c2_s03.jpg",
          durationSec: 22.96,
          stickerFile: "Transparent-05-Chong-Cam-Suy-Ngam.png",
          caption:
            "Trang hai mình đã thử ở đoạn trước, giờ mình vẽ tiếp trang bốn, năm và sáu. Luôn quay về đúng Ảnh Bảng mẫu chuẩn để vẽ tiếp, đừng vẽ nối đuôi từ trang vừa xong. Vậy là trọn bộ sáu Ảnh từng trang từ chào khách tới trao ly đã hiện đủ."
        },
        {
          id: "C2_S04",
          chapterLabel: "1:12 · Soi lướt cả 6 ảnh",
          img: "media/illustrations/c2_s04.jpg",
          durationSec: 12.60,
          stickerFile: "Transparent-06-Cam-Kinh-Lup-Kiem-Cuoi.png",
          caption:
            "Nhìn lướt qua cả sáu ảnh cùng khung ngang sạch chữ rất gọn mắt. Nhưng tuyệt đối chưa tải dùng vội trước khi đặt cạnh mẫu gốc soi từng chi tiết nhé."
        },
        {
          id: "C2_S05",
          chapterLabel: "1:25 · Kết chuyển tiếp Clip 2",
          img: "media/illustrations/c2_s05.jpg",
          durationSec: 7.89,
          stickerFile: null,
          caption:
            "Đủ sáu ảnh rồi, mình trả lời hai câu hỏi ngắn trước khi sang bước kiểm cuối nhé."
        }
      ]
    },

    clip3: {
      id: "clip3",
      mp4Ready: false,
      src: "media/Bai-05-Adult-Clip3-720p.mp4",
      poster: "media/poster-clip3-adult.jpg",
      vtt: "media/subtitles-clip3-adult.vtt",
      durationLabel: "1:31",
      eyebrow: "Clip 3/3 · So Đúng mẫu / Lệch mẫu, sửa lỗi thật Trang 4/6 & tải bộ 2K (1:31)",
      headline: "Đặt từng ảnh cạnh Ảnh Bảng mẫu chuẩn, sửa đúng 1 lỗi thật trên Trang 4/6 và kiểm tệp 2K ra sao?",
      bridgeTip:
        "💡 Khoảnh khắc Mình kiểm cuối thật (Cặp Bắt Lỗi #2): Khi bấm nhầm Edit từ Trang 2/6 để vẽ Trang 4/6, ảnh thật chỉ có 1 lát đào trên kẹp và thiếu lát đào thứ 2 trong ly. Chạy lệnh sửa 1 điểm ngay trên ảnh Trang 4/6 (~25,3 giây) đã bổ sung đủ 2 lát đào, giữ nguyên mặt, áo, tạp dề và 1 lát cam.",
      mobileHint: "📱 Bấm phóng ngang để soi cận cảnh cặp Trước – Sau trên Trang 4/6 và nút tải 2K.",
      chapters: [
        { label: "0:00 · Khâu mình kiểm cuối", sec: 0.0 },
        { label: "0:13 · Soi tĩnh 6,5s Trang 4/6", sec: 12.58 },
        { label: "0:33 · Sửa 1 lỗi & tải Trước – Sau", sec: 32.98 },
        { label: "1:04 · Tải đủ 6 tệp 2K & kiểm", sec: 63.54 },
        { label: "1:24 · Chốt 3 bước gọn", sec: 84.34 }
      ],
      scenes: [
        {
          id: "C3_S01",
          chapterLabel: "0:00 · Khâu mình kiểm cuối",
          img: "media/illustrations/c3_s01.jpg",
          durationSec: 12.58,
          stickerFile: "Transparent-02-Khoan-Da-Dung-Lai.png",
          caption:
            "Vẽ xong sáu trang mới là xong phần máy làm, giờ tới khâu mình kiểm cuối. Mình đặt từng Ảnh từng trang cạnh Ảnh Bảng mẫu chuẩn xem đúng mẫu hay lệch mẫu."
        },
        {
          id: "C3_S02",
          chapterLabel: "0:13 · Soi tĩnh 6,5s Trang 4/6",
          img: "media/illustrations/c3_s02.jpg",
          durationSec: 20.40,
          stickerFile: null,
          caption:
            "Ở trang bốn này, mình dừng lại soi kỹ đồng phục lẫn ly trà xem có lệch mẫu không. [Dừng tĩnh 6,5 giây tự soi đối chiếu] Đặt cạnh nhau sẽ thấy ngay ly trà đang thiếu một lát đào vàng bên trong ly."
        },
        {
          id: "C3_S03",
          chapterLabel: "0:33 · Sửa 1 lỗi & tải Trước – Sau",
          img: "media/illustrations/c3_s03.jpg",
          durationSec: 30.56,
          stickerFile: "Transparent-05-Chong-Cam-Suy-Ngam.png",
          caption:
            "Thấy chỗ lệch mẫu rồi, mình mở trình chỉnh sửa ngay trên chính bức ảnh trang bốn. Ra lệnh chỉ thêm đúng một lát đào trong ly và giữ nguyên toàn bộ phần xung quanh. Sửa xong, đặt ảnh mới cạnh Ảnh Bảng mẫu chuẩn rà hết các chi tiết khóa, rồi tải cả ảnh Trước lẫn ảnh Sau về máy làm minh chứng."
        },
        {
          id: "C3_S04",
          chapterLabel: "1:04 · Tải đủ 6 tệp 2K & kiểm",
          img: "media/illustrations/c3_s04.jpg",
          durationSec: 20.80,
          stickerFile: "Transparent-08-Hai-Tay-Gio-Like.png",
          caption:
            "Kiểm đạt rồi, mình bấm nút tải xuống kích thước đầy đủ cho trọn sáu tệp. Mở thư mục trên máy kiểm lại độ nét 2K và đánh số trang rõ ràng. Giờ toàn bộ ảnh sạch chữ đã sẵn sàng mang sang Bài sáu dựng trang web."
        },
        {
          id: "C3_S05",
          chapterLabel: "1:24 · Chốt 3 bước gọn",
          img: "media/illustrations/c3_s05.jpg",
          durationSec: 7.12,
          stickerFile: null,
          caption:
            "Nhớ ba bước gọn: chốt mẫu trước, vẽ từng trang, rồi so lại từng ảnh."
        }
      ]
    }
  },

  /* Ghi chú chuyên sâu trong <details> (Tầng 2 gọn sạch — KHÔNG gắn nhãn "Tầng 2") */
  scienceNotes: {
    summary: "Vì sao cách làm này hiệu quả? & Lưu ý kỹ thuật quan trọng từ Google",
    points: [
      {
        title: "1. Nguồn gốc phương pháp Bảng mẫu chuẩn (Model Sheet)",
        body: "Các xưởng hoạt hình như Walt Disney Animation Studios dùng bảng mẫu chuẩn để mọi họa sĩ vẽ nhân vật luôn khớp nhau (on model — Thomas & Johnston, 1981, ISBN 0-89659-232-4). Khóa học chuyển hóa nguyên lý này thành quy trình 3 bước trên Nano Banana: gom nhân vật và đạo cụ chuẩn vào một Ảnh Bảng mẫu chuẩn trước, vẽ từng trang sau, rồi đặt cạnh mẫu gốc để kiểm và sửa."
      },
      {
        title: "2. Quy định độ tuổi, độ phân giải & dấu nhận diện Google Help (14286560 & 1350409)",
        body: "Tại Việt Nam, ngưỡng tự quản lý tài khoản Google là 15+. Tạo ảnh cơ bản trên mô hình cũ mở cho người đủ tuổi tối thiểu (13+ / VN 15+), nhưng tải ảnh lên để chỉnh sửa, ghép nhiều ảnh và dùng Nano Banana 3 bắt buộc tài khoản 18+. Bản tải kích thước đầy đủ (Download) trên gói Google AI Pro hỗ trợ độ phân giải 2K và tự nhúng dấu mờ kỹ thuật số vô hình SynthID."
      },
      {
        title: "3. Ranh giới đạo đức & bản quyền",
        body: "Tuyệt đối không tải ảnh khuôn mặt thật của nhân viên, khách hàng hay người quen để ghép vào tranh AI. Không yêu cầu AI vẽ nhân vật có bản quyền hoặc thêm câu lệnh phong cách phim hãng khác; với ảnh đồ ăn thức uống nội bộ, dùng tranh minh họa rõ ràng và sạch chữ nhỏ, sạch giá tiền."
      }
    ]
  },

  /* ==================== TRANG 2 / 7: CÔNG TẮC TÍN HIỆU ĐỘC LẬP (1:1 VỚI B1 v1.4 & B2 v1.3) ==================== */
  signalSwitch: {
    eyebrow: "TRANG 2 / 7 · ĐỐI CHIẾU HAI CÁCH LÀM",
    title: "Cùng câu chuyện quán trà anh Nam — gạt công tắc để thấy khác biệt",
    modeALabel: "Vẽ rời từng trang",
    modeBLabel: "Chốt Bảng mẫu chuẩn trước",
    captionA: "Gõ từng câu lệnh riêng lẻ không có ảnh gốc dễ làm nhân vật trôi dáng và món nước sai công thức.",
    captionB: "Chốt trước 1 Ảnh Bảng mẫu chuẩn giúp mọi trang bám chung một điểm tựa để đối chiếu và sửa đúng 1 chỗ.",
    metrics: [
      {
        label: "1. Nhân viên tạp dề xanh",
        modeAValue: "Hay đổi gương mặt",
        modeANote: "Dễ đổi gương mặt, màu áo giữa các trang",
        modeBValue: "Giữ đúng dáng mẫu",
        modeBNote: "Có ảnh mẫu làm chuẩn giữ dáng nhân vật và tạp dề xanh"
      },
      {
        label: "2. Ly trà đào chuẩn",
        modeAValue: "Dễ sai công thức",
        modeANote: "Dễ lỡ thêm trân châu hoặc sai số lát trái cây",
        modeBValue: "Khóa đúng nguyên liệu",
        modeBNote: "Khóa sẵn hai lát đào, một lát cam, không trân châu"
      },
      {
        label: "3. Cách sửa khi thấy lệch",
        modeAValue: "Khó biết sửa thế nào",
        modeANote: "Sửa từng trang rời rạc không có chuẩn để so",
        modeBValue: "So mẫu sửa đúng 1 chỗ",
        modeBNote: "Đặt cạnh Ảnh Bảng mẫu chuẩn sửa đúng một chỗ lệch"
      }
    ]
  },

  /* ==================== 3 TRẠM CÂU HỎI (8 CÂU — ĐÁP ÁN CÂN BẰNG 2A·2B·2C·2D · TỶ LỆ <= 1.25x) ==================== */
  activities: [
    {
      id: "quiz-clip1",
      kind: "quiz",
      questionsAdult: [
        {
          id: "qc1_1",
          prompt: "Vì sao trước khi vẽ 6 Ảnh từng trang, anh Nam phải tạo và tải về Ảnh Bảng mẫu chuẩn trước?",
          options: [
            "Để khóa chung khuôn mặt, trang phục, đạo cụ và tỷ lệ cho mọi trang sau bám theo.",
            "Vì công cụ Nano Banana không cho phép mở khung nhập lệnh nếu thiếu ảnh đính kèm trước.",
            "Để ứng dụng tự động in sẵn hết sáu trang minh họa chỉ bằng một lần bấm.",
            "Vì khi tải ảnh mẫu về máy xong thì mọi ảnh sau đều tự có chữ tiếng Việt."
          ],
          answer: 0,
          explanations: [
            "Chính xác! Có Ảnh Bảng mẫu chuẩn làm gốc thì 6 trang sau mới giữ đồng nhất và có chuẩn để so khi bị lệch.",
            "Chưa đúng. Bạn vẫn tạo ảnh từ chữ được, nhưng thiếu ảnh mẫu làm chuẩn thì nhân vật dễ biến đổi qua từng trang.",
            "Chưa đúng. Công cụ vẫn tạo từng trang một theo mô tả cảnh mới dựa trên Ảnh Bảng mẫu chuẩn chứ không tự chế cả bộ.",
            "Chưa đúng. Bài 05 giữ tranh sạch chữ hoàn toàn để sang Bài 06 mới ghép chữ lên khung Web."
          ]
        },
        {
          id: "qc1_2",
          prompt: "Khi chuẩn bị phần chữ ở bước Mình nghĩ trước cho nhân vật và ly trà, cần tách rõ hai nhóm nào?",
          options: [
            "Nhóm ảnh nền sáng với nhóm ảnh nền tối để ghép vào máy cho dễ nhìn.",
            "Nhóm chữ tiêu đề cỡ lớn với nhóm bảng giá món để chèn thẳng vào tranh.",
            "Nhóm ảnh có mặt người thật với nhóm ảnh chụp điện thoại làm tư liệu gốc.",
            "Chi tiết phải giữ cố định xuyên suốt với chi tiết được phép đổi theo từng trang."
          ],
          answer: 3,
          explanations: [
            "Chưa đúng. Màu nền chung nằm trong phần giữ đồng nhất nét minh họa chứ không chia thành hai nhóm như vậy.",
            "Chưa đúng. Toàn bộ bộ ảnh Bài 05 giữ sạch chữ và không in bảng giá lên tranh AI.",
            "Chưa đúng. Bài 05 chỉ dùng nhân vật minh họa hư cấu do mình tự mô tả, tuyệt đối không tải mặt người thật.",
            "Chính xác! Tách rõ phần khóa cứng (gương mặt, áo, tạp dề, món chuẩn) và phần được đổi (dáng đứng, bối cảnh từng trang) giúp lệnh tạo ảnh rất chắc."
          ]
        }
      ]
    },
    {
      id: "quiz-clip2",
      kind: "quiz",
      questionsAdult: [
        {
          id: "qc2_1",
          prompt: "Khi đính kèm Ảnh Bảng mẫu chuẩn vẽ tiếp Trang 4, Trang 5 và Trang 6, cách nào ít lệch mẫu nhất?",
          options: [
            "Bấm chỉnh sửa nối đuôi từ trang vừa tạo xong để công cụ nhớ tiếp bối cảnh cũ.",
            "Luôn quay về đúng Ảnh Bảng mẫu chuẩn gốc rồi mới đổi cảnh theo mô tả từng trang.",
            "Đổi sang tỷ lệ khung hình dọc ở trang giữa rồi gộp lại ở trang cuối cùng.",
            "Xóa bỏ hết phần mô tả trang phục để công cụ tự sáng tạo dáng mới cho phong phú."
          ],
          answer: 1,
          explanations: [
            "Chưa đúng. Vẽ nối đuôi từ trang trung gian dễ làm lỗi nhỏ tích tụ sang các trang sau (như Trang 4 bị mất lát đào khi đi từ Trang 2).",
            "Chính xác! Quay về neo đúng Ảnh Bảng mẫu chuẩn gốc ở mỗi trang giúp giữ mặt, đồng phục và đạo cụ ổn định nhất.",
            "Chưa đúng. Cả bộ ảnh phải khóa chung một tỷ lệ khung hình để ghép Web ở Bài 06 không bị xô lệch.",
            "Chưa đúng. Phần trang phục là chi tiết phải giữ cố định trong suốt bộ ảnh."
          ]
        },
        {
          id: "qc2_2",
          prompt: "Vì sao trong Bài 05 toàn bộ 6 Ảnh từng trang đều phải sạch chữ và khóa cùng một tỷ lệ khung hình?",
          options: [
            "Vì trang web ở Bài 06 chỉ nhận tệp ảnh vuông và không hiển thị được chữ viết.",
            "Vì ảnh sạch chữ giúp công cụ tự động thêm hạt trân châu và món mới đẹp hơn.",
            "Để chữ không bị méo dấu và sang Bài 06 ghép chữ lên khung hình Web không xô lệch.",
            "Để mỗi trang một cỡ khung khác nhau tạo cảm giác sinh động khi lật trên điện thoại."
          ],
          answer: 2,
          explanations: [
            "Chưa đúng. Trang web ở Bài 06 dùng tốt khung ngang 16:9 và hiển thị chữ rõ nét hơn hẳn chữ vẽ trực tiếp trong tranh.",
            "Chưa đúng. Ly trà đào chuẩn tuyệt đối không tự ý thêm trân châu; sạch chữ là để giữ ảnh chuẩn và dễ ghép chữ.",
            "Chính xác! Tránh lỗi AI vẽ méo dấu tiếng Việt nhỏ và giữ kích thước khung hình đồng bộ khi đưa vào Bài 06.",
            "Chưa đúng. Mỗi trang một cỡ khung sẽ làm bố cục trang web bị nhảy giật thiếu chuyên nghiệp."
          ]
        }
      ]
    },
    {
      id: "quiz-hinge",
      kind: "quiz",
      questionsAdult: [
        {
          id: "q1",
          prompt: "Vì sao các xưởng hoạt hình chốt Ảnh Bảng mẫu chuẩn bằng hình trước, thay vì chỉ ghi mô tả nhân vật bằng chữ?",
          options: [
            "Vì chỉ cần ghi năm chữ mô tả bằng văn bản là công cụ vẽ luôn giữ y hệt một gương mặt suốt mười trang.",
            "Vì lời chữ có thể hiểu thành nhiều nét mặt khác nhau, còn hình mẫu giúp cả quá trình bám và so một chuẩn chung.",
            "Vì mỗi lần bạn đổi mô tả hành động từ trang một sang trang hai, công cụ tự động đổi sang một nhân vật mới hẳn.",
            "Vì có hình mẫu thì công cụ không bao giờ vẽ nhầm chi tiết nào nữa nên người học khỏi cần kiểm lại sau khi vẽ."
          ],
          answer: 1,
          explanations: [
            "Chưa đúng. Chỉ gõ văn bản rời từng trang thường khiến khuôn mặt, kiểu tóc và trang phục thay đổi qua mỗi lần tạo.",
            "Chính xác! Hình mẫu chốt sẵn một chuẩn thị giác rõ ràng để các trang sau bám theo và đặt cạnh so sánh khi kiểm cuối.",
            "Chưa đúng. Công cụ có thể giữ cùng một nhân vật nếu ta cung cấp đúng Ảnh Bảng mẫu chuẩn làm điểm tựa.",
            "Chưa đúng. Dù có hình mẫu, AI vẫn có thể vẽ sót chi tiết công thức nên luôn cần bước Mình kiểm cuối."
          ]
        },
        {
          id: "q2",
          prompt: "Vì sao khi vẽ bộ Ảnh từng trang ở Bài 05, ta giữ tranh sạch chữ và không in bảng giá nhỏ lên ảnh?",
          options: [
            "Vì giữ ảnh không chữ giúp dung lượng tệp nhẹ đi đáng kể khi tải bản đầy đủ về lưu trữ trên máy tính.",
            "Vì trình tạo ảnh Nano Banana hoàn toàn không thể viết bất kỳ chữ cái hay con số nào lên trên bề mặt bức ảnh.",
            "Vì chữ nhỏ và giá tiền trên ảnh dễ sai dấu hoặc nhảy số, nên giữ sạch chữ để sang Bài 06 ghép lên Web cho chuẩn.",
            "Vì khi ảnh có sẵn chữ ở góc thì bạn không thể đưa ảnh đó vào giao diện trang Web tương tác ở Bài 06."
          ],
          answer: 2,
          explanations: [
            "Chưa đúng. Dung lượng tệp ảnh tải về 2K chủ yếu phụ thuộc độ phân giải bức ảnh chứ không vì vài chữ trên hình.",
            "Chưa đúng. Công cụ vẫn viết được chữ nhưng dễ sai dấu tiếng Việt nhỏ hoặc gõ nhầm số liệu quan trọng.",
            "Chính xác! Tách phần ảnh sạch chữ ở Bài 05 và phần lời dẫn chính xác từ Bài 04 để sang Bài 06 ghép lên Web là sạch và dễ sửa nhất.",
            "Chưa đúng. Bạn vẫn đưa được vào Web, nhưng nếu chữ trên ảnh bị sai dấu thì sửa từng ảnh sẽ mất công hơn nhiều."
          ]
        },
        {
          id: "q3",
          prompt: "Khi làm bộ tranh cẩm nang nhân viên hoặc sản phẩm cửa hàng, cách làm nào đúng nguyên tắc đạo đức và bản quyền?",
          options: [
            "Chụp ảnh khuôn mặt thật của nhân viên hoặc khách quen chưa xin phép rồi tải lên AI ghép vào từng trang cẩm nang quán.",
            "Tải ảnh diễn viên nổi tiếng trên mạng làm mẫu gốc rồi gõ thêm yêu cầu AI vẽ y hệt nét nhân vật phim hoạt hình nổi tiếng.",
            "Dùng AI tạo ảnh ly trà có thêm nhiều trái cây hơn hẳn ly bán thật rồi đăng thay ảnh chụp thật để thu hút khách mua hàng.",
            "Dùng nhân vật minh họa hư cấu do mình tự đặt bảng mẫu, giữ ảnh minh họa sạch sẽ và ghi rõ khi chia sẻ trong nội bộ."
          ],
          answer: 3,
          explanations: [
            "Chưa đúng. Không tải hoặc ghép khuôn mặt người thật vào công cụ AI để bảo vệ quyền riêng tư và an toàn hình ảnh.",
            "Chưa đúng. Dùng người nổi tiếng và nét nhân vật có bản quyền vi phạm cả quyền hình ảnh cá nhân lẫn bản quyền xưởng phim.",
            "Chưa đúng. Dùng ảnh AI tô vẽ quá sự thật làm ảnh quảng cáo bán hàng vi phạm sự trung thực thương mại với khách.",
            "Chính xác! Nhân vật minh họa hư cấu kèm công thức trung thực cho cẩm nang nội bộ vừa an toàn, vừa rèn trọn kỹ năng."
          ]
        },
        {
          id: "q4",
          prompt: "Sau khi yêu cầu Nano Banana sửa đúng một chi tiết lệch mẫu trên Ảnh từng trang, bước tiếp theo là gì?",
          options: [
            "Đặt ảnh mới cạnh Ảnh Bảng mẫu chuẩn để rà lại toàn bộ chi tiết khóa, tránh trường hợp AI đổi lây màu áo hay gương mặt.",
            "Bấm tải ngay ảnh mới về dùng luôn vì trình chỉnh sửa chỉ tác động đúng chỗ bạn vừa khoanh chứ không chạm phần xung quanh.",
            "Thay đổi tỷ lệ khung hình sang dạng dọc cho tấm ảnh đó rồi ghép chung với các tấm ngang ở các trang còn lại của bộ ảnh.",
            "Bỏ hẳn toàn bộ bộ ảnh cũ đi để viết lại một bảng mẫu mới hoàn toàn khác cho riêng trang vừa gặp chi tiết lệch mẫu."
          ],
          answer: 0,
          explanations: [
            "Chính xác! AI chỉnh sửa đôi khi làm đổi nhẹ ánh sáng hoặc trang phục xung quanh, nên sửa xong phải rà lại toàn bộ chi tiết khóa rồi mới tải.",
            "Chưa đúng. Ngay cả khi chỉ sửa 1 điểm, công cụ vẫn dựng lại ảnh mới nên có thể vô tình làm lệch chi tiết vốn đã đúng.",
            "Chưa đúng. Làm khác tỷ lệ khung hình sẽ gây lệch bố cục khi ghép trọn bộ trang ở Bài 06.",
            "Chưa đúng. Ta đã có Ảnh Bảng mẫu chuẩn ổn định; chỉ cần rà lại sau khi sửa, không cần bỏ cả bộ mẫu."
          ]
        }
      ]
    }
  ],

  /* ==================== TRANG 6 / 7: XƯỞNG VIỆC THẬT & 3 KỊCH BẢN MẪU ==================== */
  workshop: {
    introText: "Chọn nguồn kịch bản Bài 04, khóa Chi tiết phải giữ / được đổi, rồi ghi nhật ký bộ ảnh 2K và Cặp ảnh Trước – Sau.",
    toolBoxNote:
      "Mở https://gemini.google.com trên máy tính (tài khoản 18+ cho chỉnh sửa & Nano Banana 3) → mục Tạo ảnh / Images ở thanh bên trái. Sau mỗi lượt tạo, quay về Ảnh Bảng mẫu chuẩn gốc bấm Edit (hoặc đính ảnh mẫu), kiểm lại đủ rồi bấm More options (…) → Download (2K).",
    samplePacks: [
      {
        id: "pack-1",
        label: "Mẫu 01 · Quán trà anh Nam (6 trang)",
        file: "tai-lieu/01-Kich-ban-Cam-nang-Quan-Tra-Anh-Nam-6-trang.md",
        chuDe: "Cẩm nang nhân viên mới Quán trà anh Nam (6 trang)",
        scqS: "Tôi cần tạo bộ 6 ảnh minh họa cẩm nang cho nhân viên mới quán trà, sạch chữ và cùng khung ngang 16:9 dựa theo kịch bản Bài 04.",
        scqC: "Nếu vẽ rời từng trang thì nhân vật dễ đổi gương mặt, đổi màu tạp dề hoặc vẽ sai công thức ly trà đào chuẩn.",
        scqQ: "Làm sao chốt 1 Ảnh Bảng mẫu chuẩn sạch chữ cho nhân vật và ly trà đào để vẽ đồng nhất cả 6 trang?",
        chiTietGiu:
          "Nhân viên nữ trẻ hư cấu (tóc đen buộc gọn, áo sơ mi trắng tay xắn, tạp dề xanh lá trầm trơn không chữ, quần tối màu); ly trà đào thủy tinh trong suốt (nước trà vàng cam, đá viên, đúng 2 lát đào vàng, 1 lát cam tươi, không trân châu; Trang 2 ly rỗng, Trang 3 nguyên liệu rời); nét minh họa ấm, ánh sáng vàng dịu, khung ngang 16:9 sạch chữ.",
        chiTietDoi:
          "Trang 1: Đứng sau quầy gỗ đặt hai tay gọn chào khách.\nTrang 2: Đứng nghiêng nâng ly thủy tinh rỗng ngang tầm mắt kiểm cỡ.\nTrang 3: Cảnh cận bày bình trà, đĩa 2 lát đào vàng và 1 lát cam trên khay gỗ.\nTrang 4: Dùng kẹp gắp đặt lát đào vàng vào ly trà đã có đá.\nTrang 5: Cầm khăn vải trắng lau nhẹ thành ly trà đào hoàn chỉnh, mắt soi kiểm tra.\nTrang 6: Hai tay nâng khay gỗ nhỏ đặt ly trà đào hoàn chỉnh mỉm cười trao khách."
      },
      {
        id: "pack-2",
        label: "Mẫu 02 · Kho hàng An Tâm (6 trang)",
        file: "tai-lieu/02-Kich-ban-Cam-nang-Dong-goi-Don-hang-6-trang.md",
        chuDe: "Cẩm nang đóng gói đơn hàng online Kho hàng An Tâm (6 trang)",
        scqS: "Tôi cần bộ 6 tranh minh họa quy trình đóng gói bình giữ nhiệt đúng chuẩn chống sốc cho nhân viên kho mới.",
        scqC: "Vẽ từng trang rời dễ đổi màu áo đồng phục hoặc biến đổi kiểu hộp carton, làm sai nhận diện đồ vật chuẩn.",
        scqQ: "Làm sao chốt 1 Ảnh Bảng mẫu chuẩn khóa nhân viên kho, bình giữ nhiệt màu be và hộp carton nâu trơn để vẽ đồng nhất 6 bước?",
        chiTietGiu:
          "Nhân viên nam trẻ hư cấu (tóc ngắn gọn, áo polo xanh dương đậm thẻ tên trơn, quần tối màu); bình giữ nhiệt màu be kèm đúng 2 nắp phụ; hộp carton nâu trơn không chữ; bàn đóng gói gỗ nhạt, ánh sáng trắng đều; nét 2D rõ sạch, khung ngang 16:9 sạch chữ.",
        chiTietDoi:
          "Trang 1: Bày bình màu be và 2 nắp phụ lên bàn gỗ trước khi gói.\nTrang 2: Quấn màng xốp hơi quanh thân bình và từng nắp phụ.\nTrang 3: Xếp bình vào giữa hộp carton, chèn giấy tổ ong xung quanh.\nTrang 4: Dùng băng keo dán kín mép hộp theo hình chữ H.\nTrang 5: Cầm phiếu trắng trơn đặt thẳng chính giữa mặt trên nắp hộp.\nTrang 6: Đặt gọn các hộp đã dán kín vào rổ nhựa xanh giao hàng."
      },
      {
        id: "pack-3",
        label: "Mẫu 03 · Truyện An toàn mạng (6 trang)",
        file: "tai-lieu/03-Kich-ban-Truyen-tranh-An-toan-Mang-6-trang.md",
        chuDe: "Truyện tranh 6 trang An toàn mạng khi nhận link lạ (Học đường)",
        scqS: "Tôi cần vẽ bộ truyện tranh 6 trang hướng dẫn cách xử lý khi nhận tin nhắn trúng thưởng kèm đường dẫn lạ.",
        scqC: "Vẽ nhiều khung liên tiếp rất dễ làm nhân vật chính thay đổi kiểu tóc hoặc màu áo qua từng trang truyện.",
        scqQ: "Làm sao khóa nhân vật bạn Bảo và không gian bàn học gỗ sáng trên Ảnh Bảng mẫu chuẩn trước khi vẽ 6 trang?",
        chiTietGiu:
          "Nhân vật chính Bảo (học sinh hư cấu 13 tuổi, tóc đen ngắn gọn, áo thun cổ tròn màu vàng đất không chữ, quần tối màu); bàn học gỗ sáng có máy tính xách tay vỏ bạc, không khung thoại hay chữ viết trên ảnh; phong cách truyện tranh sáng ấm, khung ngang 16:9 sạch chữ.",
        chiTietDoi:
          "Trang 1: Ngồi bàn học đọc tin nhắn trên màn hình trống trơn với vẻ ngạc nhiên.\nTrang 2: Giơ ngón tay ra hiệu dừng lại, ánh mắt cân nhắc cẩn thận.\nTrang 3: Khoanh tay trước ngực kiểm tra kỹ, không chạm vào chuột máy tính.\nTrang 4: Quay sang hỏi mẹ (áo xanh nhạt trơn) đứng cạnh bàn học.\nTrang 5: Mẹ chỉ tay vào biểu tượng khóa bảo mật trên màn hình, Bảo gật đầu.\nTrang 6: Bảo mỉm cười tự tin khép gọn nắp máy tính trên bàn học sạch sẽ."
      }
    ],
    instructorDefectSample: {
      modelImg: "media/lab/01-luot1-bang-mau-chuan.png",
      defectImg: "media/lab/05-trang-4-6-truoc-loi.png",
      fixedRefImg: "media/lab/08-trang-4-6-sau-sua.png",
      sourceNote: "Nguồn ảnh thử nghiệm giảng viên cấp (chạy thử thật trên gemini.google.com ngày 18/12/2026): Trang 4/6 quán trà anh Nam bị thiếu lát đào thứ 2 bên trong ly."
    },
    acceptanceSamples: [
      {
        status: "ĐẠT · Nhánh A",
        title: "Mẫu 1: Tự phát hiện lệch mẫu thật ở Trang 4/6 & sửa đủ 2 lát đào",
        body: "Khóa nhân viên nữ áo trắng tạp dề xanh lá trơn + công thức ly theo từng công đoạn. Ở Trang 4/6, phát hiện AI chỉ vẽ 1 lát đào trên kẹp mà thiếu lát đào trong ly → mở Edit sửa đúng 1 điểm thêm lát đào vào ly → rà lại toàn bộ mặt, áo, tạp dề và 1 lát cam → tải 04-sau-sua (2K) làm Cặp ảnh Trước – Sau."
      },
      {
        status: "ĐẠT · Nhánh B",
        title: "Mẫu 2: Bộ ảnh riêng đúng chuẩn ngay từ đầu → luyện sửa ảnh lỗi giảng viên cấp",
        body: "Bộ 6 ảnh Kho hàng An Tâm tạo xong đồng nhất áo polo xanh dương, bình màu be, 2 nắp phụ, sạch chữ (Đạt thực hành). Để đủ Cặp Bắt Lỗi #2 cho phần Hậu trường Đồ án, học viên mở ảnh lỗi thật do giảng viên cấp (Trang 4/6 thiếu lát đào trong ly), tự viết lệnh sửa 1 chỗ trên Nano Banana và nộp ảnh Sau đã sửa (2K)."
      },
      {
        status: "CHƯA ĐẠT",
        title: "Mẫu 3: Ghép ảnh selfie chủ quán & nhồi bảng giá nhỏ lên tranh",
        body: "Tải ảnh chụp chân dung thật của nhân viên/chủ quán ghép vào tranh và bắt AI viết bảng giá 5 món tiếng Việt nhỏ xíu lên góc ảnh → Vi phạm nguyên tắc không dùng mặt người thật và làm chữ nhỏ méo dấu; phải đổi sang nhân vật hư cấu và tách chữ sang Bài 06."
      },
      {
        status: "CHƯA ĐẠT",
        title: "Mẫu 4: Vẽ rời không có Ảnh Bảng mẫu chuẩn & sửa xong quên rà toàn ảnh",
        body: "Gõ 6 câu lệnh rời không đính ảnh mẫu khiến nhân vật mỗi trang một kiểu tóc; khi sửa màu cốc lại tải luôn không kiểm xem màu tạp dề có bị đổi lây không → Thiếu điểm neo Model Sheet và bỏ sót bước Mình kiểm cuối."
      }
    ],
    ethicalGuardText:
      "Lưu ý trước khi gửi Gia sư & nộp phần Hậu trường Đồ án: Tuyệt đối không tải hoặc ghép mặt người thật; giữ tranh sạch chữ nhỏ và sạch giá. Phải đối chiếu từng Ảnh từng trang với cả Ảnh Bảng mẫu chuẩn lẫn Mô tả cảnh minh họa và Căn cứ trích dẫn từ kịch bản Bài 04; sau mỗi lần sửa 1 chi tiết phải rà lại toàn bộ đặc điểm khóa và bấm tải bản kích thước đầy đủ kiểm tệp thật trên máy."
  }
};
