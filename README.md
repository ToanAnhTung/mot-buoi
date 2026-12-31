# Một buổi

Góc tập trung cho Windows: đồng hồ Pomodoro, nhiệm vụ, ghi chú, âm thanh nền, thống kê và khung cảnh chuyển động.

## Tải và cài

1. Tải [Mot-Buoi-Setup.exe](https://github.com/ToanAnhTung/mot-buoi/releases/latest/download/Mot-Buoi-Setup.exe) (Windows 10 trở lên, 64-bit).
2. Bấm đúp vào file để cài. App tự mở khi cài xong.
3. App chưa có chứng chỉ ký số nên Windows có thể hiện "Windows protected your PC". Nếu bạn tải từ đúng trang này, bấm **More info**, rồi **Run anyway**.

App tự tìm và tải bản mới. Khi có, bấm **Khởi động lại** trong app để cập nhật. Nhiệm vụ, ghi chú và thống kê được giữ nguyên.

## Duet

Hai người ở hai máy cùng chạy một đồng hồ, vào phòng bằng mã mời. Cần máy chủ nhỏ trong thư mục `may-chu`, cách đưa lên ở [may-chu/README.md](may-chu/README.md).

## Ra bản mới

1. Sửa giao diện trong `nguon/src/`, rồi trong thư mục `nguon` chạy `npm install` và `python3 build.py` để tạo lại `ui/`. Viết lại `GHI-CHU-PHIEN-BAN.md`.
2. Tăng `version` trong `package.json`, ví dụ `1.0.1`.
3. Đẩy code lên `main`, vào [trang tạo bản phát hành](https://github.com/ToanAnhTung/mot-buoi/releases/new), nhập tag cùng số (ví dụ `v1.0.1`) rồi bấm **Publish release**. Khoảng 5 phút sau, GitHub đóng gói, chạy thử xong và tự gắn file tải.

Dữ liệu người dùng nằm ở `%APPDATA%\mot-buoi`. Không đổi đường dẫn này và địa chỉ `app://mot-buoi` trong `main.js`.
