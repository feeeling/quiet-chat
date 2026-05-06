<script>
  import { chat } from '../stores/chat.svelte.js';

  let { message } = $props();
  let editing = $state(false);
  let editText = $state('');

  function startEdit() { editText = message.content; editing = true; }
  function submitEdit() { chat.editMessage(message.id, editText); editing = false; }
</script>

<div class="bubble {message.type}">
  {#if editing}
    <textarea bind:value={editText} rows="3" class="edit-input"></textarea>
    <div class="edit-actions">
      <button class="act-btn" onclick={submitEdit}>确认修改</button>
      <button class="act-btn" onclick={() => editing = false}>取消</button>
    </div>
  {:else}
    <div class="content">{message.content}</div>
  {/if}
  <div class="meta">
    <span class="temp">🌡️ {message.temperature?.toFixed(1) || '0.7'}</span>
    <span class="time">{new Date(message.timestamp).toLocaleTimeString()}</span>
  </div>
  <div class="actions">
    {#if message.type === 'user'}
      <button class="act-btn" onclick={startEdit}>✏️ 修改</button>
    {:else}
      <button class="act-btn" onclick={() => chat.regenerate(message.id)}>🔄 重新生成</button>
    {/if}
  </div>
</div>

<style>
  .bubble { margin-bottom: 20px; max-width: 80%; }
  .bubble.user { margin-left: auto; }
  .bubble.assistant { margin-right: auto; }
  .content {
    padding: 12px 16px; border-radius: 12px; line-height: 1.6; word-wrap: break-word; white-space: pre-wrap;
  }
  .user .content { background: #1890FF; color: white; border-bottom-right-radius: 4px; }
  .assistant .content { background: var(--bg-secondary); color: var(--text); border-bottom-left-radius: 4px; border: 1px solid var(--border); }
  .meta { display: flex; align-items: center; gap: 10px; margin-top: 6px; font-size: 12px; color: var(--text-secondary); }
  .user .meta { justify-content: flex-end; }
  .actions { display: flex; gap: 8px; margin-top: 6px; }
  .user .actions { justify-content: flex-end; }
  .act-btn { padding: 2px 8px; background: none; border: 1px solid var(--border); border-radius: 4px; font-size: 12px; cursor: pointer; color: var(--text-secondary); }
  .act-btn:hover { background: var(--bg-secondary); border-color: #1890FF; color: #1890FF; }
  .edit-input { width: 100%; padding: 8px 12px; border: 1px solid #1890FF; border-radius: 8px; font-size: 14px; line-height: 1.5; resize: vertical; background: var(--bg); color: var(--text); font-family: inherit; }
  .edit-actions { display: flex; gap: 8px; margin-top: 6px; }
</style>
