// O1 public obituary read model and renderer. No routes, storage or publication.
// Contract: ksiegai/docs/plans/obituary-platform/03-public-api.md.
export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
}
const text = value => typeof value === 'string' && value.trim() ? value : null;
function isoDate(value) {
  if(typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value+'T12:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0,10) === value ? value : null;
}
function polishDate(value) {
  const valid = isoDate(value);
  return valid ? new Intl.DateTimeFormat('pl-PL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(valid+'T12:00:00Z')) : null;
}
function httpsUrl(value) {
  if(typeof value !== 'string') return null;
  try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password ? u.href : null; } catch { return null; }
}
export function parsePublicObituary(payload) {
  const d = payload?.data;
  if(payload?.meta?.schema !== 'obituary@1' || !d || !text(d.id) || !text(d.slug) || !text(d.person?.display_name) || !isoDate(d.person?.death_date) || typeof d.robots?.index !== 'boolean' || !Number.isSafeInteger(d.revision) || d.revision < 1 || !httpsUrl(d.canonical_url)) throw new Error('Invalid public obituary response');
  // Explicit read model for O1. Never spread a case, party, or raw response.
  return {
    id:d.id, slug:d.slug, canonicalUrl:httpsUrl(d.canonical_url), indexable:d.robots.index, revision:d.revision,
    name:d.person.display_name, deathDate:d.person.death_date, ageText:text(d.person.age_text),
    ceremonyDate:isoDate(d.ceremony?.date), ceremonyTime:typeof d.ceremony?.time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(d.ceremony.time) ? d.ceremony.time : null,
    ceremonyLocation:text(d.ceremony?.location), startLocation:text(d.ceremony?.start_location), ceremonyExtra:text(d.ceremony?.extra),
    cemetery:text(d.burial?.cemetery), cemeteryAddress:text(d.burial?.cemetery_address),
    intro:text(d.texts?.intro), body:text(d.texts?.body), familyMessage:text(d.texts?.family_message), closing:text(d.texts?.closing),
    businessName:text(d.business?.name),
  };
}
export function renderObituaryHtml(notice) {
  const e=escapeHtml;
  const p=value=>value ? '<p class="mt-4 whitespace-pre-line leading-relaxed text-gray-200">'+e(value)+'</p>' : '';
  const ceremony=[polishDate(notice.ceremonyDate),notice.ceremonyTime ? 'godz. '+notice.ceremonyTime:null].filter(Boolean).join(', ');
  const location=[...new Set([notice.ceremonyLocation,notice.startLocation].filter(Boolean))];
  const burial=[notice.cemetery,notice.cemeteryAddress].filter(Boolean).join(', ');
  return '<article class="mx-auto max-w-3xl rounded-lg border border-white/10 p-6 text-center sm:p-10" lang="pl"><header>'+
    p(notice.intro)+'<h1 class="mt-4 text-4xl font-playfair text-white">'+e(notice.name)+'</h1><p class="mt-3 text-gray-300">Data śmierci: <time datetime="'+e(notice.deathDate)+'">'+e(polishDate(notice.deathDate))+'</time></p>'+p(notice.ageText)+'</header>'+p(notice.body)+
    (ceremony || location.length || notice.ceremonyExtra ? '<section class="mt-8 border-t border-white/10 pt-5"><h2 class="text-xl font-semibold text-white">Uroczystości pogrzebowe</h2>'+p(ceremony)+location.map(p).join('')+p(notice.ceremonyExtra)+'</section>':'')+
    (burial ? '<section class="mt-6"><h2 class="text-xl font-semibold text-white">Miejsce pochówku</h2>'+p(burial)+'</section>':'')+p(notice.familyMessage)+p(notice.closing)+
    (notice.businessName ? '<footer class="mt-8 border-t border-white/10 pt-4 text-sm text-gray-400">'+e(notice.businessName)+'</footer>':'')+'</article>';
}
export async function fetchPublicObituary({apiOrigin,siteKey,slug,fetcher=fetch}) {
  if(typeof siteKey !== 'string' || typeof slug !== 'string' || !/^[a-z0-9][a-z0-9-]{0,127}$/.test(siteKey) || !/^[a-z0-9][a-z0-9-]{0,199}$/.test(slug)) return {kind:'not_found'};
  const origin=httpsUrl(apiOrigin);
  if(!origin || new URL(origin).pathname !== '/' || new URL(origin).search || new URL(origin).hash) return {kind:'unavailable'};
  try {
    const response=await fetcher(new URL('/v1/public/obituaries/'+siteKey+'/'+slug,origin),{method:'GET',headers:{Accept:'application/json'},redirect:'error',cache:'no-store'});
    if(response.status===410) return {kind:'withdrawn'};
    if(response.status===404) return {kind:'not_found'};
    if(response.status!==200) return {kind:'unavailable'};
    const notice=parsePublicObituary(await response.json());
    return {kind:'ok',notice,html:renderObituaryHtml(notice)};
  } catch { return {kind:'unavailable'}; }
}
