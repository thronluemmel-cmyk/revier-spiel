/* Save controls and the player selection on the build map. */
(root => {
  'use strict';
  const INTERVAL = 120000;
  const $ = id => document.getElementById(id);
  let api, timer = null, previousState = null;

  function status(text) {
    $('local-save-status').textContent = text;
  }

  function save(source = 'manual') {
    if (!api) return false;
    let ok = false;
    try { ok = api.persist() === true; } catch {}
    const text = ok
      ? (source === 'auto' ? 'Automatisch lokal gespeichert' : 'Lokal gespeichert') +
        ' · ' + new Date().toLocaleString('de-DE')
      : 'Speichern nicht möglich. ' + (api.storageInfo().error || 'Browserspeicher blockiert oder voll.');
    status(text);
    api.notify(text);
    return ok;
  }

  function autoSaveEnabled() {
    return api.getPlayers().active >= 0 || root.RevierKids.state(api.getState()).enabled;
  }

  function sync() {
    if (!api) return;
    const state = api.getState(), enabled = autoSaveEnabled();
    if (previousState !== state || !enabled) {
      if (timer !== null) clearInterval(timer);
      timer = null;
      previousState = state;
    }
    if (enabled && timer === null) {
      timer = setInterval(() => {
        if (autoSaveEnabled()) save('auto');
        else sync();
      }, INTERVAL);
    }
  }

  function profileStatus(text) {
    $('profile-status').textContent = text;
    $('profile-status').hidden = !text;
  }

  function focusPlayer() {
    $('profile-list').querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  }

  function renderPlayers() {
    const { names, active } = api.getPlayers();
    const list = $('profile-list');
    list.hidden = names.length === 0;
    list.replaceChildren(...names.map((name, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dir = 'auto';
      button.textContent = name;
      button.setAttribute('aria-pressed', String(index === active));
      button.onclick = () => {
        if (api.selectPlayer(index)) {
          profileStatus('');
          focusPlayer();
        } else profileStatus(api.storageInfo().error);
      };
      return button;
    }));
    $('profile-add').textContent = names.length ? '+ Name hinzufügen' : 'Namen eingeben';
    $('transfer-send').textContent = names.length ? '▧ Aktuelles Revier übertragen' : '▧ Spielstand übertragen';
  }

  function bindPlayers() {
    const dialog = $('profile-dialog'), form = $('profile-form'), name = $('profile-name');
    name.maxLength = root.RevierProfiles.MAX_NAME_LENGTH;
    $('profile-add').onclick = () => {
      form.reset();
      $('profile-dialog-status').textContent = '';
      $('profile-help').textContent = api.getPlayers().names.length
        ? 'Ein neuer Name startet mit einer eigenen Karte.'
        : 'Dein bisheriges Revier wird unter diesem Namen gespeichert.';
      dialog.showModal();
      name.focus();
    };
    $('profile-cancel').onclick = () => dialog.close();
    form.onsubmit = event => {
      event.preventDefault();
      if (!api.addPlayer(name.value)) {
        $('profile-dialog-status').textContent = api.storageInfo().error;
        return;
      }
      dialog.close();
      focusPlayer();
    };
  }

  function loaded(ok) {
    status(ok ? 'Spielstand geladen.' : 'Kein gültiger lokaler Spielstand vorhanden.');
    if (ok) {
      profileStatus('');
      renderPlayers();
    }
    sync();
  }

  function init(options) {
    api = options;
    const info = api.storageInfo(), stamp = api.getState().lastSavedAt;
    status(info.blocked ? info.error : info.startupLoaded
      ? 'Spielstand automatisch geladen' + (stamp ? ' · ' + new Date(stamp).toLocaleString('de-DE') : '')
      : 'Der Spielstand bleibt in diesem Browser.');
    bindPlayers();
    renderPlayers();
    sync();
  }

  root.RevierLocalSave = { init, sync, save, loaded };
})(window);
