<script>
  import { verifyPassword, getApiKey, setPassword as setSessionPwd } from '../lib/session.js';
  import { ApiClient } from '../lib/api.js';
  import { chat } from '../stores/chat.svelte.js';
  import { ui } from '../stores/ui.svelte.js';

  let pwd = $state('');

  async function handleUnlock() {
    if (!pwd) return ui.addToast('请输入密码', 'error');
    const valid = await verifyPassword(pwd);
    if (!valid) return ui.addToast('密码错误', 'error');
    setSessionPwd(pwd, 60);
    const apiKey = await getApiKey(pwd);
    chat.setApiClient(new ApiClient(apiKey));
    ui.showPasswordModal = false;
    const sessions = JSON.parse(localStorage.getItem('qc_sessions') || '[]');
    if (sessions.length > 0) chat.loadSessionById(sessions[0].id);
    else chat.newSession();
    ui.addToast('解锁成功', 'success');
    ui.setBalanceLoading(true);
    try { const b = await new ApiClient(apiKey).getBalance(); ui.setBalance(b.balance); } catch {}
    ui.setBalanceLoading(false);
  }
</script>

{#if ui.showPasswordModal}
  <div class="modal-overlay" onclick={() => ui.showPasswordModal = false} onkeydown={(e) => e.key === 'Escape' && (ui.showPasswordModal = false)} role="dialog" tabindex="-1"></div>
  <div class="modal">
    <div class="modal-inner">
      <h2>🔐 输入密码</h2>
      <div class="form">
        <input type="password" class="field" bind:value={pwd} placeholder="输入密码以解锁"
          onkeydown={(e) => { if (e.key === 'Enter') handleUnlock(); }} />
      </div>
      <div class="modal-actions">
        <button class="btn btn-primary" onclick={handleUnlock}>解锁</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 1000; }
  .modal { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 1001; width: 90%; max-width: 400px; }
  .modal-inner { background: var(--bg); border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,.2); padding: 24px; }
  h2 { font-size: 18px; margin: 0 0 16px; color: var(--text); }
  .form { display: flex; flex-direction: column; gap: 10px; }
  .field { padding: 10px 14px; border: 1px solid var(--border); border-radius: 6px; font-size: 14px; background: var(--bg); color: var(--text); }
  .field:focus { outline: none; border-color: #1890FF; }
  .modal-actions { display: flex; justify-content: flex-end; margin-top: 20px; }
  .btn { padding: 8px 20px; border: none; border-radius: 6px; font-size: 14px; cursor: pointer; }
  .btn-primary { background: #1890FF; color: white; }
  .btn-primary:hover { background: #40A9FF; }
</style>
