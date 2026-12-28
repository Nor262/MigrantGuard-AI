"""Writes the question benchmark. The questions and their gold articles were synthesised by a
language model from the article texts, not collected from users and not checked by a lawyer."""
import json
from pathlib import Path

LSA, ESA, GEE, LPA, RPE, LEAVE, OAI = "N0030001", "N0090001", "N0030014", "N0030020", "N0090027", "N0030006", "N0050031"
ITEMS = [
    ("Công ty có được giữ hộ chiếu của người lao động nước ngoài không?", "Can my employer keep my passport?", [f"{ESA}:57"]),
    ("Tiền làm thêm giờ được tính thế nào?", "How is overtime pay calculated?", [f"{LSA}:24"]),
    ("Một tháng được làm thêm tối đa bao nhiêu giờ?", "What is the monthly limit on overtime hours?", [f"{LSA}:32"]),
    ("Mỗi ngày và mỗi tuần làm việc bình thường tối đa bao nhiêu giờ?", "What are the maximum regular working hours per day and week?", [f"{LSA}:30"]),
    ("Làm liên tục mấy tiếng thì được nghỉ giải lao?", "After how many continuous hours do I get a break?", [f"{LSA}:35"]),
    ("Một tuần được nghỉ mấy ngày?", "How many days off do workers get every week?", [f"{LSA}:36"]),
    ("Làm một thời gian thì được nghỉ phép năm bao nhiêu ngày?", "How much annual leave do I get?", [f"{LSA}:38"]),
    ("Chủ có được trừ lương trước để phạt vi phạm hợp đồng không?", "Can wages be deducted in advance as a penalty for breaking the contract?", [f"{LSA}:26"]),
    ("Lương phải được trả mấy lần một tháng?", "How often must wages be paid?", [f"{LSA}:23"]),
    ("Lương có bắt buộc trả bằng tiền không?", "Must wages be paid in legal currency?", [f"{LSA}:22"]),
    ("Người lao động được nghỉ việc ngay không cần báo trước trong trường hợp nào?", "When can a worker quit without notice?", [f"{LSA}:14"]),
    ("Công ty muốn cho nghỉ việc phải báo trước bao nhiêu ngày?", "How much notice must an employer give before terminating me?", [f"{LSA}:16"]),
    ("Bị cho nghỉ việc thì được trợ cấp thôi việc bao nhiêu?", "How much severance pay am I entitled to?", [f"{LSA}:17"]),
    ("Công ty được sa thải người lao động vì những lý do nào?", "For what reasons may an employer terminate a contract with notice?", [f"{LSA}:11"]),
    ("Nghỉ việc rồi công ty có phải cấp giấy xác nhận làm việc không?", "Can the employer refuse to give me a certificate of employment after I leave?", [f"{LSA}:19"]),
    ("Lao động nữ được nghỉ thai sản bao lâu?", "How long is maternity leave?", [f"{LSA}:50", f"{GEE}:15"]),
    ("Bị tai nạn lao động thì chủ phải bồi thường gì?", "What compensation is owed for an occupational accident?", [f"{LSA}:59"]),
    ("Tố cáo công ty vi phạm luật lao động có bị đuổi việc không?", "Am I protected if I report my employer for breaking labour law?", [f"{LSA}:74"]),
    ("Công ty môi giới bị cấm làm những gì?", "What are private employment agencies forbidden to do?", [f"{ESA}:40"]),
    ("Lao động nước ngoài muốn đổi chủ thì được trong trường hợp nào?", "When can a foreign worker transfer to a new employer?", [f"{ESA}:59"]),
    ("Giấy phép lao động cho người nước ngoài có thời hạn bao lâu?", "How long does a foreign worker's employment permit last?", [f"{ESA}:52"]),
    ("Khi nào giấy phép làm việc của lao động nước ngoài bị hủy?", "When is a foreign worker's employment permit annulled?", [f"{ESA}:73"]),
    ("Phân biệt đối xử khi tuyển dụng vì giới tính có bị cấm không?", "Is gender discrimination in hiring prohibited?", [f"{GEE}:7", f"{ESA}:5"]),
    ("Công ty phải làm gì để phòng chống quấy rối tình dục?", "What must an employer do to prevent sexual harassment?", [f"{GEE}:13"]),
    ("Đến kỳ kinh nguyệt có được xin nghỉ không?", "Can I take menstrual leave?", [f"{GEE}:14"]),
    ("Có được xin nghỉ không lương để chăm con nhỏ không?", "Can I take unpaid parental leave?", [f"{GEE}:16"]),
    ("Chủ phải đóng quỹ hưu trí cho tôi bao nhiêu phần trăm lương?", "What percentage of my wage must the employer contribute to my pension?", [f"{LPA}:14"]),
    ("Bị ốm thì được nghỉ bệnh bao nhiêu ngày?", "How many days of sick leave can a worker take?", [f"{LEAVE}:4"]),
]


def main():
    rows = [{"query": q, "lang": lang, "gold": gold}
            for vi, en, gold in ITEMS for lang, q in (("vi", vi), ("en", en))]
    out = Path(__file__).parent / "data/benchmark/questions.jsonl"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in rows), encoding="utf-8")
    print(len(rows), "questions")


if __name__ == "__main__":
    main()
