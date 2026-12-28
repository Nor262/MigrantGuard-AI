// Retrieval accuracy on a small synthetic corpus (not real law).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildPassages, classifyTopic, cleanText, searchPassages } from './ai/passages';

const CORPUS = `Trang 1
Điều 1. Tiền lương làm thêm giờ
Người lao động làm thêm giờ vào ngày thường được trả ít nhất 134% tiền lương giờ.
Điều 2. Giữ hộ chiếu
Người sử dụng lao động không được giữ hộ chiếu hoặc giấy tờ tùy thân của người lao động.
Điều 3. Khấu trừ chỗ ở
Tiền chỗ ở khấu trừ vào lương hàng tháng không vượt quá mức đã thỏa thuận trong hợp đồng.
Điều 4. Thời gian báo trước
Người lao động chấm dứt hợp đồng phải báo trước ít nhất ba mươi ngày bằng văn bản.
- 2 -`;

const passages = buildPassages('s1', 'TW', CORPUS);

test('cleaning drops page numbers and each article becomes one classified passage', () => {
  assert.ok(!cleanText(CORPUS).includes('Trang 1'));
  assert.deepEqual(
    passages.map((p) => [p.article, p.topic]),
    [
      ['Điều 1', 'overtime'],
      ['Điều 2', 'passport_retention'],
      ['Điều 3', 'housing_deduction'],
      ['Điều 4', 'notice_period'],
    ],
  );
  assert.equal(classifyTopic('雇主不得扣留護照'), 'passport_retention');
});

test('golden questions retrieve the right article', () => {
  const golden: [string, string][] = [
    ['Làm thêm giờ ngày thường được trả bao nhiêu phần trăm lương?', 'Điều 1'],
    ['Công ty giữ hộ chiếu của tôi có được không?', 'Điều 2'],
    ['Tiền chỗ ở bị khấu trừ vào lương tối đa bao nhiêu?', 'Điều 3'],
    ['Tôi muốn chấm dứt hợp đồng thì phải báo trước mấy ngày?', 'Điều 4'],
  ];
  for (const [question, article] of golden)
    assert.equal(searchPassages(passages, question, 'TW')[0]?.article, article, question);
});

test('questions without evidence, or for another country, find nothing', () => {
  for (const question of [
    'Thời tiết Đài Bắc ngày mai thế nào?',
    'Cách nấu phở bò ngon',
    'và của có được không',
  ])
    assert.deepEqual(searchPassages(passages, question, 'TW'), [], question);
  assert.deepEqual(searchPassages(passages, 'Giữ hộ chiếu có được không?', 'JP'), []);
});
