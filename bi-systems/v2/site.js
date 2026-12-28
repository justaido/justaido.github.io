// Small runtime: a page's Component holds the state, mount() ties it to data-* attributes.
class DCLogic {
  setState(next) { Object.assign(this.state, next); if (this.render) this.render(); }
}
function mount(c) {
  const all = (name) => [...document.querySelectorAll('[data-' + name + ']')];
  let v = c.renderVals();
  for (const type of ['click', 'submit', 'change']) {
    for (const el of all(type)) {
      // text fields update while typing, lists when a choice is made
      const event = type === 'change' && el.tagName === 'INPUT' ? 'input' : type;
      el.addEventListener(event, (e) => v[el.dataset[type]](e));
    }
  }
  c.render = () => {
    v = c.renderVals();
    for (const el of all('if')) el.hidden = !v[el.dataset.if];
    for (const el of all('text')) if (el.textContent !== String(v[el.dataset.text])) el.textContent = v[el.dataset.text];
    for (const el of all('value')) if (el.value !== v[el.dataset.value]) el.value = v[el.dataset.value];
    for (const el of all('href')) el.href = v[el.dataset.href];
    for (const el of all('expanded')) el.setAttribute('aria-expanded', v[el.dataset.expanded]);
  };
  c.render();
}
