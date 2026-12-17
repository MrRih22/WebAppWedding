import { test } from 'node:test';
import assert from 'node:assert/strict';
import { financeSummary, overallProgress } from '../src/lib/finance.js';
import { toNumber } from '../src/lib/format.js';
import { guestLink, invitationLink, safeUrl, whatsappLink } from '../src/lib/links.js';
import { compareDate, matches } from '../src/lib/search.js';

test('toNumber menangani nilai rusak', () => {
  assert.deepEqual([toNumber('10'), toNumber(null), toNumber('abc'), toNumber(undefined)], [10, 0, 0, 0]);
});

test('ringkasan dana', () => {
  const s = financeSummary({ savings: [{ jumlah: '100' }], budgets: [{ dibayar: 50, aktual: 80 }], target: 500 });
  assert.deepEqual(s, { tabungan: 100, dibayar: 50, terkumpul: 150, aktual: 80, kurang: 350, sisa: 100 });
  assert.equal(financeSummary({ savings: [{ jumlah: 900 }], target: 500 }).kurang, 0);
});

test('progres menghitung islunas dari database', () => {
  assert.equal(overallProgress({ budgets: [{ islunas: true }, { islunas: false }] }), 50);
});

test('progres: kosong = 0, dana maksimal 100%', () => {
  assert.equal(overallProgress({}), 0);
  assert.equal(overallProgress({ savings: [{ jumlah: 1000 }], target: 10 }), 100);
});

test('link undangan', () => {
  assert.ok(invitationLink(' Budi & Ani #1 ').endsWith('?to=Budi%20%26%20Ani%20%231'));
  assert.equal(guestLink({ nama: 'A', custom_link: 'https://contoh.id/x' }), 'https://contoh.id/x');
  assert.equal(guestLink({ nama: 'A', custom_link: 'javascript:alert(1)' }), invitationLink('A'));
  assert.equal(safeUrl('data:text/html,x'), '');
});

test('nomor WhatsApp lokal jadi 62', () => {
  assert.equal(whatsappLink('0812-3456'), 'https://wa.me/628123456');
  assert.equal(whatsappLink('+62 812'), 'https://wa.me/62812');
  assert.equal(whatsappLink(''), '');
});

test('pencarian aman untuk null dan tanggal kosong di bawah', () => {
  assert.equal(matches('bu', null, 'Budi'), true);
  assert.equal(matches('zz', null), false);
  assert.ok(compareDate('', '2026-01-01') > 0);
});
