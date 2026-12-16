(root=>{'use strict';let api;const $=id=>document.getElementById(id);
function icon(kind){if(kind==='stable')return root.RevierHomesteadArt.stableSVG();if(kind==='kennel')return root.RevierDogArt.kennelSVG();if(kind==='campfire')return root.RevierWorkshopUI.fireArt;return root.RevierMapSymbols.svg(kind);}
function update(){if(!api)return;const tools=$('tools'),entries=root.RevierBuildInventory.available(api.getState()),keep=new Set(entries.map(e=>e.kind)),placing=root.RevierAdventureUI.placing;
 for(const b of tools.querySelectorAll('[data-build-kind]'))if(!keep.has(b.dataset.buildKind))b.remove();
 for(const e of entries){let b=tools.querySelector('[data-build-kind="'+e.kind+'"]');if(!b){b=document.createElement('button');b.type='button';b.dataset.buildKind=e.kind;if(e.kind==='kennel')b.id='kennel-build';b.innerHTML='<span class="tool-art" aria-hidden="true">'+icon(e.kind)+'</span><span class="build-item-label"></span>';tools.append(b);b.onclick=()=>{const item=root.RevierBuildInventory.available(api.getState()).find(i=>i.kind===e.kind);if(!item)return;if(root.RevierAdventureUI.placing===item.kind)root.RevierAdventureUI.cancelPlacement();else root.RevierAdventureUI.beginPlacement(item.kind,item.id);};}
 const label=e.label+(e.count>1?' · '+e.count:'');b.querySelector('.build-item-label').textContent=label;b.title=label+' aufstellen';b.setAttribute('aria-label',label+' aufstellen');b.setAttribute('aria-pressed',String(placing===e.kind));b.classList.toggle('active',placing===e.kind);b.hidden=false;
 }
 for(const b of tools.querySelectorAll('[data-tool]')){const on=!placing&&b.dataset.tool===api.buildTool();b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}
}
function init(options){api=options;update();}
root.RevierBuildInventoryUI={init,update};
})(window);
