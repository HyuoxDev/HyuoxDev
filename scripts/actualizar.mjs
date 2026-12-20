import { writeFile } from 'node:fs/promises';
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const cut = v => Array.from(String(v)).slice(0,65).join('');
async function tarjeta(nombre, titulo, principal, detalle) {
 await writeFile(`assets/${nombre}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="160" viewBox="0 0 900 160"><rect width="900" height="160" rx="16" fill="#181225"/><g font-family="system-ui,sans-serif"><text x="30" y="40" font-size="14" letter-spacing="3" fill="#a78bfa">${esc(titulo)}</text><text x="30" y="83" font-size="23" fill="#ffffff">${esc(cut(principal))}</text><text x="30" y="119" font-size="16" fill="#c6b9dc">${esc(cut(detalle))}</text></g></svg>`);
}
async function json(url, options={}) { const r=await fetch(url,{...options,signal:AbortSignal.timeout(15000)}); if(!r.ok) throw Error(`HTTP ${r.status}`); return r.json(); }
const {LASTFM_USER,LASTFM_API_KEY,ZONEVRA_STATS_URL,ZONEVRA_STATS_TOKEN}=process.env;
if(LASTFM_USER && LASTFM_API_KEY) {
 try { const url=new URL('https://ws.audioscrobbler.com/2.0/'); url.search=new URLSearchParams({method:'user.getrecenttracks',user:LASTFM_USER,api_key:LASTFM_API_KEY,format:'json',limit:'1'}); const data=await json(url); const t=data.recenttracks?.track?.[0]; if(!t?.name) throw Error('Sin canción disponible'); await tarjeta('now-playing',t['@attr']?.nowplaying==='true'?'ESCUCHANDO AHORA':'ÚLTIMA CANCIÓN REGISTRADA',t.name,t.artist?.['#text']??'Artista desconocido'); } catch(e) { console.error('Last.fm:',e.message); process.exitCode=1; }
}
if(ZONEVRA_STATS_URL) {
 try { const data=await json(ZONEVRA_STATS_URL,{headers:ZONEVRA_STATS_TOKEN?{Authorization:`Bearer ${ZONEVRA_STATS_TOKEN}`}:{}}); if(!Number.isSafeInteger(data.users)||data.users<0) throw Error('Campo users inválido'); await tarjeta('zonevra-live','ZONEVRA / MÉTRICAS',`${data.users.toLocaleString('es-CO')} usuarios registrados`,`Actualizado: ${new Date().toLocaleString('es-CO',{timeZone:'America/Bogota'})}`); } catch(e) { console.error('Zonevra:',e.message); process.exitCode=1; }
}
