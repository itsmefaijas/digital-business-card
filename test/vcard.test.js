const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../vcard.js');
const QR = require('../qr.js');

test('vcard fields and escaping', () => {
  const v = V.build({ first: 'Sara', last: 'Al Balushi', org: 'Acme; Co', title: 'Manager', mobile: '+968 9000 0000', email: 's@acme.om', website: 'acme.om', whatsapp: '+968 9000 0000' });
  assert.ok(v.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n'));
  assert.ok(v.includes('N:Al Balushi;Sara;;;'));
  assert.ok(v.includes('FN:Sara Al Balushi'));
  assert.ok(v.includes('ORG:Acme\\; Co'));
  assert.ok(v.includes('URL:https://acme.om'));
  assert.ok(v.includes('https://wa.me/96890000000'));
  assert.ok(v.endsWith('END:VCARD\r\n'));
});

test('long lines are folded at 75 bytes without breaking UTF-8', () => {
  const v = V.build({ first: 'مرحبا'.repeat(20) });
  const lines = v.split('\r\n');
  lines.forEach(l => assert.ok(Buffer.byteLength(l) <= 76, l));
  assert.ok(lines.some(l => l.startsWith(' ')));
});

test('share link round trip keeps only known fields', () => {
  const s = V.encode({ first: 'فيجاس', email: 'a@b.om', evil: '<script>' });
  assert.ok(/^[A-Za-z0-9_-]+$/.test(s));
  assert.deepEqual(V.decode(s), { first: 'فيجاس', email: 'a@b.om' });
  assert.equal(V.decode('!!!'), null);
});

test('qr svg is produced', () => {
  const svg = QR.svg(V.build({ first: 'A' }));
  assert.ok(svg.startsWith('<svg') && svg.includes('<path d="M'));
});

test('social profiles and Arabic name go into the vCard', () => {
  const v = V.build({ first: 'Sara', nameAr: 'سارة', linkedin: '@sara-b', instagram: 'instagram.com/sara.shop' });
  assert.ok(v.includes('X-SOCIALPROFILE;TYPE=linkedin:https://linkedin.com/in/sara-b'));
  assert.ok(v.includes('X-SOCIALPROFILE;TYPE=instagram:https://instagram.com/sara.shop'));
  assert.ok(v.includes('NICKNAME:سارة'));
  assert.equal(V.profileUrl('javascript:alert(1)', 'x.com/'), '');
  assert.equal(V.profileUrl('http://evil.com/a', 'x.com/'), '');
});

test('card colour is checked', () => {
  assert.equal(V.safeColor('#ff0000'), '#ff0000');
  assert.equal(V.safeColor('red;background:url(x)'), '#2563EB');
  assert.deepEqual(V.decode(V.encode({ first: 'A', color: '#00aa00' })), { first: 'A', color: '#00aa00' });
});
