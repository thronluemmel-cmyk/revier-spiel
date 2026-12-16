/* One existing local save slot; the kids timer never creates download files. */
(root=>{'use strict';const INTERVAL=120000;let api,timer=null,previousState=null;const $=id=>document.getElementById(id);
function status(text){$('local-save-status').textContent=text;}
function save(source='manual'){if(!api)return false;let ok=false;try{if(root.RevierExpedition?.active)root.RevierExpedition.save();ok=api.persist()===true;}catch{}const text=ok?(source==='auto'?'Automatisch lokal gespeichert': 'Lokal gespeichert')+' und zurückgelesen · lokal auf diesem Gerät / in diesem Browser · '+new Date().toLocaleString('de-DE'):'Speichern nicht möglich: '+(api.storageInfo().error||'Browserspeicher blockiert oder voll.')+' Bitte Spielstand exportieren.';status(text);api.notify(text);return ok;}
function sync(){if(!api)return;const s=api.getState(),enabled=root.RevierKids.state(s).enabled;if(previousState!==s||!enabled){if(timer!==null)clearInterval(timer);timer=null;previousState=s;}if(enabled&&timer===null)timer=setInterval(()=>{if(root.RevierKids.state(api.getState()).enabled)save('auto');else sync();},INTERVAL);}
function loaded(ok){status(ok?'Lokaler Spielstand geladen.':'Kein gültiger lokaler Spielstand vorhanden.');sync();}
function init(options){api=options;const info=api.storageInfo(),stamp=api.getState().lastSavedAt;status(info.blocked?info.error:info.startupLoaded?"Lokaler Spielstand automatisch geladen · auf diesem Gerät / in diesem Browser"+(stamp?" · letzte bestätigte Sicherung: "+new Date(stamp).toLocaleString("de-DE"):""):"Lokal auf diesem Gerät / in diesem Browser · noch keine bestätigte Sicherung.");sync();}
root.RevierLocalSave={init,sync,save,loaded};
})(window);
