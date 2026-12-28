"""Synthetic contract and payslip text with the position of every field, for train_fields.py.

    python fields.py      # self-check and one sample per language

Every name, company and number is made up. For each field and language the LAST wording in WORDS is
never used in training, so the test can tell reading a label from memorising it.
"""
import random

from fields_more import ASIAN, FILLER_MORE, MORE_TL, RECEIPT, RECEIPT_TITLES

LANGS = ["vi", "en", "id", "tl", "zh", "th", "km", "my", "ne"]
# field: (kind of value, {language: wordings; the last one is held out})
WORDS = {
    "employer_name": ("company", {
        "vi": ["Người sử dụng lao động", "Công ty", "Bên A", "Chủ sử dụng"], "en": ["Employer", "Company name", "Party A", "Hiring company"],
        "id": ["Pemberi kerja", "Nama perusahaan", "Pihak Pertama", "Majikan"], "tl": ["Amo", "Kompanya", "Unang Panig", "Pinagtatrabahuhan"],
        "zh": ["雇主", "公司名稱", "甲方", "僱用單位"]}),
    "worker_name": ("person", {
        "vi": ["Người lao động", "Họ và tên", "Bên B", "Tên nhân viên"], "en": ["Employee", "Full name", "Party B", "Name of worker"],
        "id": ["Pekerja", "Nama lengkap", "Pihak Kedua", "Nama karyawan"], "tl": ["Manggagawa", "Buong pangalan", "Ikalawang Panig", "Pangalan ng empleyado"],
        "zh": ["勞工", "姓名", "乙方", "員工姓名"]}),
    "start_date": ("date", {
        "vi": ["Ngày bắt đầu", "Hợp đồng có hiệu lực từ", "Từ ngày", "Ngày vào làm"], "en": ["Start date", "Effective from", "From", "Commencement date"],
        "id": ["Tanggal mulai", "Berlaku sejak", "Dari", "Mulai bekerja"], "tl": ["Petsa ng simula", "May bisa mula", "Mula", "Unang araw ng trabaho"],
        "zh": ["起始日期", "契約生效日", "自", "到職日"]}),
    "end_date": ("date", {
        "vi": ["Ngày kết thúc", "Hợp đồng hết hạn", "Đến ngày", "Thời hạn đến"], "en": ["End date", "Expires on", "Until", "Termination date"],
        "id": ["Tanggal berakhir", "Berlaku sampai", "Hingga", "Akhir kontrak"], "tl": ["Petsa ng pagtatapos", "May bisa hanggang", "Hanggang", "Katapusan ng kontrata"],
        "zh": ["終止日期", "契約屆滿日", "至", "到期日"]}),
    "base_salary": ("money", {
        "vi": ["Lương cơ bản", "Mức lương tháng", "Tiền lương chính", "Lương theo hợp đồng"], "en": ["Basic salary", "Monthly wage", "Base pay", "Contract salary"],
        "id": ["Gaji pokok", "Upah bulanan", "Gaji dasar", "Gaji sesuai kontrak"], "tl": ["Batayang sahod", "Buwanang sweldo", "Pangunahing bayad", "Sahod ayon sa kontrata"],
        "zh": ["基本工資", "月薪", "底薪", "約定工資"]}),
    "overtime_pay": ("money", {
        "vi": ["Tiền tăng ca", "Lương làm thêm giờ", "Phụ trội", "Thu nhập ngoài giờ"], "en": ["Overtime pay", "OT amount", "Overtime wages", "Extra hours payment"],
        "id": ["Upah lembur", "Uang lembur", "Bayaran lembur", "Tambahan jam lembur"], "tl": ["Bayad sa overtime", "Sahod sa OT", "Overtime pay", "Dagdag na oras na bayad"],
        "zh": ["加班費", "延長工時工資", "加班工資", "超時津貼"]}),
    "overtime_hours": ("hours", {
        "vi": ["Số giờ tăng ca", "Giờ làm thêm", "Tổng giờ OT", "Thời gian ngoài giờ"], "en": ["Overtime hours", "OT hours", "Hours of overtime", "Extra hours worked"],
        "id": ["Jam lembur", "Total jam lembur", "Jumlah jam OT", "Waktu lembur"], "tl": ["Oras ng overtime", "Kabuuang oras ng OT", "Bilang ng oras na overtime", "Dagdag na oras"],
        "zh": ["加班時數", "延長工時", "加班小時", "超時時數"]}),
    "accommodation_fee": ("money", {
        "vi": ["Tiền nhà ở", "Phí ký túc xá", "Khấu trừ chỗ ở", "Tiền trọ"], "en": ["Accommodation fee", "Dormitory charge", "Housing deduction", "Lodging cost"],
        "id": ["Biaya asrama", "Potongan tempat tinggal", "Biaya akomodasi", "Sewa mes"], "tl": ["Bayad sa dormitoryo", "Kaltas sa tirahan", "Bayad sa akomodasyon", "Upa sa tirahan"],
        "zh": ["住宿費", "宿舍費", "膳宿費扣款", "房租"]}),
    "insurance_fee": ("money", {
        "vi": ["Bảo hiểm lao động", "Phí bảo hiểm", "Khấu trừ bảo hiểm y tế", "Tiền bảo hiểm"], "en": ["Labor insurance", "Insurance premium", "Health insurance deduction", "Insurance contribution"],
        "id": ["Asuransi tenaga kerja", "Premi asuransi", "Potongan asuransi kesehatan", "Iuran asuransi"], "tl": ["Seguro sa paggawa", "Hulog sa seguro", "Kaltas sa health insurance", "Kontribusyon sa insurance"],
        "zh": ["勞保費", "保險費", "健保費扣款", "保費自付額"]}),
    "net_pay": ("money", {
        "vi": ["Thực nhận", "Thực lĩnh", "Lương thực trả", "Số tiền nhận được"], "en": ["Net pay", "Take-home pay", "Amount paid", "Net amount received"],
        "id": ["Gaji bersih", "Total diterima", "Jumlah dibayarkan", "Upah yang diterima"], "tl": ["Netong sahod", "Natanggap na sahod", "Halagang binayad", "Kabuuang maiuuwi"],
        "zh": ["實領金額", "實發工資", "淨付金額", "實際領取"]}),
}
FILLER = {
    "vi": ["HỢP ĐỒNG LAO ĐỘNG", "PHIẾU LƯƠNG", "Hai bên cùng thỏa thuận các điều khoản sau", "Địa điểm làm việc: Đài Trung", "Số điện thoại: {phone}", "Ngày in: {date}", "Mã số: {code}", "Phụ cấp được tính theo quy định"],
    "en": ["EMPLOYMENT CONTRACT", "PAYSLIP", "Both parties agree to the following terms", "Work location: Taichung", "Phone: {phone}", "Printed on: {date}", "Reference: {code}", "Allowances follow company rules"],
    "id": ["PERJANJIAN KERJA", "SLIP GAJI", "Kedua pihak menyetujui ketentuan berikut", "Lokasi kerja: Taichung", "Telepon: {phone}", "Dicetak: {date}", "Nomor: {code}", "Tunjangan mengikuti aturan perusahaan"],
    "tl": ["KONTRATA SA TRABAHO", "PAYSLIP", "Sumasang-ayon ang dalawang panig sa mga sumusunod", "Lugar ng trabaho: Taichung", "Telepono: {phone}", "Inilimbag: {date}", "Numero: {code}", "Ang allowance ay ayon sa patakaran"],
    "zh": ["勞動契約", "薪資單", "雙方同意下列條款", "工作地點：台中市", "電話：{phone}", "列印日期：{date}", "編號：{code}", "津貼依公司規定辦理"],
}
for name, (_, words) in WORDS.items():
    words.update(ASIAN[name])
    words["tl"][-1:-1] = MORE_TL[name]
WORDS.update(RECEIPT)
FILLER.update(FILLER_MORE)
for lang, title in RECEIPT_TITLES.items():
    FILLER[lang].append(title)

FAMILY = ["Nguyễn", "Trần", "Lê", "Phạm", "Santos", "Reyes", "Cruz", "Wijaya", "Saputra", "Smith", "陳", "林", "王"]
GIVEN = ["Thị Lan", "Văn Bình", "Minh Anh", "Maria", "John Paul", "Dewi", "Agus", "Anna", "小明", "美玲", "志豪"]
COMPANY = ["Sunrise", "Hồng Phát", "Golden Gear", "Maju Jaya", "Bagong Araw", "Evergreen", "Đại Nam", "宏達", "永豐", "Formosa Star"]
SUFFIX = ["Co., Ltd.", "Manufacturing", "Electronics", "工業股份有限公司", "Precision", "Textile", ""]


def money(rng):
    n = rng.randrange(300, 90000)
    grouped = rng.choice([f"{n:,}", f"{n:,}".replace(",", "."), str(n)])
    return rng.choice([f"{grouped} TWD", f"NT${grouped}", grouped, f"{grouped} 元", f"TWD {grouped}"])


def date(rng):
    d, m, y = rng.randrange(1, 29), rng.randrange(1, 13), rng.randrange(2024, 2030)
    return rng.choice([f"{y}-{m:02}-{d:02}", f"{d:02}/{m:02}/{y}", f"{y}年{m}月{d}日", f"{d}.{m}.{y}"])


def value(kind, rng):
    if kind == "money":
        return money(rng)
    if kind == "date":
        return date(rng)
    if kind == "hours":
        return f"{rng.choice([rng.randrange(1, 80), rng.randrange(1, 80) + 0.5])}" + rng.choice(["", " h", " giờ", " hours", " jam", " oras", " 小時"])
    if kind == "person":
        return f"{rng.choice(FAMILY)} {rng.choice(GIVEN)}"
    return f"{rng.choice(COMPANY)} {rng.choice(SUFFIX)}".strip()


def noisy(word, rng):
    """What a scanned label can look like: other case, a dropped letter."""
    word = rng.choice([word, word, word.upper(), word.lower()])
    if len(word) > 6 and rng.random() < 0.15:
        i = rng.randrange(1, len(word) - 1)
        word = word[:i] + word[i + 1:]
    return word


def document(lang, rng, held_out=False):
    """(text, [(field, start, end)]). held_out uses only the wordings training never sees."""
    lines = []
    for field in rng.sample(list(WORDS), rng.randrange(3, 8)):
        kind, words = WORDS[field]
        word = words[lang][-1] if held_out else rng.choice(words[lang][:-1])
        before = noisy(word, rng) + rng.choice([": ", " : ", "  ", " - ", "： ", " | ", "\n"])
        lines.append((field, rng.choice(["", "", "- ", "1. ", "• "]) + before, value(kind, rng)))
    for filler in rng.sample(FILLER[lang], rng.randrange(1, 5)):
        line = filler.format(phone=f"09{rng.randrange(10**8):08}", date=date(rng), code=f"{rng.choice('ABKX')}{rng.randrange(10**7)}")
        lines.append((None, line, ""))
    rng.shuffle(lines)
    text, spans = "", []
    for field, before, val in lines:
        text += before
        if field:
            spans.append((field, len(text), len(text) + len(val)))
        text += val + "\n"
    return text, spans


def dataset(count, seed, held_out=False):
    rng = random.Random(seed)
    return [(lang, *document(lang, rng, held_out)) for i in range(count) for lang in [LANGS[i % len(LANGS)]]]


if __name__ == "__main__":
    assert all(len(set(words[lang])) == len(words[lang]) >= 4 for _, words in WORDS.values() for lang in LANGS if lang != "tl")
    for lang, text, spans in dataset(500, seed=1):
        assert spans and all(text[a:b] and "\n" not in text[a:b] for _, a, b in spans)
    assert dataset(3, 5) == dataset(3, 5)
    for lang, text, spans in dataset(9, seed=2, held_out=True):
        print(f"--- {lang}\n{text}{[(f, text[a:b]) for f, a, b in spans]}")
    print("ok")
