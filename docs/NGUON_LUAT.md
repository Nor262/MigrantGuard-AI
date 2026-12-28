# Nguồn dữ liệu luật lao động theo quốc gia

Tra ngày 26/12/2026 bằng tìm kiếm web. Chưa tải hay nhập văn bản nào. Mở từng liên kết để xác nhận bản hiện hành và điều khoản trước khi dùng.

| Nước | Nguồn | Tính chất | Lấy tự động | Điều cần kiểm |
|---|---|---|---|---|
| Nhật Bản | [Japanese Law Translation](https://www.japaneselawtranslation.go.jp/en/laws/view/4913/en) (tiếng Anh), [API e-Gov](https://laws.e-gov.go.jp/docs/law-data-basic/8529371-law-api-v1/) (tiếng Nhật) | Bản tiếng Anh chỉ để tham khảo, bản tiếng Nhật có hiệu lực | Có API, trả XML; bản 2 xem được theo thời điểm | Điều khoản dùng API; bản dịch thấy được dừng ở lần sửa năm 2020 |
| Hàn Quốc | [KLRI elaw](https://elaw.klri.re.kr/eng_service/lawViewContent.do?hseq=75092) (tiếng Anh), [law.go.kr](https://law.go.kr/eng/engInformation.do) | Bản tiếng Anh có thể chậm hơn bản tiếng Hàn | Có Open API, xin khóa miễn phí trên [data.go.kr](https://www.data.go.kr) | Điều kiện dùng API |
| Việt Nam | [vbpl.vn](https://vbpl.vn), [vanban.chinhphu.vn](https://vanban.chinhphu.vn): Bộ luật 45/2019/QH14, [Luật 69/2020/QH14](https://vbpl.vn/TW/Lists/vbpq/Attachments/146643/69.2020.QH14.doc) | Văn bản gốc tiếng Việt | Chưa thấy API chính thức | Luật 69/2020 đã được sửa đổi, phải lấy bản hợp nhất |
| Singapore | [Singapore Statutes Online](https://sso.agc.gov.sg), [điều khoản](https://sso.agc.gov.sg/Terms-of-Use) | Cho phép sao chép theo điều khoản; không phải bản có thẩm quyền | Trích tự động phải theo điều khoản | Đọc đủ điều khoản |
| Malaysia | [Employment Act 1955 (JTKSM)](https://jtksm.mohr.gov.my/sites/default/files/2023-11/Akta%20Kerja%201955%20(Akta%20265).pdf) | Bản hợp nhất đến 01/01/2023 | PDF | Phạm vi: bán đảo Malaysia và Labuan |
| Thái Lan | [ILO NATLEX](https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=49727), [FAOLEX](https://faolex.fao.org/docs/pdf/tha227653.pdf) | Bản tiếng Anh không chính thức | PDF | Bản gộp tìm được có thể thiếu sửa đổi số 8 (2023) |
| Đức | [Gesetze im Internet](https://www.gesetze-im-internet.de), [điều khoản](https://www.gesetze-im-internet.de/hinweise.html) | Bản tiếng Đức được dùng lại tự do; bản dịch tiếng Anh bị hạn chế | Có XML | Công báo mới là bản có thẩm quyền |
| Úc | [Federal Register of Legislation](https://legislation.gov.au), [quyền dùng lại](https://legislation.gov.au/help-and-resources/using-the-legislation-register/data-share-and-reuse) | Cho dùng lại, kể cả thương mại | Có API (chưa xác nhận tài liệu) | Fair Work Act và mức lương theo ngành (award) |
| Ả Rập Xê Út | [HRSD](https://www.hrsd.gov.sa/en/node/5575978), [bản dịch trên WIPO](https://www.wipo.int/wipolex/en/legislation/details/14685) | Bản tiếng Ả Rập có hiệu lực | Trang web, PDF | Sửa đổi mới nhất |
| Đài Loan | Chưa tra trong đợt này | | | |

## Cách đưa vào hệ thống

Hiện tại: vận hành soạn từng điều ở màn **Quản trị tri thức**, người thứ hai duyệt. Mỗi điều cần ghi nguồn (tên luật, số điều) và ngày hiệu lực. Nên đọc từ bản gốc, không chép từ trang tổng hợp của bên thứ ba.

Chưa làm: công cụ tự tải và tách điều từ API. Nên làm sau khi chọn nước ưu tiên và đọc xong điều khoản của nguồn đó.

## Giới hạn

- Luật nội dung tóm tắt cho người lao động cần người hiểu pháp lý kiểm tra.
- Người lao động Việt Nam đi làm ở nước ngoài chịu cả luật nước sở tại và Luật 69/2020/QH14.

## Nhật Bản: 6 điều đã soạn

Tệp `apps/web/data/luat-jp.json`, đọc ngày 26/12/2026 từ API e-Gov (Luật Tiêu chuẩn Lao động Điều 6, 20, 24, 32, 37; Luật Lương tối thiểu Điều 4; Luật Thực tập kỹ năng Điều 48) và [bảng lương tối thiểu 2026 của Bộ Lao động Nhật](https://www.mhlw.go.jp/content/11200000/001753404.pdf).

Nạp vào hệ thống đang chạy, chạy trong `apps/web`:

```
node --env-file=.env.local scripts/nap-luat.mjs data/luat-jp.json http://localhost:3000
```

Điều luật vào ở trạng thái **Chờ duyệt**. Người vận hành thứ hai duyệt ở màn Quản trị tri thức.

Cần người duyệt kiểm:
- Bản tóm tắt tiếng Việt là bản diễn giải từ tiếng Nhật, chưa được người am hiểu pháp lý xác nhận.
- Ngày hiệu lực của các điều (trừ lương tối thiểu) không có trong văn bản đã đọc.
- Điều 48 chỉ áp dụng cho thực tập sinh kỹ năng; chế độ này dự kiến được thay từ năm 2027.
- Lương tối thiểu theo ngành (特定最低賃金) chưa có.
