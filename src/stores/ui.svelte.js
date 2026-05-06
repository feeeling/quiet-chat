// UI 状态 - Svelte 5 runes (closure pattern)

function createUiStore() {
  const saved = JSON.parse(localStorage.getItem('qc_preferences') || '{}');

  let _theme = $state(saved.theme || 'light');
  let _showBranchMap = $state(false);
  let _showSetupModal = $state(false);
  let _showPasswordModal = $state(false);
  let _showSettingsModal = $state(false);
  let _showSecurityWarning = $state(false);
  let _toasts = $state([]);
  let _balance = $state(null);
  let _balanceLoading = $state(false);

  function setBalance(v) { _balance = v; }
  function setBalanceLoading(v) { _balanceLoading = v; }

  function toggleTheme() {
    _theme = _theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('qc_preferences', JSON.stringify({ theme: _theme }));
  }

  function addToast(message, type = 'info') {
    const id = Date.now();
    _toasts = [..._toasts, { id, message, type }];
    setTimeout(() => { _toasts = _toasts.filter(t => t.id !== id); }, 3000);
  }

  function removeToast(id) { _toasts = _toasts.filter(t => t.id !== id); }

  return {
    get theme() { return _theme; },
    get showBranchMap() { return _showBranchMap; },
    set showBranchMap(v) { _showBranchMap = v; },
    get showSetupModal() { return _showSetupModal; },
    set showSetupModal(v) { _showSetupModal = v; },
    get showPasswordModal() { return _showPasswordModal; },
    set showPasswordModal(v) { _showPasswordModal = v; },
    get showSettingsModal() { return _showSettingsModal; },
    set showSettingsModal(v) { _showSettingsModal = v; },
    get showSecurityWarning() { return _showSecurityWarning; },
    set showSecurityWarning(v) { _showSecurityWarning = v; },
    get toasts() { return _toasts; },
    get balance() { return _balance; },
    get balanceLoading() { return _balanceLoading; },
    setBalance,
    setBalanceLoading,
    toggleTheme,
    addToast,
    removeToast,
  };
}

export const ui = createUiStore();
