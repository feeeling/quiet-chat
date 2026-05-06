<script>
  import TemperatureControl from './TemperatureControl.svelte';
  import { chat } from '../stores/chat.svelte.js';

  let text = $state('');

  function handleSend() {
    if (!text.trim() || chat.isGenerating) return;
    chat.sendMessage(text);
    text = '';
  }

  function handleKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }
</script>

<div class="input-area">
  <TemperatureControl />
  <div class="input-row">
    <textarea
      placeholder="输入消息... (Shift+Enter换行)"
      onkeydown={handleKeydown}
      bind:value={text}
      rows="2"
    ></textarea>
    <button class="send-btn" onclick={handleSend} disabled={!text.trim() || chat.isGenerating}>发送</button>
  </div>
</div>

<style>
  .input-area { padding: 12px 20px; background: var(--bg-secondary); border-top: 1px solid var(--border); }
  .input-row { display: flex; gap: 10px; margin-top: 10px; }
  textarea {
    flex: 1; padding: 10px 14px; border: 1px solid var(--border); border-radius: 8px;
    font-size: 14px; line-height: 1.5; resize: none; background: var(--bg); color: var(--text);
    min-height: 50px; max-height: 150px; font-family: inherit;
  }
  textarea:focus { outline: none; border-color: #1890FF; box-shadow: 0 0 0 2px rgba(24,144,255,.2); }
  textarea::placeholder { color: var(--text-secondary); }
  .send-btn {
    padding: 12px 24px; background: #1890FF; color: white; border: none; border-radius: 8px;
    font-size: 14px; cursor: pointer; align-self: flex-end;
  }
  .send-btn:hover { background: #40A9FF; }
  .send-btn:disabled { background: var(--border); cursor: not-allowed; }
</style>
