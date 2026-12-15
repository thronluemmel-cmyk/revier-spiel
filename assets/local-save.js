/* One existing local save slot; the kids timer never creates download files. */
(root=>{'use strict';const INTERVAL=120000;let api,timer=null,previousState=null;const $=id=>document.getElementById(id);
function status(text){$('local-save-status').textContent=text;}
function save(source='manual'){if(!api)return false;let ok=false;try{if(root.RevierExpedition?.active)root.RevierExpedition.save();ok=api.persist()===true;}catch{}const text=ok?(source==='auto'?'Automatisch lokal gespeichert': 'Lokal gespeichert')+' · '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}):'Speichern nicht möglich: Browserspeicher blockiert oder voll. Bitte Spielstand exportieren.';status(text);api.notify(text);return ok;}
function sync(){if(!api)return;const s=api.getState(),enabled=root.RevierKids.state(s).enabled;if(previousState!==s||!enabled){if(timer!==null)clearInterval(timer);timer=null;previousState=s;}if(enabled&&timer===null)timer=setInterval(()=>{if(root.RevierKids.state(api.getState()).enabled)save('auto');else sync();},INTERVAL);}
function loaded(ok){status(ok?'Lokaler Spielstand geladen.':'Kein gültiger lokaler Spielstand vorhanden.');sync();}
function init(options){api=options;sync();}
root.RevierLocalSave={init,sync,save,loaded};
})(window);
