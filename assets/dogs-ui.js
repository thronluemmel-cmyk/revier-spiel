/* Purchases, one active companion and movable kennel use the shared transactions. */
(root=>{'use strict';
const D=root.RevierDogs,Art=root.RevierDogArt,$=id=>document.getElementById(id);let api;
function message(result,success){const text=result?.ok?success:result?.reason||'Aktion nicht verfügbar.';const status=$('adventure-shop-status');if(status)status.textContent=text;api.notify(text);}
function openShop(){if(!api)return;const cabin=$('cabin-dialog');if(!cabin.open)root.RevierCabin.open();$('cabin-shop').click();$('shop-dogs')?.scrollIntoView({block:'start'});}
function beginPlacement(){const s=api.getState();if(!s.cabin){api.notify('Baue zuerst eine Jagdhütte. Die Hundehütte gehört in ihre Nähe.');return;}root.RevierAdventureUI.beginPlacement('kennel');}
function update(){
 if(!api)return;const s=api.getState(),d=D.state(s),k=d.kennel,placing=root.RevierAdventureUI.placing==='kennel',b=$('kennel-map'),tool=$('kennel-build');
 const label=k.x===null?'Hundehütte aufstellen':'Hundehütte versetzen';
 if(b){b.hidden=!k.owned;b.innerHTML=Art.kennelSVG()+'<span>'+(placing?'Hundehütte setzen abbrechen':label)+'</span>';}
 if(tool){tool.hidden=!k.owned;tool.title=label+' · höchstens 30 Spielmeter von der Jagdhütte';tool.setAttribute('aria-label',label);tool.setAttribute('aria-pressed',String(placing));tool.classList.toggle('active',placing);}
}
function renderShop(container){
 if(!api||!container)return;const s=api.getState(),a=root.RevierAdventure.ensure(s),d=D.state(s),k=d.kennel,ready=D.ready(s);
 container.innerHTML=`<h3>Hundehütte &amp; Begleiter</h3><div class="adventure-shop-boat dog-house-card">${Art.kennelSVG()}<div><h4>Deine Hundehütte</h4><strong>🪙 100 Taler · einmal kaufen</strong><p>Auf freiem Land höchstens <strong>30 Spielmeter von der Jagdhütte</strong> aufstellen. Das Feld vor dem Eingang bleibt frei. Danach kannst du Hunde kaufen und einen Begleiter auswählen.</p>${!k.owned?`<button id="buy-kennel" type="button" ${a.wallet.balance<100?'disabled':''}>Hundehütte für 100 Taler kaufen</button>`:`<p class="adventure-owned">✓ Hundehütte gekauft${k.x===null?' · noch nicht aufgestellt':''}</p><button id="place-kennel" type="button" ${s.cabin?'':'disabled'}>${s.cabin?k.x===null?'Hundehütte auf der Karte aufstellen':'Hundehütte auf der Karte versetzen':'Zuerst eine Jagdhütte bauen'}</button>${k.x!==null?'<button id="find-kennel" type="button">Hundehütte auf der Karte zeigen</button>':''}`}</div></div><p class="dog-shop-hint">${ready?'Du kannst alle fünf Hunde besitzen. Genau ein Hund begleitet dich; die anderen bleiben bei ihrer Hundehütte.':'Hunde werden freigeschaltet, sobald deine gekaufte Hundehütte bei der Jagdhütte steht.'}</p><div class="dog-catalog">${D.catalog.map(dog=>{const owned=d.owned.includes(dog.id),selected=d.active===dog.id;return `<article class="dog-card ${selected&&ready?'dog-selected':''}" data-dog-card="${dog.id}">${Art.svg(dog.id)}<h4>${dog.name}</h4><p>${owned?selected&&ready?'✓ Dein Begleiter':selected?'Ausgewählt · Hundehütte zuerst aufstellen':'Gekauft · wartet zu Hause':'🪙 100 Taler'}</p><button type="button" data-dog-${owned?'select':'buy'}="${dog.id}" ${!ready||!owned&&a.wallet.balance<100||owned&&selected?'disabled':''}>${owned?selected?'Ausgewählt':'Mitnehmen':ready?'Für 100 Taler kaufen':'Zuerst Hundehütte aufstellen'}</button></article>`;}).join('')}</div>${d.active!==null?'<button id="dog-stay" type="button">Begleiter an der Hundehütte lassen</button>':''}<p class="hint">Der erste gekaufte Hund begleitet dich automatisch. Weitere Hunde wählst du mit „Mitnehmen“ aus. Dein Begleiter läuft neben dir, wechselt gelegentlich die Seite und wartet an Land, während du Boot fährst.</p>`;
 const buy=$('buy-kennel');if(buy)buy.onclick=()=>message(root.RevierAdventureUI.transaction(D.buyKennel),'Hundehütte gekauft und gespeichert. Stelle sie jetzt nahe der Jagdhütte auf.');
 const place=$('place-kennel');if(place)place.onclick=beginPlacement;
 const find=$('find-kennel');if(find)find.onclick=()=>{for(const id of ['adventure-shop','cabin-dialog'])if($(id).open)$(id).close();root.RevierExpedition?.close();api.focus(k.x+.5,k.z+.5);api.notify('Hier steht deine Hundehütte. Antippen öffnet die Hundeauswahl.');};
 for(const b of container.querySelectorAll('[data-dog-buy]'))b.onclick=()=>{const id=b.dataset.dogBuy;message(root.RevierAdventureUI.transaction(s=>D.buyDog(s,id)),D.byId[id].name+' gekauft und gespeichert.');};
 for(const b of container.querySelectorAll('[data-dog-select]'))b.onclick=()=>{const id=b.dataset.dogSelect;message(root.RevierAdventureUI.transaction(s=>D.select(s,id)),D.byId[id].name+' begleitet dich jetzt.');};
 const stay=$('dog-stay');if(stay)stay.onclick=()=>message(root.RevierAdventureUI.transaction(s=>D.select(s,null)),'Dein Hund wartet an der Hundehütte.');
}
function init(options){
 api=options;const tool=document.createElement('button');tool.id='kennel-build';tool.type='button';tool.hidden=true;tool.innerHTML='<span class="tool-art art-kennel" aria-hidden="true">'+Art.kennelSVG()+'</span>Hundehütte';$('tools').append(tool);
 for(const b of [tool,$('kennel-map')])b.onclick=()=>{if(root.RevierAdventureUI.placing==='kennel')root.RevierAdventureUI.cancelPlacement();else beginPlacement();};update();
}
root.RevierDogsUI={init,update,renderShop,openShop};
})(typeof window==='undefined'?globalThis:window);
