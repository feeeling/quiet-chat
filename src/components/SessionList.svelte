<script>
  import { chat } from '../stores/chat.svelte.js';
</script>

<div class="sessions">
  <button class="new-btn" onclick={() => chat.newSession()}>+ 新建对话</button>
  <div class="list">
    {#each chat.sessionList as s (s.id)}
      <div class="item" class:active={chat.currentSession?.id === s.id} onclick={() => chat.loadSessionById(s.id)}>
        <span class="name">{s.name}</span>
        <button class="del" onclick={(e) => { e.stopPropagation(); chat.removeSession(s.id) }}>×</button>
      </div>
    {/each}
  </div>
</div>

<style>
  .sessions { display: flex; flex-direction: column; height: 100%; }
  .new-btn { margin: 12px; padding: 10px; background: #1890FF; color: white; border: none; border-radius: 6px; font-size: 14px; cursor: pointer; }
  .new-btn:hover { background: #40A9FF; }
  .list { flex: 1; overflow-y: auto; padding: 4px 8px; }
  .item { display: flex; align-items: center; justify-content: space-between; padding: 10px 12px; margin-bottom: 4px; border-radius: 6px; cursor: pointer; }
  .item:hover { background: var(--border); }
  .item.active { background: #1890FF; color: white; }
  .item.active .del { color: rgba(255,255,255,.7); }
  .name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; }
  .del { background: none; border: none; color: var(--text-secondary); cursor: pointer; padding: 4px 8px; border-radius: 4px; font-size: 16px; }
  .del:hover { background: rgba(255,77,79,.1); color: #FF4D4F; }
</style>
