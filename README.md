# Đảo Tiếng Anh 8

Web luyện đề và ôn tập Tiếng Anh theo kiểu game arcade. Dự định làm cho lớp 8 đến lớp 12; hiện có lớp 8, học kì 1 (Unit 1–6 sách Global Success).

- **Đảo 3D:** trang chủ, kéo để xoay, bấm vào công trình để vào từng khu. Máy không chạy được 3D thì hiện các nút phẳng.
- **Luyện đề:** mỗi đề là một máy arcade, 40 câu, 60 phút, có đề trộn. Bài tự lưu khi thoát ra, đáp án đổi chỗ mỗi lượt.
- **Chấm và chữa:** điểm thang 10, lời giải từng câu, lỗi sai chính. Câu sai tự vào lịch ôn.
- **Nhiệm vụ hôm nay:** phiên ôn gồm từ đến hạn, câu từng làm sai và từ mới.
- **Từ vựng:** 120 từ có hình pixel chuyển động, giọng đọc và ví dụ, xếp thành bản đồ 6 vùng đất, mỗi vùng 2 chặng 10 từ và một trùm. Bốn trò chơi: Bắn từ, Tìm cặp, Đánh vần, Lật thẻ.
- **Ôn tập:** 18 chủ điểm, quy tắc bị che để tự nhớ lại, cặp câu đúng và bẫy, bài luyện có đọc câu hoàn chỉnh.
- **Thành tích:** cấp, chuỗi ngày, lịch ôn 7 ngày tới, điểm qua các lần thi, lỗi hay gặp.

Tiến độ lưu trên trình duyệt của người học, không gửi đi đâu. Giọng đọc là file Anh-Anh tạo sẵn trong `audio/`, thiếu file mới dùng giọng của máy. Hiệu ứng âm thanh tạo bằng Web Audio, hình tạo từ emoji của máy nên không cần tải file.

## Cách lịch ôn hoạt động

- **Active recall:** từ mới được xem một lần, sau đó phải tự nhớ ra: nghe rồi chọn hình, nhìn hình rồi gõ từ. Những lần sau khó dần: nghe rồi viết, điền vào câu. Câu trắc nghiệm giấu lựa chọn để nghĩ trước.
- **Spaced repetition:** nhớ đúng thì hẹn lại sau khoảng 1, 3, 8, 20 ngày rồi xa hơn. Cần gợi ý hoặc gõ sai một chữ thì hẹn gần hơn. Quên thì quay về đầu và gặp lại ngay trong phiên.
- Chơi trước hạn không làm giãn lịch, vì ôn dồn không giúp nhớ lâu hơn.
- Nhiệm vụ đưa ra tối đa 10 từ mới mỗi ngày. Các con số này nằm trong `js/srs.js`.

## Nguồn nội dung

Câu hỏi được soạn mới theo cấu trúc các đề phổ biến, không sao chép đề của trang nào. Khi thêm đề từ nguồn khác, hãy chắc rằng bạn được phép đăng lại.

## Thêm đề mới

1. Chép `data/exams/de-04.js` thành `data/exams/de-05.js`, đổi `id`, `title`, `topic`, `pics` (hình trên màn máy arcade) và nội dung.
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

## Thêm từ hoặc đổi hình

Từ nằm trong `data/vocab.js`, hình nằm trong `data/pics.js`. Mỗi hình là vài emoji cách nhau bằng dấu cách, thêm kí hiệu ở cuối để chuyển động, ví dụ `load: '📦> 🚚'`. Bảng kí hiệu ở đầu file. Mở `tools/pics.html` để xem tất cả hình cùng lúc.

## Giọng đọc

Mọi từ, câu ví dụ, câu hỏi và bài nghe được đọc sẵn bằng [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (giấy phép Apache 2.0). Từ vựng đọc theo đúng phiên âm trong `data/vocab.js`. Sau khi thêm đề hoặc thêm từ, tạo giọng cho phần mới (cần Windows và Node):

```
npm install kokoro-js --ignore-scripts        # chạy ở một thư mục ngoài repo
node tools/voice/make.mjs <thư mục đó>
```

Lần đầu công cụ tải mô hình 92 MB. Muốn đổi giọng thì chạy `node tools/voice/audition.mjs <thư mục đó>` để nghe thử, sửa `CAST` trong `tools/voice/kokoro.mjs`, rồi chạy lại `make.mjs` với `--all`. Tên riêng đọc sai thì thêm phiên âm vào bảng `SAY` cùng file.

## Kiểm tra

```
node tools/check.mjs
node --test tools/
```

## Chạy trên máy

```
npx http-server -p 8128
```
