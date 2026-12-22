<h1 align="center">Khúc Xạ</h1>
<p align="center">Ba theme kính cho Claude Code, có ánh sáng trôi chậm phía sau cuộc trò chuyện.<br><a href="README.md">English</a></p>

![Ảnh bìa ba theme: Obsidian, Than Ấm và Cực Quang](assets/covers.png)

Repo tên là **driftglass**, nghĩa là thứ bạn thấy: ánh sáng trôi sau lớp kính.

## Có gì trong này

| | Tối | Sáng |
| --- | --- | --- |
| **Obsidian** | kính đen lạnh | xanh pha lê |
| **Than Ấm** | than nâu | giấy kem |
| **Cực Quang** | trời đêm | cũng dải lụa đó dưới nắng |

- Mỗi theme tự theo chế độ tối hoặc sáng của app.
- Nền chuyển động rất chậm và tắt hẳn được. Trong app desktop, nền cũng tự đứng yên khi máy bạn bật giảm chuyển động.
- Gõ `/khuc-xa` để mở panel: chọn theme theo ảnh bìa, đổi ngay lập tức, phiên sau vẫn nhớ.
- Một dòng mảnh trên khung chat cho biết ngữ cảnh đã đầy bao nhiêu, và bạn đã dùng bao nhiêu hạn mức 5 giờ và hạn mức tuần. Từ 70% chuyển vàng, từ 90% chuyển đỏ.
- Panel có tiếng Việt và tiếng Anh.

![Từng theme ở chế độ tối và sáng](assets/preview.png)

<sub>Ảnh do <code>tools/preview.mjs</code> vẽ từ chính tranh và màu của mod. Đây là hình mô phỏng, không phải ảnh chụp app.</sub>

## Cài đặt

Tải file hợp với máy bạn ở trang [Releases](https://github.com/zienk/driftglass/releases/latest), chạy nó, rồi mở một **phiên mới** trong app Claude và gõ `/khuc-xa`.

| Máy | File | Cách làm |
| --- | --- | --- |
| Windows 10, 11 | `KhucXa-Setup.exe` | Mở lên, bấm **Cài đặt** |
| macOS 11 trở lên | `KhucXa-Setup.dmg` | Mở lên, rồi mở **Khuc Xa Setup** |
| Linux | `khuc-xa-linux.tar.gz` | Giải nén, rồi chạy `sh khuc-xa/install.sh` |

Máy cần có app Claude hoặc Claude Code, đã mở ít nhất một lần. Không cần git, Node hay quyền quản trị.

**Lần đầu mở sẽ có cảnh báo, đó là bình thường.** Bộ cài chưa được ký bằng chứng chỉ trả phí. Trên Windows, chọn **More info** rồi **Run anyway**. Trên macOS, mở lên một lần, đóng cảnh báo, rồi chọn **Open Anyway** trong **System Settings → Privacy & Security**. Bạn có thể đối chiếu file tải về với `SHA256SUMS.txt`, hoặc đọc mã nguồn ngay tại đây, nó khá ngắn.

### Không dùng bộ cài

Tại khung nhập của một phiên trong terminal:

```
/plugin install khuc-xa --marketplace zienk/driftglass
```

Từ dòng lệnh:

```
claude plugin install khuc-xa --marketplace zienk/driftglass
```

Trong app desktop, bấm **+** cạnh khung nhập, chọn **Plugins**, **Add marketplace** với `zienk/driftglass`, rồi **Add plugin**. Ba cách này cần có git.

## Lệnh

| Gõ | Để |
| --- | --- |
| `/khuc-xa` | mở panel |
| `/khuc-xa obsidian`, `than-am`, `cuc-quang` | đổi thẳng sang một theme |
| `/khuc-xa off` | về giao diện gốc của app |

## Gỡ

Chạy lại bộ cài và bấm **Gỡ khỏi máy** (Linux: `sh khuc-xa/uninstall.sh`). Các plugin và cài đặt khác của bạn giữ nguyên.

## Nên biết

- Theme chỉ hiện trong app Claude trên máy tính và điện thoại. Terminal chỉ có panel và dòng hạn mức.
- Khung nhập, khối code và hộp xin quyền giữ nguyên giao diện của app. Claude Code không cho mod vẽ lại chúng.
- Mod không sửa file nào của app Claude. Nó dùng giao diện mod mà Claude Code cung cấp, đọc số hạn mức từ đó, và không gửi gì đi đâu.
- Làm và kiểm thử với Claude Code 2.1.354. Bản cũ hơn có thể từ chối mod: hãy cập nhật Claude trước.
- Nếu bạn dùng nhiều hồ sơ Claude bằng `CLAUDE_CONFIG_DIR`, gỡ ở một hồ sơ sẽ xoá file của mod ở mọi hồ sơ.

## Nguồn cảm hứng

Ý tưởng về bộ sưu tập theme cho một app AI đến từ [Obsidian Prism](https://github.com/RMvdesi/obsidian-prism). Khúc Xạ là dự án riêng: code và tranh làm từ đầu, không liên quan tới Obsidian Prism hay Anthropic.

`plugin/hooks/make-colors.js` và `make-colors.d.ts` chép nguyên văn từ hướng dẫn viết mod đi kèm Claude Code. Phần còn lại theo [giấy phép MIT](LICENSE).
