(root=>{'use strict';let api;const KEY='revier-kids-mode-v1';function preference(){try{return localStorage.getItem(KEY)==='on';}catch{return false;}}const $=id=>document.getElementById(id);
function update(){if(!api)return;const enabled=root.RevierKids.state(api.getState()).enabled;$('kids-mode').checked=enabled;try{const value=enabled?'on':'off';if(localStorage.getItem(KEY)!==value)localStorage.setItem(KEY,value);}catch{}root.RevierLocalSave?.sync();}
function init(options){api=options;$('kids-mode').onchange=()=>{const enabled=$('kids-mode').checked,r=root.RevierAdventureUI.transaction(s=>root.RevierKids.toggle(s,enabled));update();api.notify(r.ok?enabled?'Kids-Modus an: Alle fünf aktiven Spielminuten zu Fuß kommt der Münzkobold. Münzen beim Darüberlaufen einsammeln; sie bleiben bis zum nächsten Besuch liegen.':'Kids-Modus aus.':r.reason);};update();}
root.RevierKidsUI={init,update,preference};
})(window);
