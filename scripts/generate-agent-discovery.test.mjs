import test from 'node:test'
import assert from 'node:assert/strict'
import { extractPage, renderMarkdown, decode } from './generate-agent-discovery.mjs'

test('extracts public content, canonical, description and FAQ without scripts or shell', () => {
  const html = '<html><head><title>Doły &amp; Łódź</title><link rel="canonical" href="https://nekrolog-lodz.com/cmentarze-lodz/doly"><meta name="description" content="Godziny &quot;kancelarii&quot;"></head><body><nav>nav secret</nav><main><h1>Cmentarz Doły</h1><p>Adres: <strong>Łódź</strong>.</p><script>hidden secret</script><form><input value="private"><button>submit secret</button></form><h2>Godziny</h2><ul><li>7:30 – 15:00</li></ul><script type="application/ld+json">{"@type":"FAQPage","mainEntity":[{"name":"Kiedy?","acceptedAnswer":{"text":"W dni robocze"}}]}</script></main><footer>footer secret</footer></body></html>'
  const p = extractPage(html)
  assert.equal(p.canonical, 'https://nekrolog-lodz.com/cmentarze-lodz/doly')
  assert.equal(p.title, 'Doły & Łódź')
  assert.equal(p.description, 'Godziny "kancelarii"')
  assert.equal(p.noindex, false)
  assert.equal(p.sections[0].heading, 'Cmentarz Doły')
  assert.match(JSON.stringify(p.sections), /7:30 – 15:00/)
  assert.doesNotMatch(JSON.stringify(p.sections), /secret|private|application\/ld/)
  assert.deepEqual(p.faq, [{ question: 'Kiedy?', answer: 'W dni robocze' }])
})
test('detects noindex and decodes numeric entities safely', () => {
  assert.equal(extractPage('<meta content="noindex,follow" name="robots">').noindex, true)
  assert.equal(decode('&#321;&#xF3;d&#378; &amp; &#x110000;'), 'Łódź & &#x110000;')
})
test('Markdown contains provenance and structured cemetery fields', () => {
  const md = renderMarkdown({ title: 'Doły', canonical_url: 'https://nekrolog-lodz.com/cmentarze-lodz/doly', json_url: 'https://nekrolog-lodz.com/cmentarze-lodz/doly/index.json', language: 'pl-PL', sections: [], faq: [], cemetery: {
    officialName: 'Doły', address: 'Łódź', district: 'Bałuty', typeLabel: 'komunalny', manager: 'ZZM', lastVerified: '2026-09-08', gateHours: { summer: '7–20', winter: '8–17' }, office: { name: 'Kancelaria', address: 'Łódź', hours: [] }, sources: [{ label: 'ZZM', url: 'https://zzm.lodz.pl/' }]
  } })
  assert.match(md, /2026-09-08/)
  assert.match(md, /https:\/\/zzm.lodz.pl\//)
  assert.match(md, /Telefon: nie podano/)
})
