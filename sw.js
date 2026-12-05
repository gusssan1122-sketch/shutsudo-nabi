// 出動ナビ：画面と地図タイルをスマホに保存して、2回目以降を速く・電波が弱くても開けるようにする
const V="shutsudo-v1",SHELL=["./","index.html","manifest.json","icon-180.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=="tiles").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function trimTiles(){const c=await caches.open("tiles"),ks=await c.keys();if(ks.length>1500)for(const k of ks.slice(0,ks.length-1200))await c.delete(k)}
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
 // 画面本体：まずネットから最新を取り、だめなら保存分（更新がすぐ届くように）
 if(u.origin===location.origin){e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))));return}
 // ライブラリ（版を固定しているので保存分をそのまま使う）
 if(/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/.test(u.host)){e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(e.request,cp))}return res})));return}
 // 地図タイル：保存分をすぐ出し、裏で新しくする
 if(u.host==="cyberjapandata.gsi.go.jp"){e.respondWith(caches.open("tiles").then(async c=>{const hit=await c.match(e.request);const net=fetch(e.request).then(res=>{if(res.ok){c.put(e.request,res.clone());trimTiles()}return res}).catch(()=>hit);return hit||net}));return}
});
