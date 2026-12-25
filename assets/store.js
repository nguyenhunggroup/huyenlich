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

  /* Hồ sơ { ten, ngay, gio, gioi, noi }: khách thì lưu trên thiết bị; có tài khoản thì lưu trên máy chủ và chỉ giữ trong bộ nhớ tạm của trang. */
  const HO_SO = 'hl-v1-ho-so', toProfile = (r) => ({ ten: r?.display_name || '', ngay: r?.birth_date || '', gio: (r?.birth_time || '').slice(0, 5), gioi: r?.gender || '', noi: r?.address || '' });
  const guestProfile = () => {
    let p; try { p = JSON.parse(localStorage.getItem(HO_SO)); } catch { p = null; }
    const lay = (k, mau) => (typeof p?.[k] === 'string' && mau.test(p[k]) ? p[k] : '');
    return { ten: lay('ten', /^[^]{1,120}$/), ngay: lay('ngay', /^\d{4}-\d\d-\d\d$/), gio: lay('gio', /^\d\d:\d\d$/), gioi: lay('gioi', /^(nam|nu)$/), noi: lay('noi', /^[^]{1,200}$/) };
  };
  const hasAny = (p) => Object.values(p).some(Boolean);
  const back = new URLSearchParams(location.search), hash = new URLSearchParams(location.hash.slice(1));
  /* Đăng nhập cần HTTPS: phiên đăng nhập không được đi qua kết nối không mã hóa. */
  const cfg = window.HUYEN_LICH || {}, secure = window.isSecureContext;
  const db = secure && cfg.url && cfg.key && window.supabase ? window.supabase.createClient(cfg.url, cfg.key, { auth: { flowType: 'pkce' } }) : null;
  const state = { items: [], user: null, uid: null, ketGio: 0, status: 'guest', guest: 0, checking: !!db, canSignIn: !!db, secure, profile: guestProfile(), profileStatus: 'ready', guestProfile: false, recovery: false, codeFailed: false };
  let cache = load(GUEST), uid = null, running = false, again = false;
  const subs = new Set(), emit = () => { state.items = cache.items; state.guest = uid ? load(GUEST).items.length : 0; state.guestProfile = !!uid && hasAny(guestProfile()); subs.forEach((f) => f()); };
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
    const sent = cache, ket = new Set(), DAY = 'PRO05';
    for (const kind of Object.keys(TABLES)) {
      const t = TABLES[kind], ids = Object.keys(sent.pending).filter((x) => sent.pending[x].kind === kind);
      if (ids.length && kind === 'gio') await ensureFamily(id);
      const gui = (ds) => run(db.from(t.name).upsert(ds.map((e) => t.row(e, id)))), con = new Map(sent.items.map((e) => [e.id, e])), bo = ids.filter((x) => !con.has(x)), up = ids.filter((x) => con.has(x)).map((x) => con.get(x));
      /* Xóa trước để nhường chỗ cho mục mới khi sổ giỗ có giới hạn. */
      for (let i = 0; i < bo.length; i += 100) await run(db.from(t.name).delete().eq(t.owner, id).in('id', bo.slice(i, i + 100)));
      for (let i = 0; i < up.length; i += 100) {
        const ds = up.slice(i, i + 100);
        try { await gui(ds); } catch (e) {
          if (e.code !== DAY) throw e;
          /* Sổ giỗ đã đầy theo gói: gửi từng mục, mục không vừa giữ lại trên thiết bị. */
          for (const x of ds) try { await gui([x]); } catch (f) { if (f.code !== DAY) throw f; ket.add(x.id); }
        }
      }
    }
    /* Mục được sửa tiếp trong lúc gửi có mã khác nên vẫn nằm trong hàng chờ. */
    put({ items: cache.items, pending: Object.fromEntries(Object.entries(cache.pending).filter(([x, p]) => ket.has(x) || sent.pending[x]?.mark !== p.mark)) });
    state.ketGio = ket.size;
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
  async function loadProfile(user) {
    const id = user.id; state.profileStatus = 'loading'; emit();
    try {
      const [row] = await run(db.from('profiles').select('display_name,birth_date,birth_time,gender,address').eq('id', id));
      if (uid !== id) return;
      state.profile = toProfile(row || { display_name: String(user.user_metadata?.display_name || '').slice(0, 120) }); state.profileStatus = 'ready';
    } catch { if (uid !== id) return; state.profileStatus = 'error'; }
    emit();
  }
  function open(user) {
    const id = user?.id ?? null; state.codeFailed = state.checking && back.has('code') && !user; state.checking = false; state.user = user ? { email: user.email, created: user.created_at } : null;
    if (id !== uid) {
      const old = uid; uid = id; state.uid = id; state.ketGio = 0;
      if (old && !id && !Object.keys(load(accountKey(old)).pending).length) localStorage.removeItem(accountKey(old));
      cache = load(id ? accountKey(id) : GUEST); state.status = 'guest'; state.profile = id ? null : guestProfile(); state.profileStatus = id ? 'loading' : 'ready';
      if (id) { sync(); loadProfile(user); } else state.recovery = false;
    }
    emit();
  }
  if (db) {
    /* Không gọi Supabase ngay trong callback: thư viện đang giữ khóa phiên. */
    db.auth.onAuthStateChange((e, session) => setTimeout(() => { if (e === 'PASSWORD_RECOVERY') state.recovery = true; open(session?.user); }, 0));
    addEventListener('online', sync);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
  }
  const signInFailed = back.has('error') || hash.has('error'), returning = signInFailed || back.has('code');
  if (signInFailed) history.replaceState(null, '', location.pathname);

  const home = () => location.origin + '/';
  const LOI = {
    invalid_credentials: 'Email hoặc mật khẩu không đúng.',
    email_not_confirmed: 'Tài khoản chưa được xác nhận. Bạn mở thư xác nhận trong hộp thư, hoặc dùng Quên mật khẩu để nhận thư mới.',
    email_address_not_authorized: 'Tài khoản đang thử nghiệm, email này chưa nhận được thư.',
    email_address_invalid: 'Địa chỉ email không hợp lệ.', validation_failed: 'Địa chỉ email không hợp lệ.',
    weak_password: 'Mật khẩu này quá dễ đoán. Bạn chọn mật khẩu khác nhé.', same_password: 'Mật khẩu mới phải khác mật khẩu cũ.',
    over_email_send_rate_limit: 'Vừa gửi thư xong hoặc đã gửi quá nhiều. Bạn chờ một phút rồi thử lại; nếu vẫn báo lỗi, thử lại sau một giờ.', over_request_rate_limit: 'Bạn thử quá nhiều lần. Chờ vài phút rồi thử lại nhé.',
    user_banned: 'Tài khoản này đang bị khóa. Bạn liên hệ hỗ trợ nhé.',
    signup_disabled: 'Hiện chưa mở đăng ký tài khoản mới.', reauthentication_needed: 'Bạn đăng xuất, đăng nhập lại rồi đổi mật khẩu nhé.',
    session_not_found: 'Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé.',
  };
  /* Trả về { ok, msg }. Các mã trong `coi` được xem như thành công để không lộ email nào có tài khoản. */
  async function goi(viec, xong, coi = []) {
    try {
      const { error } = await viec();
      if (!error || coi.includes(error.code)) return { ok: true, msg: xong };
      /* Mất mạng: Auth trả về lỗi riêng, bảng dữ liệu trả về lỗi không có mã. */
      if (error.name === 'AuthRetryableFetchError' || (!error.code && !error.status)) throw error;
      return { ok: false, msg: LOI[error.code] || (error.status === 429 ? LOI.over_request_rate_limit : 'Chưa làm được. Bạn thử lại sau nhé.') };
    } catch { return { ok: false, msg: 'Không kết nối được máy chủ. Bạn thử lại sau.' }; }
  }

  return {
    state, returning, signInFailed, save, bao: emit,
    rpc: (ten, thamSo) => (db ? run(db.rpc(ten, thamSo)) : Promise.reject(new Error('no db'))),
    /* Gửi lại các mục giỗ bị giữ khi tài khoản vừa có Pro. */
    dongBoLai: () => { if (state.ketGio) sync(); },
    guestGio: () => (uid ? load(GUEST).items.filter((e) => e.kind === 'gio').length : 0),
    subscribe: (f) => { subs.add(f); return () => subs.delete(f); },
    add: (e) => save([...cache.items, { ...e, id: uuid() }]),
    change: (id, patch) => save(cache.items.map((e) => (e.id === id ? { ...e, ...patch } : e))),
    remove: (id) => save(cache.items.filter((e) => e.id !== id)),
    /* Id mới, để không đụng mục mà tài khoản khác đã nhận từ cùng thiết bị. */
    adoptGuest: () => { if (!uid) return false; const ok = save([...cache.items, ...load(GUEST).items.map((e) => ({ ...e, id: uuid() }))]); if (ok) { localStorage.removeItem(GUEST); emit(); } return ok; },
    signIn: (email) => goi(() => db.auth.signInWithOtp({ email, options: { emailRedirectTo: home(), shouldCreateUser: false } }), 'Nếu email này đã có tài khoản, thư đăng nhập sẽ tới trong vài phút. Mở liên kết trong thư bằng đúng trình duyệt này.', ['otp_disabled', 'user_not_found']),
    signInPassword: (email, password) => goi(() => db.auth.signInWithPassword({ email, password }), ''),
    /* Máy chủ không cho biết email đã có tài khoản hay chưa, nên lời nhắn cũng không nói chắc. */
    signUp: (email, password, ten) => goi(() => db.auth.signUp({ email, password, options: { emailRedirectTo: home(), data: { display_name: ten } } }), 'Nếu email này chưa có tài khoản, thư xác nhận sẽ tới trong vài phút. Mở liên kết trong thư để hoàn tất.', ['user_already_exists']),
    forgot: (email) => goi(() => db.auth.resetPasswordForEmail(email, { redirectTo: home() }), 'Nếu email này đã có tài khoản, thư đặt lại mật khẩu sẽ tới trong vài phút. Mở liên kết trong thư bằng đúng trình duyệt này.'),
    async setPassword(password) { const k = await goi(() => db.auth.updateUser({ password }), 'Đã lưu mật khẩu mới.'); if (k.ok) { state.recovery = false; emit(); } return k; },
    skipRecovery() { state.recovery = false; emit(); },
    reloadProfile: async () => { const { data } = await db.auth.getSession(); if (data.session) await loadProfile(data.session.user); },
    async saveProfile(p) {
      const id = uid;
      if (!id) {
        const q = { ...p, ten: p.ten.trim(), noi: p.noi.trim() };
        try { if (hasAny(q)) localStorage.setItem(HO_SO, JSON.stringify(q)); else localStorage.removeItem(HO_SO); } catch { return { ok: false, msg: 'Không lưu được: bộ nhớ trình duyệt bị chặn hoặc đã đầy.' }; }
        state.profile = guestProfile(); emit(); return { ok: true, msg: 'Đã lưu hồ sơ trên thiết bị này.' };
      }
      const row = { display_name: p.ten.trim() || null, birth_date: p.ngay || null, birth_time: p.gio || null, gender: p.gioi || null, address: p.noi.trim() || null };
      /* Không dùng upsert, cùng lý do như sổ gia đình. */
      const k = await goi(async () => { const u = await db.from('profiles').update(row).eq('id', id).select('id'); return u.error || u.data.length ? u : db.from('profiles').insert({ id, ...row }); }, 'Đã lưu hồ sơ.');
      if (k.ok && uid === id) { state.profile = toProfile(row); state.profileStatus = 'ready'; emit(); }
      return k;
    },
    /* Chép hồ sơ của thiết bị vào tài khoản, chỉ điền những ô tài khoản còn trống. */
    async adoptProfile() {
      const g = guestProfile(), p = state.profile; if (!uid || !p) return { ok: false, msg: 'Chưa tải được hồ sơ của tài khoản. Bạn thử lại sau.' };
      const k = await this.saveProfile(Object.fromEntries(Object.keys(p).map((x) => [x, p[x] || g[x]])));
      if (k.ok) { localStorage.removeItem(HO_SO); emit(); } return k;
    },
    signOutAll: () => goi(() => db.auth.signOut({ scope: 'global' }), 'Đã đăng xuất trên mọi thiết bị.'),
    async deleteAccount() {
      const id = uid, k = await goi(() => db.rpc('delete_my_account'), 'Đã xóa tài khoản và dữ liệu trên máy chủ.');
      if (k.ok) { cache = { items: [], pending: {} }; await db.auth.signOut({ scope: 'local' }).catch(() => {}); localStorage.removeItem(accountKey(id)); }
      return k;
    },
    /* Chỉ thoát trên thiết bị này. */
    signOut: () => goi(() => db.auth.signOut({ scope: 'local' }), 'Đã đăng xuất.'),
  };
})();
