# Luyện đề Tiếng Anh 8

Web luyện đề cuối học kì 1 môn Tiếng Anh lớp 8, bám sách Global Success (Unit 1–6).

- **Luyện đề:** 4 đề, mỗi đề 40 câu, 60 phút, có đề trộn ngẫu nhiên. Bài tự lưu khi thoát ra.
- **Chấm và chữa:** điểm thang 10, lời giải từng câu, lỗi sai chính của bài.
- **Ôn tập:** quy tắc, bẫy hay gặp, bài luyện theo từng phần, sổ lỗi sai.
- **Từ vựng:** 120 từ có phiên âm và ví dụ, 4 trò chơi: Lật thẻ, Mưa từ, Ghép đôi, Đánh vần.
- **Thống kê:** điểm qua các lần thi, lỗi hay gặp, tỉ lệ đúng theo Unit.

Tiến độ lưu trên trình duyệt của người học, không gửi đi đâu. Bài nghe dùng giọng đọc có sẵn trên máy.

## Nguồn nội dung

Câu hỏi được soạn mới theo cấu trúc các đề phổ biến, không sao chép đề của trang nào. Khi thêm đề từ nguồn khác, hãy chắc rằng bạn được phép đăng lại.

## Thêm đề mới

1. Chép `data/exams/de-04.js` thành `data/exams/de-05.js`, đổi `id`, `title`, `topic` và nội dung.
2. Thêm hai chỗ trong `data/exams/index.js`: dòng `import` và tên đề trong mảng.
3. Chạy `node tools/check.mjs`. Công cụ sẽ chỉ ra câu nào thiếu lời giải, thiếu đáp án hoặc sai định dạng.

Quy ước:

| Dạng câu | Cách viết |
|---|---|
| Trắc nghiệm | `o: ['đáp án đúng', 'sai', 'sai', 'sai']`. Đáp án đúng luôn đứng đầu, web tự xáo |
| Phát âm | Gạch chân bằng ngoặc vuông: `'c[oo]k'` |
| Tìm lỗi sai | Đúng 4 phần `[...]` trong câu, `wrong: 0` đến `3` là vị trí phần sai |
| Dạng của từ | `a: ['đáp án', 'cách viết khác nếu có']` |
| Sắp xếp câu | `words: [...]`, `a: ['câu đúng']`, thêm `end: '?'` nếu là câu hỏi |
| Đoạn văn điền từ | Đánh dấu chỗ trống bằng `{1}` đến `{5}` |

Mỗi câu cần `skill` (khoá trong `data/skills.js`), `unit` (1–6) và `ex` (lời giải). Vì đáp án bị xáo, lời giải nên nhắc nội dung chứ không nhắc chữ cái A, B, C, D.

## Chạy trên máy

```
npx http-server -p 8128
```
