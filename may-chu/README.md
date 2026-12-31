# Máy chủ Duet

Nối hai app trong cùng một phòng. Mỗi mã mời là một phòng tối đa 2 người, phòng trống quá 24 giờ tự xóa. Chạy trên Cloudflare Workers, gói miễn phí.

## Đang chạy ở đâu

`mot-buoi-duet.motbuoi.workers.dev`, Worker `mot-buoi-duet` trong tài khoản Cloudflare của chủ kho. Cloudflare theo dõi kho này: đẩy thay đổi lên nhánh đã chọn trong **Settings > Builds > Production branch** là máy chủ tự cập nhật. Thư mục gốc là `/may-chu`.

Địa chỉ nằm ở `DUET_HOST` đầu `nguon/src/duet.js`. Đừng đổi tên Worker hay tên miền, nếu đổi thì các bản app đã phát hành không vào được Duet.

## Thử trên máy mình

`npm run dev` trong thư mục này, rồi `node test/duet.js` ở thư mục gốc: mở hai app và thử đủ các bước của Duet.
