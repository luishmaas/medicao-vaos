/* Guarda o app no celular para abrir sem internet.
   A pagina (index.html) vem sempre da internet quando tem sinal, entao atualizacoes aparecem na hora;
   sem sinal, abre a copia guardada. Os outros arquivos (icones, manifest) vem da copia e se atualizam por tras. */
const CACHE='medicao-vaos-v7';
const FILES=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const pagina=r.mode==='navigate'||/\/(index\.html)?$/.test(new URL(r.url).pathname);
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r,pagina?{cache:'no-store'}:undefined).then(res=>{if(res&&res.ok&&new URL(r.url).origin===location.origin)c.put(r,res.clone());return res});
    if(pagina)return net.catch(()=>hit||c.match('./index.html'));
    return hit||net.catch(()=>hit);
  }));
});
