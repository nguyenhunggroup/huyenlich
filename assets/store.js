/* Nhắc việc và sổ giỗ: lưu trên thiết bị, đồng bộ với Supabase khi đăng nhập.
   Mỗi mục: { id, kind: 'nhac', title, date, done } hoặc { id, kind: 'gio', title, d, m }. */
const Store = (() => {
  const GUEST = 'hl-v1-khach', accountKey = (id) => 'hl-v1-tk:' + id, PAGE = 500;
  /* crypto.randomUUID chỉ có trên HTTPS, trang này có thể mở bằng HTTP. */
  const uuid = () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128; const x = [...b].map((n) => n.toString(16).padStart(2, '0')).join(''); return [x.slice(0, 8), x.slice(8, 12), x.slice(12, 16), x.slice(16, 20), x.slice(20)].join('-'); };
  const TABLES = {
    nhac: { name: 'calendar_events', cols: 'id,title,event_date,done', owner: 'owner_id',
      row: (e, uid) => ({ id: e.id, owner_id: uid, title: e.title, event_date: e.date, done: !!e.done }),
      item: (r) => ({ id: r.id, kind: 'nhac', title: r.title, date: r.event_date, done: r.done }) },
    /* Mỗi tài khoản có một gia đình riêng, dùng luôn id tài khoản để hai thiết bị không tạo trùng. */
    gio: { name: 'family_events', cols: 'id,title,lunar_day,lunar_month', owner: 'family_id',
      row: (e, uid) => ({ id: e.id, family_id: uid, title: e.title, lunar_day: e.d, lunar_month: e.m, is_leap: false, missing_leap_policy: 'regular' }),
      item: (r) => ({ id: r.id, kind: 'gio', title: r.title, d: r.lunar_day, m: r.lunar_month }) },
  };
  const valid = (e) => e && typeof e.id === 'string' && typeof e.title === 'string' && (e.kind === 'nhac' ? /^\d{4}-\d\d-\d\d$/.test(e.date) : e.kind === 'gio' && e.d >= 1 && e.d <= 30 && e.m >= 1 && e.m <= 12);
  const load = (key) => { try { const c = JSON.parse(localStorage.getItem(key)); return { items: (c.items || []).filter(valid), pending: c.pending || {} }; } catch { return { items: [], pending: {} }; } };
  const persist = (key, c) => localStorage.setItem(key, JSON.stringify(c));

  /* Đăng nhập cần HTTPS: phiên đăng nhập không được đi qua kết nối không mã hóa. */
  const cfg = window.HUYEN_LICH || {}, secure = window.isSecureContext;
  const db = secure && cfg.url && cfg.key && window.supabase ? window.supabase.createClient(cfg.url, cfg.key, { auth: { flowType: 'pkce' } }) : null;
  const state = { items: [], user: null, status: 'guest', guest: 0, checking: !!db, canSignIn: !!db, secure };
  let cache = load(GUEST), uid = null, running = false, again = false;
  const subs = new Set(), emit = () => { state.items = cache.items; state.guest = uid ? load(GUEST).items.length : 0; subs.forEach((f) => f()); };
  state.items = cache.items;

  const run = async (q) => { const { data, error } = await q; if (error) throw error; return data; };
  async function fetchAll(kind, id) {
    const t = TABLES[kind], out = [];
    for (let from = 0; ; from += PAGE) {
      const rows = await run(db.from(t.name).select(t.cols).eq(t.owner, id).order('id').range(from, from + PAGE - 1));
      out.push(...rows.map(t.item));
      if (rows.length < PAGE) return out;
    }
  }
  /* Không dùng upsert: RLS đòi đọc được dòng mới trước khi dòng đó tồn tại. */
  async function ensureFamily(id) {
    if ((await run(db.from('family_groups').select('id').eq('id', id))).length) return;
    const { error } = await db.from('family_groups').insert({ id, owner_id: id, name: 'Gia đình' });
    if (error && error.code !== '23505') throw error;
  }
  async function syncOnce(id) {
    const put = (c) => { if (uid !== id) throw new Error('account changed'); persist(accountKey(id), c); cache = c; emit(); };
    const sent = cache;
    for (const kind of Object.keys(TABLES)) {
      const t = TABLES[kind], ids = Object.keys(sent.pending).filter((x) => sent.pending[x].kind === kind);
      if (ids.length && kind === 'gio') await ensureFamily(id);
      for (let i = 0; i < ids.length; i += 100) {
        const gone = new Set(ids.slice(i, i + 100)), up = sent.items.filter((e) => gone.has(e.id));
        up.forEach((e) => gone.delete(e.id));
        if (up.length) await run(db.from(t.name).upsert(up.map((e) => t.row(e, id))));
        if (gone.size) await run(db.from(t.name).delete().eq(t.owner, id).in('id', [...gone]));
      }
    }
    /* Mục được sửa tiếp trong lúc gửi có mã khác nên vẫn nằm trong hàng chờ. */
    put({ items: cache.items, pending: Object.fromEntries(Object.entries(cache.pending).filter(([x, p]) => sent.pending[x]?.mark !== p.mark)) });
    const before = cache, remote = (await Promise.all(Object.keys(TABLES).map((k) => fetchAll(k, id)))).flat();
    if (cache === before) put({ items: [...remote.filter((e) => !before.pending[e.id]), ...before.items.filter((e) => before.pending[e.id])], pending: before.pending });
  }
  async function sync() {
    if (!db || !uid) return;
    if (running) { again = true; return; }
    running = true;
    while (uid) {
      const id = uid; let ok = true; again = false; state.status = 'syncing'; emit();
      try { await syncOnce(id); } catch { ok = false; }
      if (uid !== id || (ok && again)) continue;
      state.status = ok ? 'synced' : 'waiting'; emit(); break;
    }
    running = false;
  }
  /* Trả về false khi trình duyệt không lưu được. */
  function save(items) {
    const old = new Map(cache.items.map((e) => [e.id, e])), next = new Set(items.map((e) => e.id)), pending = { ...cache.pending };
    if (uid) {
      items.forEach((e) => { if (old.get(e.id) !== e) pending[e.id] = { mark: uuid(), kind: e.kind }; });
      old.forEach((e, id) => { if (!next.has(id)) pending[id] = { mark: uuid(), kind: e.kind }; });
    }
    const c = { items, pending };
    try { persist(uid ? accountKey(uid) : GUEST, c); } catch { return false; }
    cache = c; emit(); sync(); return true;
  }
  function open(user) {
    const id = user?.id ?? null; state.checking = false; state.user = user ? { email: user.email } : null;
    if (id !== uid) {
      const old = uid; uid = id;
      if (old && !id && !Object.keys(load(accountKey(old)).pending).length) localStorage.removeItem(accountKey(old));
      cache = load(id ? accountKey(id) : GUEST); state.status = 'guest';
      if (id) sync();
    }
    emit();
  }
  if (db) {
    /* Không gọi Supabase ngay trong callback: thư viện đang giữ khóa phiên. */
    db.auth.onAuthStateChange((_e, session) => setTimeout(() => open(session?.user), 0));
    addEventListener('online', sync);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
  }
  const back = new URLSearchParams(location.search), hash = new URLSearchParams(location.hash.slice(1));
  const signInFailed = back.has('error') || hash.has('error'), returning = signInFailed || back.has('code');
  if (signInFailed) history.replaceState(null, '', location.pathname);

  return {
    state, returning, signInFailed, save,
    subscribe: (f) => { subs.add(f); return () => subs.delete(f); },
    add: (e) => save([...cache.items, { ...e, id: uuid() }]),
    change: (id, patch) => save(cache.items.map((e) => (e.id === id ? { ...e, ...patch } : e))),
    remove: (id) => save(cache.items.filter((e) => e.id !== id)),
    /* Id mới, để không đụng mục mà tài khoản khác đã nhận từ cùng thiết bị. */
    adoptGuest: () => { if (!uid) return false; const ok = save([...cache.items, ...load(GUEST).items.map((e) => ({ ...e, id: uuid() }))]); if (ok) { localStorage.removeItem(GUEST); emit(); } return ok; },
    async signIn(email) {
      try {
        const { error } = await db.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + '/' } });
        if (!error) return 'Đã gửi thư. Mở liên kết trong thư bằng đúng trình duyệt này.';
        if (error.code === 'email_address_not_authorized') return 'Đăng nhập đang thử nghiệm, email này chưa nhận được thư.';
        if (error.status === 429) return 'Đã gửi quá nhiều thư. Bạn thử lại sau khoảng một giờ.';
        return 'Chưa gửi được thư. Kiểm tra lại email rồi thử lại.';
      } catch { return 'Không kết nối được máy chủ. Bạn thử lại sau.'; }
    },
    /* Chỉ thoát trên thiết bị này. */
    async signOut() { const { error } = await db.auth.signOut({ scope: 'local' }); return error ? 'Chưa đăng xuất được. Bạn thử lại nhé.' : 'Đã đăng xuất.'; },
  };
})();
