(() => {
  const rowSelector = 'tr.zA, [role="main"] tr[role="row"]';
  const people = '.yW [email], .yP[email], .zF[email], .yW[email]';
  let prefs, frame;
  const states = new WeakMap();

  function clear(row) {
    row.querySelectorAll('.ws-address').forEach(el => el.remove());
    states.delete(row);
  }

  function badge(email) {
    const tag = document.createElement('span');
    tag.className = 'ws-address' + (prefs.highlight ? ' ws-tint' : '');
    tag.dir = 'ltr';
    tag.title = email;
    const label = document.createElement('span');
    label.className = 'ws-text';
    const at = email.lastIndexOf('@');
    if (prefs.mode === 'only') {
      // Keep the original saved preference key for existing installations.
      const domain = document.createElement('strong');
      domain.textContent = email.slice(at);
      label.append(email.slice(0, at), domain);
    } else {
      label.textContent = prefs.mode === 'domain' ? email.slice(at) : email;
    }
    tag.append(label);
    if (prefs.copy) {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = 'Copy ' + email;
      button.setAttribute('aria-label', button.title);
      button.textContent = '⧉';
      for (const event of ['mousedown','mouseup','keydown','keyup']) {
        button.addEventListener(event, e => e.stopPropagation());
      }
      button.addEventListener('click', async e => {
        e.preventDefault();
        e.stopPropagation();
        try {
          await navigator.clipboard.writeText(email);
          button.textContent = '✓';
          button.title = 'Copied';
        } catch {
          button.textContent = '!';
          button.title = 'Copy blocked by browser';
        }
        setTimeout(() => {
          button.textContent = '⧉';
          button.title = 'Copy ' + email;
        }, 1600);
      });
      tag.append(button);
    }
    return tag;
  }

  function render(row) {
    const nodes = Array.from(row.querySelectorAll(people));
    const addresses = nodes.map(n => n.getAttribute('email').trim());
    const key = JSON.stringify([prefs, addresses]);
    const subject = row.querySelector('.y6, .bog');
    const prev = states.get(row);
    if (prev && prev.key === key && prev.subject === subject && prev.nodes.every((n,i) => n === nodes[i])
        && prev.tags.every(t => row.contains(t))) return;
    clear(row);
    const tags = [];
    const seen = new Set();
    // Put the badge next to the subject to avoid Gmail's narrow sender column.
    nodes.forEach((node,i) => {
      const email = addresses[i];
      if (!/^[^@\s]+@[^@\s]+$/.test(email)) return;
      if (seen.has(email)) return;
      seen.add(email);
      const tag = badge(email);
      tags.push(tag);
      if (subject) subject.before(tag);
      else node.after(tag);
    });
    states.set(row, {key,nodes,tags,subject});
  }

  // Only revisit changed message rows while Gmail updates other parts of the page.
  const pending = new Set();
  let refreshAll = true;
  const observer = new MutationObserver(records => {
    for (const change of records) {
      if (change.target.closest?.('.ws-address')) continue;
      const row = change.target.closest?.(rowSelector);
      if (row) pending.add(row);
      else for (const node of change.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches(rowSelector)) pending.add(node);
        node.querySelectorAll(rowSelector).forEach(r => pending.add(r));
      }
    }
    if (pending.size && !frame) frame = requestAnimationFrame(update);
  });
  function schedule() {
    refreshAll = true;
    if (!frame) frame = requestAnimationFrame(update);
  }
  function update() {
    frame = 0;
    observer.disconnect();
    const sent = /^#sent(?:\/|$)/.test(location.hash);
    const active = prefs.enabled && (sent ? prefs.sent : prefs.inbox);
    const rows = refreshAll ? document.querySelectorAll(rowSelector) : pending;
    rows.forEach(row => {
      if (!row.isConnected) return;
      if (active) render(row);
      else clear(row);
    });
    refreshAll = false;
    pending.clear();
    if (active) observer.observe(document.body, {
      childList:true, subtree:true, attributes:true, attributeFilter:['email']
    });
  }
  chrome.storage.local.get(defaults).then(initial => {
    prefs = initial;
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      for (const k of Object.keys(defaults)) {
        if (changes[k]) prefs[k] = changes[k].newValue ?? defaults[k];
      }
      schedule();
    });
    window.addEventListener('hashchange', schedule);
    schedule();
  });
})();
