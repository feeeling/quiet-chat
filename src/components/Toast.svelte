<script>
  import { ui } from '../stores/ui.svelte.js';
</script>

{#each ui.toasts as t (t.id)}
  <div class="toast toast-{t.type}" role="alert">
    {t.message}
    <button class="toast-close" onclick={() => ui.removeToast(t.id)}>×</button>
  </div>
{/each}

<style>
  .toast {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 20px;
    border-radius: 8px;
    color: white;
    font-size: 14px;
    z-index: 9999;
    animation: slideIn 0.3s ease;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .toast-info { background: #1890FF; }
  .toast-success { background: #52C41A; }
  .toast-error { background: #FF4D4F; }
  .toast-warning { background: #FA8C16; }
  .toast-close {
    background: none;
    border: none;
    color: white;
    font-size: 18px;
    cursor: pointer;
    padding: 0;
    line-height: 1;
    opacity: 0.8;
  }
  .toast-close:hover { opacity: 1; }
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
</style>
