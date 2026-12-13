/* =====================================================================
 * DỊCH LÝ & KHÍ TRƯỜNG — QUẢN LÝ ỨNG DỤNG, TÀI KHOẢN, MẬT KHẨU & FACE ID
 * - PBKDF2-SHA256 (120,000 vòng) cho mật khẩu
 * - WebAuthn Platform Authenticator (Face ID / Touch ID / Windows Hello)
 * - Cấp tài khoản, phân quyền Admin/Thành viên, khóa tự động & Nhật ký truy cập
 * ===================================================================== */
(function () {
  'use strict';
  const AUTH_KEY = 'dlkt.auth.v2';
  const SESSION_KEY = 'dlkt.session.v2';

  const DEFAULT_AUTH = {
    v: 2,
    initialized: false,
    requireLock: false,
    autoLockMin: 15,
    privacyMode: false,
    users: [], // { username, displayName, role: 'admin'|'member', salt, hash, active, faceIdCredId, createdAt, lastLogin }
    logs: []   // { ts, user, action, method, ok }
  };

  /* ---------------- Tiện ích mã hóa ---------------- */
  const b64e = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64d = str => {
    const s = str.replace(/-/g, '+').replace(/_/g, '/');
    const pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
    const bin = atob(s + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  };
  const randBytes = n => { const b = new Uint8Array(n); crypto.getRandomValues(b); return b; };

  async function hashPassword(password, saltB64) {
    const salt = saltB64 ? b64d(saltB64) : randBytes(16);
    const enc = new TextEncoder().encode(String(password));
    if (window.crypto && crypto.subtle) {
      const key = await crypto.subtle.importKey('raw', enc, { name: 'PBKDF2' }, false, ['deriveBits']);
      const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' }, key, 256);
      return { salt: b64e(salt), hash: b64e(bits), algo: 'PBKDF2-SHA256' };
    }
    // Fallback an toàn cơ bản khi chạy file:// không có crypto.subtle
    let h = 2166136261;
    const mixed = b64e(salt) + ':' + password;
    for (let i = 0; i < mixed.length; i++) { h ^= mixed.charCodeAt(i); h = Math.imul(h, 16777619); }
    return { salt: b64e(salt), hash: 'fb_' + (h >>> 0).toString(36), algo: 'FALLBACK' };
  }

  /* ---------------- Lưu trữ trạng thái Auth ---------------- */
  function loadAuth() {
    try {
      const raw = JSON.parse(localStorage.getItem(AUTH_KEY));
      if (raw && raw.v === 2) return Object.assign(structuredClone(DEFAULT_AUTH), raw);
    } catch (e) { /* bỏ qua */ }
    return structuredClone(DEFAULT_AUTH);
  }
  let A = loadAuth();
  const saveAuth = () => localStorage.setItem(AUTH_KEY, JSON.stringify(A));

  function addLog(user, action, method, ok = true) {
    A.logs.unshift({ ts: Date.now(), user: user || 'system', action, method: method || 'system', ok });
    if (A.logs.length > 60) A.logs.length = 60;
    saveAuth();
  }

  /* ---------------- Phiên đăng nhập ---------------- */
  let session = null;
  try { session = JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch (e) { session = null; }
  function setSession(userObj) {
    session = userObj ? { username: userObj.username, role: userObj.role, displayName: userObj.displayName, unlockedAt: Date.now() } : null;
    if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else sessionStorage.removeItem(SESSION_KEY);
  }

  function currentUser() {
    if (!A.initialized || !A.users.length) return { username: 'admin', displayName: 'Quản trị viên', role: 'admin', guest: true };
    if (session) {
      const u = A.users.find(x => x.username === session.username && x.active);
      if (u) return u;
    }
    if (!A.requireLock) {
      const first = A.users.find(x => x.active) || A.users[0];
      if (first) return first;
    }
    return null;
  }

  function isLocked() {
    if (!A.initialized || !A.requireLock || !A.users.length) return false;
    return !currentUser();
  }

  function lockNow(reason = 'Khóa thủ công') {
    const u = currentUser();
    setSession(null);
    if (A.requireLock) addLog(u ? u.username : 'system', reason, 'lock', true);
  }

  function getUserStoreKey() {
    const u = currentUser();
    if (!u || u.guest || u.role === 'admin' && A.users[0] && u.username === A.users[0].username) return 'dlkt.v1';
    return 'dlkt.v2.u.' + u.username;
  }

  /* ---------------- Quản lý tài khoản ---------------- */
  async function setupAdmin(username, displayName, password, enableLock = true) {
    const uname = String(username || 'admin').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (!uname) throw new Error('Tên đăng nhập không hợp lệ (chỉ gồm chữ, số, ., _, -).');
    if (!password || password.length < 4) throw new Error('Mật khẩu cần tối thiểu 4 ký tự.');
    const { salt, hash } = await hashPassword(password);
    const admin = {
      username: uname,
      displayName: (displayName || 'Quản trị viên').trim(),
      role: 'admin',
      salt, hash,
      active: true,
      faceIdCredId: null,
      createdAt: Date.now(),
      lastLogin: Date.now()
    };
    A.initialized = true;
    A.requireLock = !!enableLock;
    A.users = [admin];
    addLog(uname, 'Khởi tạo tài khoản Quản trị viên', 'password', true);
    setSession(admin);
    saveAuth();
    return admin;
  }

  async function loginPassword(username, password) {
    const uname = String(username || '').trim().toLowerCase();
    const u = A.users.find(x => x.username === uname);
    if (!u) { addLog(uname || 'unknown', 'Đăng nhập thất bại (không tìm thấy tài khoản)', 'password', false); throw new Error('Tài khoản không tồn tại.'); }
    if (!u.active) { addLog(uname, 'Đăng nhập bị từ chối (tài khoản đang bị khóa)', 'password', false); throw new Error('Tài khoản này đang bị khóa bởi Quản trị viên.'); }
    const check = await hashPassword(password, u.salt);
    if (check.hash !== u.hash) { addLog(uname, 'Sai mật khẩu', 'password', false); throw new Error('Mật khẩu không chính xác.'); }
    u.lastLogin = Date.now();
    setSession(u);
    addLog(uname, 'Đăng nhập thành công', 'password', true);
    saveAuth();
    return u;
  }

  async function createAccount({ username, displayName, password, role = 'member' }) {
    const cur = currentUser();
    if (!cur || cur.role !== 'admin') throw new Error('Chỉ Quản trị viên mới có quyền cấp tài khoản.');
    const uname = String(username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (!uname || uname.length < 3) throw new Error('Tên đăng nhập tối thiểu 3 ký tự (chữ thường, số, ., _, -).');
    if (A.users.some(x => x.username === uname)) throw new Error('Tên đăng nhập đã tồn tại.');
    if (!password || password.length < 4) throw new Error('Mật khẩu tạm cần tối thiểu 4 ký tự.');
    const { salt, hash } = await hashPassword(password);
    const acc = {
      username: uname,
      displayName: (displayName || uname).trim(),
      role: role === 'admin' ? 'admin' : 'member',
      salt, hash,
      active: true,
      faceIdCredId: null,
      createdAt: Date.now(),
      lastLogin: null
    };
    A.users.push(acc);
    addLog(cur.username, `Cấp tài khoản mới: ${uname} (${acc.role})`, 'admin', true);
    saveAuth();
    return acc;
  }

  async function changePassword(targetUsername, newPassword, oldPassword = null) {
    const cur = currentUser();
    if (!cur) throw new Error('Vui lòng đăng nhập lại.');
    const u = A.users.find(x => x.username === targetUsername);
    if (!u) throw new Error('Không tìm thấy tài khoản.');
    const isAdminReset = cur.role === 'admin' && cur.username !== targetUsername;
    if (!isAdminReset) {
      if (oldPassword !== null) {
        const verify = await hashPassword(oldPassword, u.salt);
        if (verify.hash !== u.hash) throw new Error('Mật khẩu hiện tại không đúng.');
      }
    }
    if (!newPassword || newPassword.length < 4) throw new Error('Mật khẩu mới tối thiểu 4 ký tự.');
    const { salt, hash } = await hashPassword(newPassword);
    u.salt = salt; u.hash = hash;
    addLog(cur.username, isAdminReset ? `Đặt lại mật khẩu cho ${u.username}` : 'Đổi mật khẩu cá nhân', 'password', true);
    saveAuth();
  }

  function toggleAccountActive(targetUsername) {
    const cur = currentUser();
    if (!cur || cur.role !== 'admin') throw new Error('Chỉ Quản trị viên mới được khóa/mở tài khoản.');
    if (cur.username === targetUsername) throw new Error('Không thể tự khóa tài khoản Quản trị viên đang đăng nhập.');
    const u = A.users.find(x => x.username === targetUsername);
    if (!u) throw new Error('Không tìm thấy tài khoản.');
    u.active = !u.active;
    addLog(cur.username, `${u.active ? 'Mở khóa' : 'Khóa'} tài khoản ${u.username}`, 'admin', true);
    saveAuth();
    return u.active;
  }

  function deleteAccount(targetUsername) {
    const cur = currentUser();
    if (!cur || cur.role !== 'admin') throw new Error('Chỉ Quản trị viên mới được xóa tài khoản.');
    if (cur.username === targetUsername) throw new Error('Không thể xóa tài khoản đang đăng nhập.');
    A.users = A.users.filter(x => x.username !== targetUsername);
    localStorage.removeItem('dlkt.v2.u.' + targetUsername);
    addLog(cur.username, `Xóa tài khoản ${targetUsername}`, 'admin', true);
    saveAuth();
  }

  function exportAccountToken(targetUsername) {
    const cur = currentUser();
    if (!cur || cur.role !== 'admin') throw new Error('Chỉ Quản trị viên mới được xuất mã cấp tài khoản.');
    const u = A.users.find(x => x.username === targetUsername);
    if (!u) throw new Error('Không tìm thấy tài khoản.');
    const payload = { v: 2, username: u.username, displayName: u.displayName, role: u.role, salt: u.salt, hash: u.hash, active: u.active };
    return 'DLKT-ACC:' + btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  }

  function importAccountToken(token) {
    if (!token || !token.trim().startsWith('DLKT-ACC:')) throw new Error('Mã cấp tài khoản không hợp lệ.');
    const raw = token.trim().slice('DLKT-ACC:'.length);
    const p = JSON.parse(decodeURIComponent(escape(atob(raw))));
    if (!p || !p.username || !p.salt || !p.hash) throw new Error('Dữ liệu mã tài khoản bị lỗi.');
    A.initialized = true;
    const idx = A.users.findIndex(x => x.username === p.username);
    const rec = {
      username: p.username, displayName: p.displayName || p.username, role: p.role || 'member',
      salt: p.salt, hash: p.hash, active: p.active !== false, faceIdCredId: null, createdAt: Date.now(), lastLogin: null
    };
    if (idx >= 0) A.users[idx] = Object.assign(A.users[idx], rec);
    else A.users.push(rec);
    A.requireLock = true;
    addLog(p.username, 'Nhập mã kích hoạt tài khoản trên thiết bị mới', 'admin', true);
    saveAuth();
    return rec;
  }

  /* ---------------- Face ID / Touch ID (WebAuthn Passkey) ---------------- */
  async function isBiometricAvailable() {
    try {
      if (!window.PublicKeyCredential || !navigator.credentials) return false;
      if (typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== 'function') return false;
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    } catch (e) { return false; }
  }

  function validRpId() {
    const h = location.hostname;
    if (!h || h === '127.0.0.1' || /^\d+\.\d+\.\d+\.\d+$/.test(h)) return undefined;
    return h;
  }

  async function registerFaceID(targetUsername) {
    if (!window.isSecureContext) throw new Error('Face ID (WebAuthn) yêu cầu chạy trên HTTPS (như GitHub Pages) hoặc localhost.');
    const ok = await isBiometricAvailable();
    if (!ok) throw new Error('Thiết bị hoặc trình duyệt hiện tại chưa bật sinh trắc học (Face ID / Touch ID / Windows Hello).');
    const u = A.users.find(x => x.username === targetUsername);
    if (!u) throw new Error('Cần tạo tài khoản trước khi kích hoạt Face ID.');
    const rpId = validRpId();
    const pubKey = {
      challenge: randBytes(32),
      rp: Object.assign({ name: 'Dịch Lý & Khí Trường' }, rpId ? { id: rpId } : {}),
      user: { id: new TextEncoder().encode('dlkt:' + u.username), name: u.username, displayName: u.displayName },
      pubKeyCredParams: [{ alg: -7, type: 'public-key' }, { alg: -257, type: 'public-key' }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
      timeout: 60000,
      attestation: 'none'
    };
    const cred = await navigator.credentials.create({ publicKey: pubKey });
    if (!cred || !cred.rawId) throw new Error('Không nhận được xác thực sinh trắc học.');
    u.faceIdCredId = b64e(cred.rawId);
    addLog(u.username, 'Kích hoạt đăng nhập Face ID / Touch ID', 'faceid', true);
    saveAuth();
    return true;
  }

  async function loginFaceID(preferredUsername) {
    if (!window.isSecureContext) throw new Error('Face ID yêu cầu kết nối HTTPS.');
    const candidates = preferredUsername
      ? A.users.filter(x => x.username === preferredUsername && x.active && x.faceIdCredId)
      : A.users.filter(x => x.active && x.faceIdCredId);
    if (!candidates.length) throw new Error('Chưa có tài khoản nào kích hoạt Face ID trên thiết bị này.');
    const rpId = validRpId();
    const pubKey = {
      challenge: randBytes(32),
      allowCredentials: candidates.map(u => ({ id: b64d(u.faceIdCredId), type: 'public-key' })),
      userVerification: 'required',
      timeout: 60000
    };
    if (rpId) pubKey.rpId = rpId;
    const assertion = await navigator.credentials.get({ publicKey: pubKey });
    if (!assertion || !assertion.rawId) throw new Error('Xác thực Face ID không thành công.');
    const matchedId = b64e(assertion.rawId);
    const user = candidates.find(u => u.faceIdCredId === matchedId) || candidates[0];
    user.lastLogin = Date.now();
    setSession(user);
    addLog(user.username, 'Mở khóa thành công bằng Face ID', 'faceid', true);
    saveAuth();
    return user;
  }

  function disableFaceID(targetUsername) {
    const u = A.users.find(x => x.username === targetUsername);
    if (!u) return;
    u.faceIdCredId = null;
    addLog(u.username, 'Tắt đăng nhập Face ID trên thiết bị này', 'faceid', true);
    saveAuth();
  }

  /* ---------------- Cài đặt bảo mật & Auto-lock ---------------- */
  function updateSecurity({ requireLock, autoLockMin, privacyMode }) {
    if (typeof requireLock === 'boolean') A.requireLock = requireLock;
    if (typeof autoLockMin === 'number') A.autoLockMin = Math.max(0, Math.min(120, autoLockMin));
    if (typeof privacyMode === 'boolean') A.privacyMode = privacyMode;
    saveAuth();
  }

  let lastActivity = Date.now();
  ['click', 'keydown', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { lastActivity = Date.now(); }, { passive: true }));

  function startAutoLockWatcher(onLock) {
    setInterval(() => {
      if (!A.initialized || !A.requireLock || !A.autoLockMin || isLocked()) return;
      if (Date.now() - lastActivity >= A.autoLockMin * 60 * 1000) {
        lockNow(`Tự động khóa sau ${A.autoLockMin} phút không hoạt động`);
        if (typeof onLock === 'function') onLock();
      }
    }, 15000);
  }

  window.DichAuth = {
    get state() { return A; },
    currentUser,
    isLocked,
    lockNow,
    getUserStoreKey,
    setupAdmin,
    loginPassword,
    createAccount,
    changePassword,
    toggleAccountActive,
    deleteAccount,
    exportAccountToken,
    importAccountToken,
    isBiometricAvailable,
    registerFaceID,
    loginFaceID,
    disableFaceID,
    updateSecurity,
    startAutoLockWatcher
  };
})();
