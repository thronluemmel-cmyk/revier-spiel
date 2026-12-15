(root=>{'use strict';let api;const $=id=>document.getElementById(id);
function update(){if(api)$('kids-mode').checked=root.RevierKids.state(api.getState()).enabled;}
function init(options){api=options;$('kids-mode').onchange=()=>{const enabled=$('kids-mode').checked,r=root.RevierAdventureUI.transaction(s=>root.RevierKids.toggle(s,enabled));update();api.notify(r.ok?enabled?'Kids-Modus an: Alle fünf aktiven Spielminuten zu Fuß kommt der Münzkobold. Münzen beim Darüberlaufen einsammeln; sie bleiben bis zum nächsten Besuch liegen.':'Kids-Modus aus.':r.reason);};update();}
root.RevierKidsUI={init,update};
})(window);
