# Dịch Lý & Khí Trường Hằng Ngày

Ứng dụng web một trang (PWA), viết bằng HTML/CSS/JavaScript thuần, **không phụ thuộc thư viện ngoài**, để theo dõi vận khí, gia đạo và phong thủy không gian sống hằng ngày.

## Chạy ngay
- **Windows 10:** mở trực tiếp `index.html` bằng Chrome/Edge (nhấp đúp). Mọi tính năng chạy được, trừ chế độ cài đặt ngoại tuyến (PWA).
- **Bản trực tuyến:** sau khi bật GitHub Pages, ứng dụng ở `https://<tên-tài-khoản>.github.io/dich-ly/`.
- **Chạy như ứng dụng (PWA, ngoại tuyến):** cần phục vụ qua http(s):
  - Máy tính: `python -m http.server 8080` trong thư mục này → mở `http://localhost:8080` → nút "Cài đặt ứng dụng" trên thanh địa chỉ Edge/Chrome.
  - iPhone/iPad: đưa thư mục lên một máy chủ HTTPS (ví dụ GitHub Pages) → mở bằng Safari → Chia sẻ → **Thêm vào MH chính**.

## Kiến trúc
| Tệp | Vai trò |
|---|---|
| `js/calendar.js` | **Module A** – Âm lịch Việt Nam (thuật toán thiên văn Hồ Ngọc Đức, UTC+7), Can Chi năm/tháng/ngày/giờ, 24 tiết khí (tính kinh độ mặt trời, có giờ phút giao tiết), Tứ lập/Tứ tuyệt/Tứ ly, Thập nhị trực, Nhị thập bát tú, Hoàng/Hắc đạo, Lục diệu, Bành Tổ, Tam Nương, Nguyệt Kỵ, Sát Chủ, Thọ Tử, Hỷ Thần/Tài Thần, 12 khung giờ |
| `js/data.js` | Tri thức: Bát quái, 64 quẻ, Bát Trạch, cung phi (Lạc Thư), 24 sơn, không vong, Cửu tinh Huyền Không, phi tinh lưu niên/lưu nguyệt |
| `js/analysis.js` | **Module B/C/D** – Sinh/Khắc/Hợp/Xung/Hình/Hại/Phá, Thập thần theo Nhật chủ, chấm điểm 0–100 minh bạch, báo cáo 6 mục; Mai Hoa Dịch Số (thời khắc, số, đồng xu; Chính–Hổ–Biến, Thể–Dụng, vượng suy theo lệnh tháng); phong thủy & điều chỉnh thực địa theo thời tiết |
| `js/app.js` | Giao diện 5 tab, lưu trữ `localStorage`, thời tiết Open-Meteo, xuất/nhập JSON (**Module E**) |
| `css/app.css` | Liquid Glass, nền đổi màu theo Ngũ hành nạp âm của ngày, sáng/tối tự động theo giờ |
| `sw.js`, `manifest.webmanifest`, `icons/` | PWA |

## Kiểm chứng thuật toán
Đối chiếu tự động 4.400 ngày (2015–2027) với thư viện lịch độc lập `lunar_python`: Can Chi ngày và Nhị thập bát tú khớp 100%; thời điểm 24 tiết khí lệch tối đa 12 phút; các ngày âm lịch khác biệt đều do Việt Nam dùng múi giờ UTC+7 (đúng chuẩn lịch Việt Nam).

## Ghi chú
- Hồ sơ gia đình **không có sẵn trong mã nguồn**: nhập tay ở tab Gia Đạo hoặc nhập file JSON ở tab Nhật Ký. Mọi dữ liệu chỉ lưu cục bộ trên thiết bị (localStorage).
- Cung phi tự tính theo công thức Lạc Thư; có thể ghi đè thủ công trong phần Cài đặt hồ sơ.
- Hướng nhà/bàn/phòng ngủ mặc định chỉ là giá trị mẫu, cần đo và nhập lại ở tab Phong Thủy.
- Điểm số là mô hình quy tắc minh bạch (xem "Căn cứ tính điểm"); dùng Nhật Ký để đối chiếu độ khớp với trải nghiệm thực tế.
