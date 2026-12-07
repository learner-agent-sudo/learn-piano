import { describe, expect, test } from 'vitest';
import { FileStore, MAX_SHEET_BYTES, sheetType, validateSheet } from '../src/store/files';

describe('validateSheet', () => {
  test('accepts PDFs and images', () => {
    expect(validateSheet('application/pdf', 1000)).toBeNull();
    expect(validateSheet('image/jpeg', 1000)).toBeNull();
    expect(validateSheet('image/png', MAX_SHEET_BYTES)).toBeNull();
  });

  test('rejects other types', () => {
    expect(validateSheet('text/plain', 10)).toMatch(/PDF or image/);
    expect(validateSheet('application/zip', 10)).toMatch(/PDF or image/);
    expect(validateSheet('', 10)).toMatch(/PDF or image/);
  });

  test('rejects empty and oversize files', () => {
    expect(validateSheet('application/pdf', 0)).toMatch(/empty/);
    expect(validateSheet('application/pdf', MAX_SHEET_BYTES + 1)).toMatch(/50 MB/);
  });
});

test('FileStore.add rejects bad files before touching storage', async () => {
  const store = new FileStore('test-db');
  const bad = new File(['hello'], 'notes.txt', { type: 'text/plain' });
  await expect(store.add('p1', bad)).rejects.toThrow(/PDF or image/);
});

test('guesses missing file types from the name', () => {
  expect(sheetType({ type: '', name: 'Minuet.PDF' })).toBe('application/pdf');
  expect(sheetType({ type: '', name: 'page1.jpg' })).toBe('image/jpeg');
  expect(sheetType({ type: 'image/png', name: 'x.pdf' })).toBe('image/png');
  expect(sheetType({ type: '', name: 'notes.txt' })).toBe('');
});
