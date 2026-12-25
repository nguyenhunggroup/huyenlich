/* Dựng giao diện từ mẫu trong index.html bằng React. */
const DCLogic = class extends React.Component {};
const mount = (Component) => {
  const h = React.createElement;
  const get = (p, c) => (p === 'true' ? true : p === 'false' ? false : p.split('.').reduce((o, k) => (o == null ? undefined : o[k]), c));
  const one = /^\{\{ ([\w.]+) \}\}$/, all = /\{\{ ([\w.]+) \}\}/g;
  const fill = (s, c) => { const m = one.exec(s); return m ? get(m[1], c) : s.replace(all, (_, p) => get(p, c) ?? ''); };
  const camel = (s) => s.replace(/-([a-z])/g, (_, x) => x.toUpperCase());
  const css = (t) => { const o = {}; String(t).split(';').forEach((d) => { const i = d.indexOf(':'); if (i > 0) { const k = d.slice(0, i).trim(); o[k.startsWith('--') ? k : camel(k)] = d.slice(i + 1).trim(); } }); return o; };
  const NAME = { class: 'className', for: 'htmlFor', onclick: 'onClick', onchange: 'onChange', onsubmit: 'onSubmit', autocomplete: 'autoComplete' };
  const node = (n, c, key) => {
    if (n.nodeType === 3) return fill(n.data, c);
    if (n.nodeType !== 1) return null;
    const kids = (ctx) => [...n.childNodes].map((x, i) => node(x, ctx, i)), t = n.localName;
    if (t === 'sc-if') return fill(n.getAttribute('value'), c) ? h(React.Fragment, { key }, ...kids(c)) : null;
    if (t === 'sc-for') return h(React.Fragment, { key }, ...(fill(n.getAttribute('list'), c) || []).map((v, i) => h(React.Fragment, { key: i }, ...kids({ ...c, [n.getAttribute('as')]: v, $index: i }))));
    /* Mẫu dùng chung: <sc-mau name="id" value="{{ x }}"> vẽ template#id với L = x. */
    if (t === 'sc-mau') return h(React.Fragment, { key }, ...[...document.getElementById(n.getAttribute('name')).content.childNodes].map((x, i) => node(x, { ...c, L: fill(n.getAttribute('value'), c) }, i)));
    const p = { key };
    for (const a of n.attributes) { const v = fill(a.value, c); if (a.name === 'style') p.style = css(v); else p[NAME[a.name] || (/^(aria|data)-/.test(a.name) ? a.name : camel(a.name))] = v; }
    return h(t, p, ...kids(c));
  };
  const tpl = document.getElementById('mau').content;
  Component.prototype.render = function () { const c = this.renderVals(); return h(React.Fragment, null, ...[...tpl.childNodes].map((x, i) => node(x, c, i))); };
  ReactDOM.createRoot(document.getElementById('app')).render(h(Component));
};
