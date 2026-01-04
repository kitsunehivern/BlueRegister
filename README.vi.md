# BlueRegister

[Tiếng Việt](README.vi.md) | [English](README.md)

BlueRegister là một tiện ích mở rộng trình duyệt được thiết kế để tự động hóa việc đăng ký môn học trên cổng thông tin HCMUS **dành riêng cho chương trình APCS**.

## Tính năng

-   Tự động thêm cột mã môn học (Mã MG) vào bảng đăng ký môn học.
-   Tự động gửi yêu cầu đăng ký môn học lặp lại nhiều lần để tăng khả năng đăng ký thành công.

## Cài đặt

1. Clone hoặc tải về kho lưu trữ về máy tính của bạn.
2. Mở trình duyệt dựa trên Chromium (ví dụ: Chrome, Edge).
3. Truy cập `chrome://extensions/` và bật "Chế độ nhà phát triển".
4. Nhấn "Tải tiện ích chưa đóng gói" và chọn thư mục `BlueRegister`.

## Hướng dẫn

1. Truy cập cổng đăng ký môn học HCMUS tại:
    ```
    https://portal.ctdb.hcmus.edu.vn/dang-ky-hoc-phan/sinh-vien-apcs
    ```
2. Tiện ích sẽ tự động bổ sung thêm thông tin vào bảng môn học.
3. Để tự động đăng ký các môn học cụ thể, bạn có thể chạy script `register.js` trong console trình duyệt hoặc tích hợp vào tiện ích (nếu có).
    - Chỉnh sửa mảng `courseIds` trong `register.js` để thêm mã môn học mong muốn.
    - Script sẽ cố gắng đăng ký từng môn học cho đến khi đạt giới hạn số lần thử.

## Thử nghiệm

Soon<sup>TM</sup>

## Lưu ý

-   Đảm bảo bạn đã đăng nhập vào cổng thông tin trước khi sử dụng tiện ích.
-   Để tự động hóa nâng cao, hãy chỉnh sửa script `register.js` theo nhu cầu.
