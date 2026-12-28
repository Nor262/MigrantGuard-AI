import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { formValues } from './document-fields';
import { fileType, loadFile, saveFile } from './files';

test('a file comes back to its owner only, and ids cannot leave the folder', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'mg-files-'));
  process.env.FILES_DIR = dir;
  try {
    const data = Buffer.from('%PDF-1.7 x');
    assert.equal(fileType(data), 'application/pdf');
    assert.equal(fileType(Buffer.from('<html>')), null);
    const id = (await saveFile('u1', { name: 'a.pdf', type: 'application/pdf', data }))!;
    assert.equal((await loadFile('u1', id))!.name, 'a.pdf');
    assert.equal(await loadFile('u2', id), null);
    assert.equal(await loadFile('u2', `../u1/${id}`), null);
  } finally {
    delete process.env.FILES_DIR;
    await rm(dir, { recursive: true, force: true });
  }
});

test('with a key the disk holds no plain text and a swapped file is rejected', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'mg-files-'));
  process.env.FILES_DIR = dir;
  process.env.FILES_KEY = 'k'.repeat(32);
  try {
    const save = (text: string) =>
      saveFile('u1', { name: 'luong.pdf', type: 'application/pdf', data: Buffer.from(text) });
    const [one, two] = [(await save('%PDF-secret-one'))!, (await save('%PDF-secret-two'))!];
    const raw = await readFile(path.join(dir, 'u1', one));
    assert.ok(!raw.includes('secret') && !(await readFile(path.join(dir, 'u1', `${one}.json`))).includes('luong'));
    assert.equal((await loadFile('u1', one))!.data.toString(), '%PDF-secret-one');
    await writeFile(path.join(dir, 'u1', two), raw);
    await assert.rejects(loadFile('u1', two));
  } finally {
    delete process.env.FILES_DIR;
    delete process.env.FILES_KEY;
    await rm(dir, { recursive: true, force: true });
  }
});

test('read fields become form values', () => {
  assert.deepEqual(
    formValues([
      ['base_salary', 'NT$28.590'],
      ['overtime_pay', '3,575.50 TWD'],
      ['overtime_hours', '20,5 giờ'],
      ['start_date', '01/02/2026'],
      ['end_date', '2029-02-01'],
      ['net_pay', 'không rõ'],
    ]),
    { base: '28590', otPay: '3575.5', otHours: '20.5', months: '36' },
  );
});
