(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  var shared = /^#d=/.test(location.hash) ? VCard.decode(location.hash.slice(3)) : null;
  function data() { if (shared) return shared; var d = {}; VCard.FIELDS.forEach(function (f) { d[f] = $(f).value.trim(); }); return d; }
  function link(href, text) { var a = el('a', text); a.href = href; a.rel = 'noopener'; if (/^https/.test(href)) a.target = '_blank'; return a; }
  function render() {
    var d = data(), c = $('bcard'); c.innerHTML = '';
    c.style.background = 'linear-gradient(135deg,' + VCard.safeColor(d.color) + ',#0A1A2F)';
    c.appendChild(el('h2', [d.first, d.last].filter(Boolean).join(' ') || 'Your name'));
    if (d.nameAr) { var ar = el('div', d.nameAr, 'ar'); ar.dir = 'rtl'; c.appendChild(ar); }
    c.appendChild(el('div', [d.title, d.org].filter(Boolean).join(' · '), 't'));
    if (d.address) c.appendChild(el('div', d.address));
    if (d.note) c.appendChild(el('p', d.note));
    var L = el('div', null, 'links');
    if (d.mobile) L.appendChild(link('tel:' + d.mobile.replace(/[^\d+]/g, ''), 'Call'));
    if (d.whatsapp) L.appendChild(link('https://wa.me/' + d.whatsapp.replace(/\D/g, ''), 'WhatsApp'));
    if (d.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) L.appendChild(link('mailto:' + d.email, 'Email'));
    if (d.website) L.appendChild(link(/^https?:\/\//.test(d.website) ? d.website : 'https://' + d.website, 'Website'));
    var li = VCard.profileUrl(d.linkedin, 'linkedin.com/in/'), ig = VCard.profileUrl(d.instagram, 'instagram.com/');
    if (li) L.appendChild(link(li, 'LinkedIn'));
    if (ig) L.appendChild(link(ig, 'Instagram'));
    var save = el('a', 'Save contact'); save.href = '#'; save.onclick = function (e) { e.preventDefault(); download(); }; L.appendChild(save);
    c.appendChild(L);
    try { $('qr').innerHTML = QR.svg(VCard.build(d), { ecc: 'M' }); } catch (e) { $('qr').textContent = 'Too much text for one QR code. Shorten the note.'; }
    if (!shared) localStorage.setItem('dbc', JSON.stringify(d));
  }
  function download() {
    var d = data(), a = el('a');
    a.href = URL.createObjectURL(new Blob([VCard.build(d)], { type: 'text/vcard' }));
    a.download = ([d.first, d.last].filter(Boolean).join('-') || 'contact').replace(/[^\w\u0600-\u06FF-]+/g, '_') + '.vcf'; a.click();
  }
  function msg(t) { $('msg').textContent = t; }
  $('vcf').onclick = download;
  $('png').onclick = function () { var cv = QR.draw(document.createElement('canvas'), VCard.build(data()), { scale: 10 }); var a = el('a'); a.href = cv.toDataURL('image/png'); a.download = 'contact-qr.png'; a.click(); };
  $('link').onclick = function () {
    var url = cardUrl();
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { msg('Link copied.'); }); else msg(url);
  };
  function cardUrl() { return location.origin + location.pathname + '#d=' + VCard.encode(data()); }
  if (navigator.share) $('shareBtn').hidden = false;
  $('shareBtn').onclick = function () {
    var d = data();
    navigator.share({ title: [d.first, d.last].filter(Boolean).join(' ') || 'My card', text: [d.title, d.org].filter(Boolean).join(' · '), url: shared ? location.href : cardUrl() }).catch(function () {});
  };
  $('stand').onclick = function () {
    var d = data(), sh = $('standSheet'); sh.innerHTML = '';
    sh.appendChild(el('h2', [d.first, d.last].filter(Boolean).join(' ') || d.org || 'Contact'));
    if (d.org || d.title) sh.appendChild(el('p', [d.title, d.org].filter(Boolean).join(' · ')));
    var q = el('div', null, 'qrbig');
    try { q.innerHTML = QR.svg(VCard.build(d), { ecc: 'M' }); } catch (e) { q.textContent = 'Too much text for one QR code.'; }
    sh.appendChild(q); sh.appendChild(el('p', 'Scan with your phone camera to save my contact'));
    document.body.classList.add('print-stand'); window.print();
    setTimeout(function () { document.body.classList.remove('print-stand'); }, 500);
  };
  if (shared) { $('editor').hidden = true; $('link').hidden = true; $('editLink').hidden = false; document.title = ([shared.first, shared.last].join(' ').trim() || 'Contact') + ' · Digital card'; }
  else {
    try { var s = JSON.parse(localStorage.getItem('dbc') || '{}'); VCard.FIELDS.forEach(function (f) { if (s[f]) $(f).value = s[f]; }); } catch (_) {}
    VCard.FIELDS.forEach(function (f) { $(f).addEventListener('input', render); });
  }
  render();
})();
