<script>
  import { hasApiKey, saveApiKey, setPassword as setSessionPwd } from '../lib/session.js';
  import { ApiClient } from '../lib/api.js';
  import { chat } from '../stores/chat.svelte.js';
  import { ui } from '../stores/ui.svelte.js';
  import { validatePassword } from '../lib/crypto.js';

  let apiKey = $state('');
  let password = $state('');
  let confirmPw = $state('');

  async function handleSetup() {
    if (!apiKey.trim()) return ui.addToast('请输入 API Key', 'error');
    const v = validatePassword(password);
    if (!v.valid) return ui.addToast(v.message, 'error');
    if (password !== confirmPw) return ui.addToast('两次密码不一致', 'error');
    try {
      await saveApiKey(apiKey, password);
      setSessionPwd(password, 60);
      chat.setApiClient(new ApiClient(apiKey));
      ui.showSetupModal = false;
      chat.newSession();
      ui.addToast('设置成功', 'success');
      ui.setBalanceLoading(true);
      try { const b = await new ApiClient(apiKey).getBalance(); ui.setBalance(b.balance); } catch {}
      ui.setBalanceLoading(false);
      if (!localStorage.getItem('qc_security_shown')) {
        ui.showSecurityWarning = true;
        localStorage.setItem('qc_security_shown', '1');
      }
    } catch (e) { ui.addToast('设置失败: ' + e.message, 'error'); }
  }
</script>

{#if ui.showSetupModal}
  <div class="modal-overlay" onclick={() => ui.showSetupModal = false} onkeydown={(e) => e.key === 'Escape' && (ui.showSetupModal = false)} role="dialog" tabindex="-1"></div>
  <div class="modal">
    <div class="modal-inner">
      <h2>🔐 初始设置</h2>
      <div class="form">
        <label for="apikey">DeepSeek API Key</label>
        <input id="apikey" type="password" bind:value={apiKey} class="field" placeholder="sk-..." />
        <label for="pwd">设置主密码</label>
        <input id="pwd" type="password" bind:value={password} class="field" placeholder="至少8位" />
        <label for="confirm">确认密码</label>
        <input id="confirm" type="password" bind:value={confirmPw} class="field" placeholder="再次输入密码" />
        <div class="warn">
          <strong>⚠️ 安全警告</strong>
          <ul>
            <li>主密码用于加密您的API Key</li>
            <li>忘记后需要配置新的API KEY</li>
            <li>请勿将本程序发送给他人</li>
          </ul>
        </div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-primary" onclick={handleSetup}>完成设置</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 1000; }
  .modal { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 1001; width: 90%; max-width: 500px; }
  .modal-inner { background: var(--bg); border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,.2); padding: 24px; }
  h2 { font-size: 18px; margin: 0 0 16px; color: var(--text); }
  .form { display: flex; flex-direction: column; gap: 10px; }
  .form label { font-size: 13px; font-weight: 500; color: var(--text); }
  .field { padding: 10px 14px; border: 1px solid var(--border); border-radius: 6px; font-size: 14px; background: var(--bg); color: var(--text); }
  .field:focus { outline: none; border-color: #1890FF; }
  .warn { padding: 12px; background: rgba(250,140,22,.1); border-radius: 8px; border-left: 4px solid #FA8C16; }
  .warn strong { color: #FA8C16; }
  .warn ul { margin: 8px 0 0 20px; font-size: 13px; color: var(--text); }
  .warn li { margin-bottom: 4px; }
  .modal-actions { display: flex; justify-content: flex-end; margin-top: 20px; }
  .btn { padding: 8px 20px; border: none; border-radius: 6px; font-size: 14px; cursor: pointer; }
  .btn-primary { background: #1890FF; color: white; }
  .btn-primary:hover { background: #40A9FF; }
</style>
