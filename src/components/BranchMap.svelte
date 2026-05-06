<script>
  import { chat } from '../stores/chat.svelte.js';
  import { ui } from '../stores/ui.svelte.js';

  function renderNode(node, depth = 0) {
    if (!node) return [];
    const isCurrent = chat.currentSession?.branchPath?.includes(node.id);
    const nodes = [{ ...node, depth, isCurrent, isBranch: node.children?.length > 1, branchCount: node.children?.length || 0 }];
    if (node.children) for (const child of node.children) nodes.push(...renderNode(child, depth + 1));
    return nodes;
  }

  let nodes = $derived(chat.currentSession?.tree ? renderNode(chat.currentSession.tree) : []);
</script>

{#if ui.showBranchMap}
  <div class="bm-overlay" onclick={() => ui.showBranchMap = false} onkeydown={(e) => e.key === 'Escape' && (ui.showBranchMap = false)} role="button" tabindex="0"></div>
  <div class="bm-panel">
    <div class="bm-header">
      <span>🗺️ 分支地图</span>
      <button class="bm-close" onclick={() => ui.showBranchMap = false}>×</button>
    </div>
    <div class="bm-body">
      {#each nodes as node}
        <div class="tree-node {node.type}" class:current={node.isCurrent} style="padding-left: {8 + node.depth * 20}px">
          <span class="node-icon">{node.type === 'user' ? '👤' : '🤖'}</span>
          <span class="node-text">{node.summary}</span>
          {#if node.isBranch}
            <span class="node-branch">分支 {node.branchCount}</span>
          {/if}
        </div>
      {/each}
      {#if nodes.length === 0}
        <div class="empty">暂无对话</div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .bm-overlay { position: fixed; inset: 0; background: rgba(0,0,0,.3); z-index: 998; }
  .bm-panel { position: fixed; top: 0; right: 0; width: 380px; height: 100vh; background: var(--bg); border-left: 1px solid var(--border); box-shadow: -2px 0 8px rgba(0,0,0,.1); z-index: 999; display: flex; flex-direction: column; }
  .bm-header { display: flex; align-items: center; justify-content: space-between; padding: 15px; border-bottom: 1px solid var(--border); background: var(--bg-secondary); font-weight: bold; color: var(--text); }
  .bm-close { background: none; border: none; font-size: 20px; cursor: pointer; color: var(--text-secondary); }
  .bm-body { flex: 1; overflow-y: auto; padding: 10px; }
  .tree-node { display: flex; align-items: center; gap: 8px; padding: 8px 12px; margin-bottom: 3px; border-radius: 6px; cursor: pointer; border: 1px solid transparent; border-left-width: 3px; }
  .tree-node:hover { background: var(--bg-secondary); }
  .tree-node.current { background: rgba(24,144,255,.08); border-color: #1890FF; }
  .tree-node.user { border-left-color: #1890FF; }
  .tree-node.assistant { border-left-color: #722ED1; }
  .node-icon { font-size: 14px; }
  .node-text { flex: 1; font-size: 13px; color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .node-branch { font-size: 11px; color: #FA8C16; background: rgba(250,140,22,.1); padding: 2px 6px; border-radius: 4px; }
  .empty { text-align: center; color: var(--text-secondary); padding: 40px; }
</style>
