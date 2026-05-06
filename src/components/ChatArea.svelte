<script>
  import MessageBubble from './MessageBubble.svelte';
  import { chat } from '../stores/chat.svelte.js';

  let scrollEl;
  $effect(() => {
    void chat.messages;
    void chat.streamContent;
    requestAnimationFrame(() => { if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight; });
  });
</script>

<div class="chat-area" bind:this={scrollEl}>
  <div class="msg-list">
    {#each chat.messages as msg (msg.id)}
      <MessageBubble message={msg} />
    {/each}

    {#if chat.isGenerating}
      {#if chat.reasoningContent}
        <div class="reasoning-box">
          <div class="reasoning-header">💭 思考过程</div>
          <div class="reasoning-body">{chat.reasoningContent}</div>
        </div>
      {/if}
      {#if chat.streamContent}
        <div class="stream-box">
          <div class="assistant"><div class="content">{chat.streamContent}</div></div>
        </div>
      {/if}
    {/if}
  </div>
</div>

<style>
  .chat-area { flex: 1; overflow-y: auto; padding: 20px; background: var(--bg); }
  .msg-list { max-width: 900px; margin: 0 auto; }
  .reasoning-box { margin-bottom: 15px; padding: 10px; background: rgba(24,144,255,.05); border-radius: 6px; border-left: 3px solid #1890FF; }
  .reasoning-header { font-weight: bold; margin-bottom: 8px; color: #1890FF; }
  .reasoning-body { font-size: 13px; color: var(--text-secondary); white-space: pre-wrap; }
  .stream-box { margin-bottom: 20px; }
  .assistant .content {
    padding: 12px 16px; border-radius: 12px; border-bottom-left-radius: 4px; max-width: 80%;
    line-height: 1.6; white-space: pre-wrap; background: var(--bg-secondary); color: var(--text); border: 1px solid var(--border);
  }
</style>
