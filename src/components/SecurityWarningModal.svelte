<script>
  import { ui } from '../stores/ui.svelte.js';
</script>

{#if ui.showSecurityWarning}
  <div class="modal-overlay" onclick={() => ui.showSecurityWarning = false} onkeydown={(e) => e.key === 'Escape' && (ui.showSecurityWarning = false)} role="dialog" tabindex="-1"></div>
  <div class="modal">
    <div class="modal-inner">
      <h2>⚠️ 安全提示</h2>
      <p class="intro">您的 API Key 已加密存储在浏览器本地存储中</p>
      <div class="section"><h3>风险说明</h3><ul><li>本地存储的API Key可能被恶意脚本窃取</li><li>如果他人能访问您的电脑，可能查看</li><li>建议定期更换API Key</li><li>不要将配置了API KEY的本程序发送给他人</li></ul></div>
      <div class="section"><h3>安全建议</h3><ul><li>设置强密码（至少8位）</li><li>不要在公共电脑上使用</li><li>定期检查API使用情况</li></ul></div>
      <div class="modal-actions"><button class="btn btn-primary" onclick={() => ui.showSecurityWarning = false}>确定</button></div>
    </div>
  </div>
{/if}

<style>
  .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.5); z-index: 1000; }
  .modal { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); z-index: 1001; width: 90%; max-width: 480px; }
  .modal-inner { background: var(--bg); border-radius: 12px; box-shadow: 0 8px 32px rgba(0,0,0,.2); padding: 24px; }
  h2 { font-size: 18px; margin: 0 0 12px; color: var(--text); }
  .intro { color: var(--text-secondary); font-size: 14px; margin-bottom: 16px; }
  .section { margin-bottom: 16px; }
  .section h3 { font-size: 14px; color: var(--text); margin: 0 0 8px; }
  ul { margin: 0; padding-left: 20px; font-size: 13px; color: var(--text); }
  li { margin-bottom: 4px; }
  .modal-actions { display: flex; justify-content: flex-end; margin-top: 20px; }
  .btn { padding: 8px 20px; border: none; border-radius: 6px; font-size: 14px; cursor: pointer; }
  .btn-primary { background: #1890FF; color: white; }
  .btn-primary:hover { background: #40A9FF; }
</style>
