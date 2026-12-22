# Eng12 HK1 Prep

Ứng dụng web ôn thi trắc nghiệm **Tiếng Anh 12 HK1 (Units 3–5)** gồm **583 câu hỏi** (69 bài tập) đã rà soát kỹ đáp án và giải thích chi tiết bằng tiếng Việt.

- **Live:** https://ziafu000.github.io/eng12-hk1-prep/
- **Stack:** Vite + React + TypeScript + Tailwind CSS (100% static SPA, lưu tiến độ bằng `localStorage`).

## Tính năng chính
- **Luyện tập (Practice):** Lọc theo Unit (3, 4, 5), dạng bài (Vocab & Grammar, Cloze ngắn, Điền mệnh đề, Sắp xếp câu, Đọc hiểu, Đồng nghĩa), trang sách và trạng thái (Chưa làm, Đang sai, Đánh dấu sao, Câu hay nhầm, Chưa có bút đỏ GV). Hỗ trợ chia đôi màn hình bài đọc / câu hỏi trên desktop và thanh xem bài đọc thu gọn trên mobile.
- **Ôn câu sai (Mistake Drill):** Tự động gom các câu làm sai; gỡ khỏi hàng đợi sau 2 lần trả lời đúng liên tiếp (hoặc bấm *Đã thuộc*), kèm nút 1-click luyện 82 câu hay nhầm.
- **Thi thử bấm giờ (Mock Test):** Sinh đề 40 câu / 50 phút cân đối giữa Units 3–5 và đủ dạng bài, chấm thang điểm 10.0 và xem lại giải thích chi tiết.

## Chạy cục bộ
```bash
npm install
npm run dev
npm run build
```
