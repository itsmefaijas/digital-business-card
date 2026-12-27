/* vCard 3.0 builder and share-link codec. Browser: window.VCard. Node: require('./vcard.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.VCard = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var FIELDS = ['first', 'last', 'nameAr', 'org', 'title', 'mobile', 'work', 'whatsapp', 'email', 'website', 'linkedin', 'instagram', 'address', 'note', 'color'];
  function esc(v) { return String(v || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1'); }
  /** Fold lines longer than 75 bytes (RFC 6350 / 2426), without splitting a UTF-8 character. */
  function fold(line) {
    var enc = new TextEncoder(), out = [], cur = '', limit = 75;
    Array.from(line).forEach(function (ch) {
      if (enc.encode(cur + ch).length > limit) { out.push(cur); cur = ' ' + ch; limit = 75; } else cur += ch;
    });
    out.push(cur);
    return out.join('\r\n');
  }
  /** A profile as a full https link: accepts a full link, a link without https, or a bare handle. */
  function profileUrl(v, base) {
    v = String(v || '').trim().replace(/^@/, ''); if (!v) return '';
    if (/^https:\/\//i.test(v)) return v;
    if (/^[\w.-]+\.[a-z]{2,}\//i.test(v)) return 'https://' + v;
    if (/^[\w.-]{1,60}$/.test(v)) return 'https://' + base + v;
    return '';
  }
  /** Only a #rrggbb colour is accepted for the card. */
  function safeColor(c) { return /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#2563EB'; }
  function build(d) {
    var fn = [d.first, d.last].filter(Boolean).join(' ') || d.org || 'Contact';
    var L = ['BEGIN:VCARD', 'VERSION:3.0', 'N:' + esc(d.last) + ';' + esc(d.first) + ';;;', 'FN:' + esc(fn)];
    if (d.org) L.push('ORG:' + esc(d.org));
    if (d.title) L.push('TITLE:' + esc(d.title));
    if (d.mobile) L.push('TEL;TYPE=CELL:' + esc(d.mobile));
    if (d.work) L.push('TEL;TYPE=WORK,VOICE:' + esc(d.work));
    if (d.email) L.push('EMAIL;TYPE=INTERNET:' + esc(d.email));
    if (d.website) L.push('URL:' + esc(/^https?:\/\//i.test(d.website) ? d.website : 'https://' + d.website));
    if (d.address) L.push('ADR;TYPE=WORK:;;' + esc(d.address) + ';;;;');
    if (d.whatsapp) L.push('X-SOCIALPROFILE;TYPE=whatsapp:https://wa.me/' + String(d.whatsapp).replace(/\D/g, ''));
    var li = profileUrl(d.linkedin, 'linkedin.com/in/'), ig = profileUrl(d.instagram, 'instagram.com/');
    if (li) L.push('X-SOCIALPROFILE;TYPE=linkedin:' + esc(li));
    if (ig) L.push('X-SOCIALPROFILE;TYPE=instagram:' + esc(ig));
    if (d.nameAr) L.push('NICKNAME:' + esc(d.nameAr));
    if (d.note) L.push('NOTE:' + esc(d.note));
    L.push('END:VCARD');
    return L.map(fold).join('\r\n') + '\r\n';
  }
  function b64urlEncode(str) {
    var bytes = new TextEncoder().encode(str), bin = '';
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return (typeof btoa === 'function' ? btoa(bin) : Buffer.from(bin, 'binary').toString('base64')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64urlDecode(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var bin = typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('binary');
    return new TextDecoder().decode(Uint8Array.from(bin, function (c) { return c.charCodeAt(0); }));
  }
  /** Only known fields, as short strings, go into a share link. */
  function encode(d) { var o = {}; FIELDS.forEach(function (f) { if (d[f]) o[f] = String(d[f]).slice(0, 300); }); return b64urlEncode(JSON.stringify(o)); }
  function decode(s) {
    try { var o = JSON.parse(b64urlDecode(s)), out = {}; FIELDS.forEach(function (f) { if (typeof o[f] === 'string') out[f] = o[f].slice(0, 300); }); return out; }
    catch (_) { return null; }
  }
  return { FIELDS: FIELDS, build: build, fold: fold, encode: encode, decode: decode, profileUrl: profileUrl, safeColor: safeColor };
});
