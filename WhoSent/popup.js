const byId = id => document.getElementById(id);
chrome.storage.local.get(defaults).then(prefs => {
  function paint() {
    for (const box of document.querySelectorAll('[type=checkbox]')) box.checked = prefs[box.id];
    for (const radio of document.querySelectorAll('[name=mode]')) radio.checked = prefs.mode === radio.value;
    byId('status').textContent = prefs.enabled ? 'On' : 'Off';
    const active = prefs.enabled && prefs.inbox;
    const address = byId('address');
    address.classList.toggle('tint', active && prefs.highlight);
    address.hidden = !active;
    address.style.display = active ? 'inline-block' : 'none';
    address.textContent = prefs.mode === 'domain' ? '' : 'victor';
    const domain = document.createElement(prefs.mode === 'only' ? 'strong' : 'span');
    domain.textContent = '@example.com';
    address.append(domain, prefs.copy ? ' ⧉' : '');
  }
  paint();
  document.addEventListener('change', ({target}) => {
    const key = target.id || 'mode';
    prefs[key] = target.id ? target.checked : target.value;
    paint();
    chrome.storage.local.set({[key]:prefs[key]}).catch(() => {
      document.querySelector('footer').textContent = 'Could not save settings. Reopen WhoSent.';
    });
  });
});
