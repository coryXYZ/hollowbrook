// Proxy stand-in for THREE: every property/call/construct returns another stub; numbers coerce to 0.
(function(){const handler={get(t,k){if(k===Symbol.toPrimitive)return()=>0;if(k==='then')return undefined;if(k===Symbol.iterator)return function*(){};if(k in t.__s)return t.__s[k];return mk()},
 set(t,k,v){t.__s[k]=v;return true},apply(){return mk()},construct(){return mk()},has(){return true}};
function mk(){const f=function(){};f.__s={};return new Proxy(f,handler)}window.THREE=mk()})();
