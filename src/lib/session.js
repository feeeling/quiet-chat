// 会话管理 - 密码缓存与超时
import { STORAGE_KEYS } from './config.js';
import { hashPassword, decrypt, encrypt } from './crypto.js';

let _password = null;
let _lastActivity = Date.now();
let _timeout = 60 * 60 * 1000;
let _timer = null;

export function initSession() {
  const saved = sessionStorage.getItem(STORAGE_KEYS.session);
  if (saved) {
    const s = JSON.parse(saved);
    _password = s.password;
    _lastActivity = s.lastActivity || Date.now();
    _timeout = s.timeout || _timeout;
    if (isExpired()) _password = null;
  }
  _lastActivity = Date.now();
  document.addEventListener('click', () => { _lastActivity = Date.now(); flushSession(); }, true);
  document.addEventListener('keydown', () => { _lastActivity = Date.now(); flushSession(); }, true);
  startTimer();
}

function flushSession() {
  if (_password) sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify({ password: _password, lastActivity: _lastActivity, timeout: _timeout }));
}

function startTimer() {
  if (_timer) clearInterval(_timer);
  _timer = setInterval(() => {
    if (_password && Date.now() - _lastActivity > _timeout) {
      _password = null;
      sessionStorage.removeItem(STORAGE_KEYS.session);
    }
  }, 60000);
}

export function isExpired() { return Date.now() - _lastActivity > _timeout; }

export function getPassword() {
  _lastActivity = Date.now();
  flushSession();
  return _password;
}

export function setPassword(pwd, timeout) {
  _password = pwd;
  _lastActivity = Date.now();
  if (timeout) _timeout = timeout;
  flushSession();
}

export function clearPassword() {
  _password = null;
  sessionStorage.removeItem(STORAGE_KEYS.session);
}

export function hasPassword() { return _password !== null; }
export function getTimeout() { return Math.round(_timeout / 60000); }
export function setTimeoutMinutes(m) { _timeout = m * 60000; flushSession(); }

// 加密存储 API Key
export async function saveApiKey(apiKey, password) {
  const encrypted = await encrypt(apiKey, password);
  const hash = await hashPassword(password);
  const cfg = JSON.parse(localStorage.getItem(STORAGE_KEYS.config) || '{}');
  cfg.encryptedApiKey = encrypted;
  cfg.passwordHash = hash;
  cfg.timeout = _timeout;
  localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(cfg));
}

export async function getApiKey(password) {
  const cfg = JSON.parse(localStorage.getItem(STORAGE_KEYS.config) || '{}');
  if (!cfg.encryptedApiKey) throw new Error('未设置API Key');
  const h = await hashPassword(password);
  if (h !== cfg.passwordHash) throw new Error('密码错误');
  return decrypt(cfg.encryptedApiKey, password);
}

export async function verifyPassword(password) {
  const cfg = JSON.parse(localStorage.getItem(STORAGE_KEYS.config) || '{}');
  if (!cfg.passwordHash) return false;
  return await hashPassword(password) === cfg.passwordHash;
}

export function hasApiKey() {
  const cfg = JSON.parse(localStorage.getItem(STORAGE_KEYS.config) || '{}');
  return !!cfg.encryptedApiKey;
}

export function removeApiKey() {
  const cfg = JSON.parse(localStorage.getItem(STORAGE_KEYS.config) || '{}');
  delete cfg.encryptedApiKey;
  delete cfg.passwordHash;
  localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(cfg));
}
