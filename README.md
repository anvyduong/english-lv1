# ことばアイランド (Đảo Từ Vựng)

Game web học từ vựng tiếng Anh cho bé mới bắt đầu. Giao diện tiếng Nhật (hiragana/katakana), đổi sang tiếng Việt bằng một nút.

- 26 đảo chủ đề, 260 từ, mỗi từ có giọng đọc Mỹ, câu ví dụ, nghĩa Nhật và Việt; thêm bãi biển ABC cho 26 chữ cái.
- Mỗi đảo 8 màn: học từ (2), bắn bóng bay, tìm cặp, ghép chữ, đấu trùm, xếp câu, siêu trùm. Đảo càng xa càng khó.
- Luật mở đảo: một đảo "đạt" khi cả 8 màn đều có ít nhất 1 sao và tổng sao từ `PASS` trở lên (mặc định `const PASS = 16;` trong `js/data.js`, tối đa 24 sao). Trong mỗi vùng biển, đảo sau mở khi đảo liền trước đạt; vùng biển 2 (8 đảo) mở khi đảo đầu tiên đạt; vùng biển 3 (6 đảo) mở khi đạt ít nhất 4 đảo bất kỳ. Đảo đã có sao từ bản cũ vẫn mở, hoặc phụ huynh có thể bật mở khóa tất cả.
- Trò chơi thêm: bay cùng rồng, đập quái vật (60 giây), đua với quái vật, hình bí mật (lưới 4x4 hé lộ dần), hứng chữ, cho rồng ăn (rồng xin bằng tiếng Anh), nhớ theo rồng, tháp rồng (20 tầng), trang trí đảo của con bằng từ đã học.
- Rồng con lớn lên theo cấp, chạm để tương tác, xu mua mũ và màu rồng, quái vật thua thì thành bạn, rương báu mở xu hoặc 24 nhãn dán, thử thách ôn tập và 3 nhiệm vụ mỗi ngày.

## Chạy

Không cần cài đặt hay build: mở `index.html`, hoặc đưa cả thư mục lên GitHub Pages
(Settings → Pages → Deploy from a branch → `main` / `(root)`).

Tiến độ lưu trong trình duyệt của từng máy. Chuyển máy bằng mã lưu ở mục "Dành cho phụ huynh" cuối bản đồ.

## Sửa, thêm từ

1. Sửa `js/data.js` (mỗi từ một dòng, có ghi chú cách viết ở đầu file; mỗi đảo cần đúng 10 từ, từ chỉ gồm chữ a–z và không trùng).
2. `pip install edge-tts playwright pillow` rồi `python tools/make_assets.py` để tạo giọng đọc và hình còn thiếu.
3. `python tools/test_game.py` để máy tự chơi thử.

Thay file hình/âm thanh mà giữ nguyên tên thì tăng số `CACHE` trong `sw.js`.

## Nguồn

- Hình từ vựng: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) của Microsoft, giấy phép MIT.
- Giọng đọc: tạo bằng [edge-tts](https://github.com/rany2/edge-tts) (Microsoft, giọng en-US Jenny và Ana). Đây là cách truy cập không chính thức, nên chỉ dùng cho mục đích cá nhân, phi thương mại.
- Phông chữ: Google Fonts (Andika, Baloo 2, Mochiy Pop One, Zen Maru Gothic).
