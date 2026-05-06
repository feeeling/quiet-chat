<script>
  import { ui } from '../stores/ui.svelte.js';
  import { getTimeout, setTimeoutMinutes, getPassword, getApiKey, saveApiKey, verifyPassword } from '../lib/session.js';
  import { CHAT_CONFIG } from '../lib/config.js';

  let timeoutMinutes = $state(getTimeout());

  async function save() {
    setTimeoutMinutes(timeoutMinutes);
    ui.showSettingsModal = false;
    ui.addToast('设置已保存', 'success');
  }

  async function handleChangeApiKey() {
    const key = prompt('请输入新的 API Key:');
    if (!key) return;
    const pwd = getPassword();
    if (!pwd) return ui.addToast('请先解锁', 'error');
    try {
      await saveApiKey(key, pwd);
      const { ApiClient } = await import('../lib/api.js');
      const { chat } = await import('../stores/chat.svelte.js');
      chat.setApiClient(new ApiClient(key));
      ui.addToast('API Key 已更新', 'success');
    } catch (e) { ui.addToast('更新失败: ' + e.message, 'error'); }
  }

  async function handleChangePassword() {
    const oldPwd = prompt('请输入当前密码:');
    if (!oldPwd) return;
    const valid = await verifyPassword(oldPwd);
    if (!valid) return ui.addToast('当前密码错误', 'error');
    const newPwd = prompt('请输入新密码（至少8位）:');
    if (!newPwd) return;
    try {
      const key = await getApiKey(oldPwd);
      await saveApiKey(key, newPwd);
      ui.addToast('密码已更改', 'success');
    } catch (e) { ui.addToast('更改失败: ' + e.message, 'error'); }
  }
</script>

{#if ui.showSettingsModal}
  <div class="modal-overlay" onclick={() => ui.showSettingsModal = false} onkeydown={(e) => e.key === 'Escape' && (ui.showSettingsModal = false)} role="button" tabindex="0"></div>
  <div class="modal">
    <div class="modal-inner">
      <div class="modal-header-row">
        <h2>⚙️ 设置</h2>
        <button class="close" onclick={() => ui.showSettingsModal = false}>×</button>
      </div>
      <div class="section">
        <h3>安全设置</h3>
        <div class="row">
          <span class="label">API Key:</span><span class="val">已设置</span>
          <button class="btn btn-sm btn-secondary" onclick={handleChangeApiKey}>修改</button>
        </div>
        <div class="row">
          <span class="label">密码:</span>
          <button class="btn btn-sm btn-secondary" onclick={handleChangePassword}>修改密码</button>
        </div>
        <div class="row">
          <span class="label">超时:</span>
          <select class="field" bind:value={timeoutMinutes}>
            {#each CHAT_CONFIG.timeoutOptions as opt}
              <option value={opt.value}>{opt.label}</option>
            {/each}
          </select>
        </div>
      </div>
      <div class="section">
        <h3>关于</h3>
        <p>Quiet Chat v1.0 · DeepSeek API · Svelte 5</p>
      </div>
      <div class="modal-actions">
        <button class="btn btn-primary" onclick={save}>保存设置</button>
      </div>
    </div>
  </div>
{/if}

<style>
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 1000; }
  .modal { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 1001; width: 90%; max-width: 500px; }
  .modal-inner { background: var(--bg); border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,.2); padding: 24px; max-height: 80vh; overflow-y: auto; }
  .modal-header-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
  .modal-header-row h2 { font-size: 18px; margin: 0; color: var(--text); }
  .close { background: none; border: none; font-size: 22px; cursor: pointer; color: var(--text-secondary); }
  .section { margin-bottom: 20px; }
  .section h3 { font-size: 15px; color: var(--text); margin: 0 0 12px; padding-bottom: 8px; border-bottom: 1px solid var(--border); }
  .row { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; font-size: 14px; }
  .label { min-width: 80px; font-weight: 500; color: var(--text); }
  .val { flex: 1; color: var(--text-secondary); }
  p { color: var(--text-secondary); font-size: 13px; }
  .field { padding: 6px 10px; border: 1px solid var(--border); border-radius: 6px; background: var(--bg); color: var(--text); font-size: 13px; }
  .modal-actions { display: flex; justify-content: flex-end; margin-top: 20px; }
  .btn { padding: 8px 20px; border: none; border-radius: 6px; font-size: 14px; cursor: pointer; }
  .btn-primary { background: #1890FF; color: white; }
  .btn-primary:hover { background: #40A9FF; }
  .btn-sm { padding: 4px 10px; font-size: 12px; }
  .btn-secondary { background: var(--bg-secondary); color: var(--text); border: 1px solid var(--border); }
  .btn-secondary:hover { background: var(--border); }
</style>
