# Máy chủ Duet

Nối hai app trong cùng một phòng. Mỗi mã mời là một phòng tối đa 2 người, phòng trống quá 24 giờ tự xóa. Chạy trên Cloudflare Workers, gói miễn phí.

## Đưa lên lần đầu

1. Tạo tài khoản miễn phí ở https://dash.cloudflare.com/sign-up
2. Trên máy có Node.js, mở thư mục `may-chu` và chạy `npm run deploy`. Trình duyệt mở ra để bạn đăng nhập và cho phép.
3. Chép địa chỉ hiện ra, dạng `mot-buoi-duet.<tên>.workers.dev`.
4. Điền địa chỉ đó vào `DUET_HOST` ở đầu `nguon/src/duet.js`, rồi chạy `python3 build.py` trong thư mục `nguon`. Khi `DUET_HOST` còn trống, app hiện ô để tự nhập địa chỉ.

Sửa máy chủ thì chạy lại `npm run deploy`.

## Thử trên máy mình

`npm run dev` trong thư mục này, rồi `node test/duet.js` ở thư mục gốc: mở hai app và thử đủ các bước của Duet.
