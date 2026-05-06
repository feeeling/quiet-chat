<script>
  import { ui } from '../stores/ui.svelte.js';
  import { chat } from '../stores/chat.svelte.js';
  import { CHAT_CONFIG } from '../lib/config.js';
</script>

<header class="header">
  <div class="left">
    <span class="logo">🤖 Quiet Chat</span>
    <select class="model-select" value={chat.currentModel} onchange={(e) => chat.setModel(e.target.value)}>
      {#each CHAT_CONFIG.models as m}
        <option value={m.id}>{m.name}</option>
      {/each}
    </select>
  </div>
  <div class="right">
    {#if ui.balance !== null}
      <span class="balance">余额: ¥{ui.balance.toFixed(2)}</span>
    {/if}
    <button class="icon-btn" onclick={() => ui.showSettingsModal = true} title="设置">⚙️</button>
    <button class="icon-btn" onclick={ui.toggleTheme} title="切换主题">{ui.theme === 'light' ? '🌙' : '☀️'}</button>
    <button class="icon-btn" onclick={() => ui.showBranchMap = !ui.showBranchMap} title="分支地图">🗺️</button>
  </div>
</header>

<style>
  .header { display: flex; align-items: center; justify-content: space-between; padding: 10px 20px; background: var(--bg-secondary); border-bottom: 1px solid var(--border); }
  .left, .right { display: flex; align-items: center; gap: 12px; }
  .logo { font-size: 18px; font-weight: bold; color: #1890FF; }
  .model-select { padding: 6px 10px; border: 1px solid var(--border); border-radius: 6px; background: var(--bg); color: var(--text); font-size: 13px; cursor: pointer; }
  .icon-btn { padding: 6px 8px; background: none; border: none; cursor: pointer; font-size: 18px; border-radius: 6px; }
  .icon-btn:hover { background: var(--border); }
  .balance { padding: 6px 10px; background: var(--bg); border-radius: 6px; font-size: 12px; color: var(--text-secondary); }
</style>
