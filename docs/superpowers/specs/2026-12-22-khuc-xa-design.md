# Khúc Xạ – thiết kế

## Ý định

Một bộ giao diện cho Claude Code, lấy cảm hứng từ cách Obsidian Prism làm đẹp một ứng dụng AI:
theme đậm chất riêng, nền chuyển động chậm, panel chọn theme có ảnh bìa, và hạn mức luôn trong tầm mắt.
Làm xong thì ai dùng Claude Code cũng cài được bằng một file, không cần biết dòng lệnh.

## Mục tiêu

- Ba theme, mỗi theme có nửa tối và nửa sáng, tự theo chế độ của app:
  - **Obsidian**: đen lạnh / xanh pha lê
  - **Than Ấm** (Ember): than nâu / giấy kem
  - **Cực Quang** (Aurora): các dải sóng màu mềm
- Nền là một dải sáng trôi rất chậm, tắt được.
- Tin nhắn của người dùng nằm trong bong bóng kính khói; dòng công cụ mảnh và lặng.
- Lệnh `/khuc-xa` mở panel: ảnh bìa từng theme, bấm là đổi ngay, nhớ cho lần sau.
- Một dòng mảnh trên khung chat: ngữ cảnh %, 5 giờ %, tuần %; đổi màu khi gần hết.
- Bộ cài: `.exe` cho Windows, `.dmg` cho macOS, `.tar.gz` cho Linux, kèm `SHA256SUMS.txt`.

## Không làm ở bản đầu

Linh vật, dịch phần suy nghĩ, nền video, bàn phím 3D, âm thanh.

## Điều sẽ thành thất bại

- Sao chép code, hình, hay tên của Obsidian Prism (GPL-3.0, có điều khoản về tên).
- Chữ khó đọc, nền làm giật máy, hoặc bộ cài làm hỏng plugin và cài đặt sẵn có của người dùng.

## Ràng buộc

- Chỉ dùng API mod chính thức. Không sửa file của ứng dụng Claude.
- Khung nhập, khối code, và hộp xin quyền giữ nguyên giao diện của app. App không cho mod vẽ lại chúng.
- Theme chỉ hiện ở app desktop và mobile. Trong terminal chỉ có panel và dòng hạn mức.
- `text-primary` đạt ít nhất 7:1 trên mọi nền, `text-muted` ít nhất 4.5:1 trên surface-0 và surface-2.
- `makeColors` không được trả về dòng nào bắt đầu bằng `Desktop won't paint this theme`.
- Nền là SVG thuần, dưới 55.000 ký tự, đứng yên vẫn đẹp (chế độ giảm chuyển động).
- Máy không có `git` vẫn cài được. Máy chỉ có app desktop, không có lệnh `claude`, vẫn cài được.

## Các hướng đã cân nhắc

1. **Mod chính thức** (đã chọn): an toàn, sống qua bản cập nhật của app, gỡ sạch. Đổi lại, không chạm được khung nhập.
2. **Chèn CSS qua cổng gỡ lỗi, như Prism**: đẹp hơn ở vài chỗ, nhưng vỡ mỗi khi app cập nhật và phải mở cổng gỡ lỗi.
3. **Chỉ đổi màu, không panel**: nhanh, nhưng thiếu phần người dùng thích nhất.

Bộ cài mang sẵn mod bên trong và cài từ thư mục trên máy. Hướng tải từ GitHub lúc cài bị loại vì cần `git`.

## Mình tự quyết

- Tên mod `khuc-xa`, marketplace `khuc-xa`, giấy phép MIT.
- Giao diện có tiếng Việt và tiếng Anh, đoán theo máy và đổi được trong panel.
- Panel có thêm nút "Giao diện gốc" để về giao diện của app mà không cần gỡ.
- Ngưỡng màu của thanh hạn mức: từ 70% là vàng, từ 90% là đỏ.
- `/khuc-xa obsidian`, `/khuc-xa than-am`, `/khuc-xa cuc-quang`, `/khuc-xa off` đổi thẳng, không cần mở panel.
