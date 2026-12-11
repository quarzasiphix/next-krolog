// A real document URL gives OSM tiles a valid website Referer; srcdoc can lose it.
// Only finite, bounded public coordinates are interpolated into the document.
import { htmlHeaders } from '../_lib/headers'

function cooperativeMapDocument(lat: number, lng: number, approximate: boolean): string {
  const center = JSON.stringify([lat, lng])
  const fullMap = `https://www.openstreetmap.org/?mlat=${lat}&amp;mlon=${lng}#map=${approximate ? 15 : 17}/${lat}/${lng}`
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet-gesture-handling@1.2.2/dist/leaflet-gesture-handling.min.css">
<style>html,body,#map{height:100%;margin:0}body{background:#e9e5dc;font:16px system-ui,sans-serif}#map{display:grid;place-items:center}#map.leaflet-container{display:block}.map-fallback{color:#222;text-align:center;padding:1rem}</style></head>
<body><div id="map"><a class="map-fallback" href="${fullMap}" target="_blank" rel="noopener">Otwórz mapę w OpenStreetMap</a></div>
<script src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js"></script>
<script src="https://cdn.jsdelivr.net/npm/leaflet-gesture-handling@1.2.2/dist/leaflet-gesture-handling.min.js"></script>
<script>
(function(){
  var node=document.getElementById('map');
  var touch=window.matchMedia('(any-pointer: coarse)').matches || navigator.maxTouchPoints>0;
  if(!window.L) return;
  var center=${center};
  var map=L.map(node,{center:center,zoom:${approximate ? 15 : 17},gestureHandling:touch,gestureHandlingOptions:{text:{touch:'Użyj dwóch palców, aby przesunąć mapę',scroll:'Użyj Ctrl i przewijania, aby powiększyć mapę',scrollMac:'Użyj ⌘ i przewijania, aby powiększyć mapę'}}});
  if(touch && !map.gestureHandling){map.remove();return;}
  var fallback=node.querySelector('.map-fallback');
  fallback.remove();
  var tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,referrerPolicy:'strict-origin-when-cross-origin',attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'}).addTo(map);
  L.marker(center).addTo(map);
  tiles.on('tileerror',function(){if(!node.contains(fallback)){fallback.style.cssText='position:absolute;z-index:1000;bottom:24px;left:8px;right:8px;background:white;border-radius:4px;padding:8px';node.appendChild(fallback);}});
})();
</script></body></html>`
}


export function onRequestGet({ request }: { request: Request }): Response {
  const params = new URL(request.url).searchParams
  const headers = htmlHeaders(request, {
    'x-frame-options': 'SAMEORIGIN',
    'x-robots-tag': 'noindex, nofollow',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'cache-control': 'public, max-age=300',
    'content-security-policy': "default-src 'none'; script-src 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'unsafe-inline' https://cdn.jsdelivr.net; img-src https://cdn.jsdelivr.net https://tile.openstreetmap.org data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
  })
  const rawLat = params.get('lat'), rawLng = params.get('lng')
  const lat = Number(rawLat), lng = Number(rawLng)
  if (!rawLat?.trim() || !rawLng?.trim() || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 85.05112878 || Math.abs(lng) > 180) {
    return new Response('Nieprawidłowe współrzędne.', { status: 400, headers: { ...headers, 'cache-control': 'no-store' } })
  }
  return new Response(cooperativeMapDocument(lat, lng, params.get('approximate') === '1'), { headers })
}
