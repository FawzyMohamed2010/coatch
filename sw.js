/* Best Coach offline cache. Keep this file next to index.html. */
var CN='bc-sw-v38';
var KEY=new URL('index.html',self.registration.scope).href;
self.addEventListener('install',function(e){
  self.skipWaiting();
  e.waitUntil(fetch(KEY,{cache:'reload'}).then(function(r){if(r&&r.ok)return caches.open(CN).then(function(c){return c.put(KEY,r)})}).catch(function(){}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CN}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
function isPage(req){
  if(req.method!=='GET')return false;
  var u=new URL(req.url);
  if(u.origin!==self.location.origin)return false;
  if(u.searchParams.has('c'))return false; /* version check: always network */
  var scope=new URL(self.registration.scope).pathname;
  return req.mode==='navigate'||u.pathname===scope||u.pathname===scope+'index.html';
}
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(!isPage(req))return;
  e.respondWith((async function(){
    var cache=await caches.open(CN);
    try{
      var ctl=new AbortController();var t=setTimeout(function(){ctl.abort()},6000);
      var r=await fetch(KEY+(req.url.indexOf('?')>0?'?n='+Date.now():''),{cache:'no-store',signal:ctl.signal});
      clearTimeout(t);
      if(r&&r.ok){var txt=r.clone();cache.put(KEY,txt);return r}
      throw 0;
    }catch(err){
      var m=await cache.match(KEY);
      if(m)return m;
      return new Response('<meta charset="utf-8"><body style="font-family:sans-serif;text-align:center;padding:40px;direction:rtl">افتح اللعبة مرة واحدة وانت على النت علشان تشتغل بعد كده من غير نت.</body>',{headers:{'content-type':'text/html; charset=utf-8'}});
    }
  })());
});
