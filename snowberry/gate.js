/* Snowberry : l'écran du mot de passe, le même que dans les autres jeux BOBO (clé bobo_open_snowberry).
   Une seule ligne à mettre dans snowberry.html, juste après <body> :  <script src="snowberry/gate.js"></script>
   Un verrou contre une enfant curieuse, pas une sécurité : seule l'empreinte du mot de passe est écrite ici.
   Tant que le jeu n'est pas ouvert, le chargement du jeu attend : aucun fichier n'est demandé. */
(function(){var K="bobo_open_snowberry",H="1fpmazh8urq";
try{if(localStorage.getItem(K)==="1")return;}catch(e){}
var X=window.XMLHttpRequest&&XMLHttpRequest.prototype,send0=X&&X.send,wait=[],L=null,done=false;
if(X)X.send=function(){if(done)return send0.apply(this,arguments);wait.push([this,arguments]);};
function h53(s){var a=0xdeadbeef,b=0x41c6ce57,i,c;
 for(i=0;i<s.length;i++){c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}
 a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);
 b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
 return (4294967296*(2097151&b)+(a>>>0)).toString(36);}
function open(){var w=wait,i;done=true;wait=[];if(X)X.send=send0;if(L&&L.parentNode)L.parentNode.removeChild(L);
 for(i=0;i<w.length;i++){try{send0.apply(w[i][0],w[i][1]);}catch(e){}}}
function mount(){var st=document.createElement("style");st.textContent=CSS;(document.head||document.documentElement).appendChild(st);
 L=document.createElement("div");L.id="lk";L.innerHTML=HTML;document.body.insertBefore(L,document.body.firstChild);
 var I=document.getElementById("lk-in"),M=document.getElementById("lk-msg"),B=L.querySelector(".lk-box");
 function tryit(){var v=(I.value||"").toLowerCase().replace(/[^a-z]/g,"");
  if(h53(v)===H){try{localStorage.setItem(K,"1");}catch(e){}open();window.__justUnlocked=true;try{if(window.onBoboUnlock)window.onBoboUnlock();}catch(e){}return;}
  M.textContent="Not yet! Ask your teacher.";B.classList.remove("lk-no");void B.offsetWidth;B.classList.add("lk-no");I.value="";}
 document.getElementById("lk-go").onclick=tryit;
 I.addEventListener("keydown",function(e){if(e.key==="Enter")tryit();});}
var CSS="#lk{position:fixed;top:0;right:0;bottom:0;left:0;z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:16px;background:radial-gradient(ellipse at 50% 30%,#2a7f88 0%,#174a50 55%,#0f3236 100%);color:#fff;font-family:-apple-system,\"Segoe UI\",Roboto,\"PingFang SC\",sans-serif;overflow:auto}\n#lk .lk-box{margin:auto;width:100%;max-width:440px;background:#fff8ea;color:#22303a;border-radius:20px;padding:26px 24px 22px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.4)}\n#lk .lk-ic{width:58px;height:58px;margin:0 auto 10px;border-radius:50%;background:#7d3c6e;color:#fff;display:flex;align-items:center;justify-content:center}\n#lk .lk-ic svg{width:30px;height:30px}\n#lk .lk-t{font-size:28px;font-weight:700;margin-bottom:6px}\n#lk .lk-s{font-size:19px;line-height:1.4;margin-bottom:16px}\n#lk input{display:block;width:100%;font-size:24px;padding:12px 14px;border-radius:12px;border:2px solid #7d3c6e;text-align:center;margin:0 0 12px;background:#fff;color:#222;-webkit-appearance:none}\n#lk button{font-size:22px;font-weight:700;padding:12px 34px;border:0;border-radius:999px;background:#7d3c6e;color:#fff;cursor:pointer}\n#lk #lk-msg{min-height:26px;margin-top:10px;font-size:18px;font-weight:600}\n#lk .lk-no{animation:lkshake .4s ease}\n@media (max-height:420px){#lk{padding:8px}#lk .lk-box{padding:10px 16px 8px}#lk .lk-ic{display:none}#lk .lk-t{font-size:20px;margin-bottom:2px}#lk .lk-s{font-size:14px;margin-bottom:8px}#lk input{font-size:18px;padding:7px 10px;margin-bottom:8px}#lk button{font-size:17px;padding:7px 24px}#lk #lk-msg{min-height:18px;margin-top:4px;font-size:14px}}\n@keyframes lkshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-9px)}75%{transform:translateX(9px)}}\n#lk input{-webkit-user-select:text;user-select:text}",HTML="<div class=\"lk-box\">\n<div class=\"lk-ic\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"4\" y=\"11\" width=\"16\" height=\"10\" rx=\"2\"/><path d=\"M8 11V7a4 4 0 0 1 8 0v4\"/></svg></div>\n<div class=\"lk-t\">Snowberry</div>\n<div class=\"lk-s\">This game opens with your teacher.<br>Type the password.</div>\n<input id=\"lk-in\" type=\"text\" autocomplete=\"off\" autocorrect=\"off\" autocapitalize=\"none\" spellcheck=\"false\" placeholder=\"password\" aria-label=\"Password\">\n<button id=\"lk-go\" type=\"button\">Open</button>\n<div id=\"lk-msg\"></div>\n<a href=\"index.html\" style=\"display:inline-block;margin-top:6px;font-size:17px;color:inherit;opacity:.75\">&larr; All the games</a>\n</div>";
if(document.body)mount();else document.addEventListener("DOMContentLoaded",mount);
})();
