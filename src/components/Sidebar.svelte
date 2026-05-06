<script>
  import SessionList from './SessionList.svelte';
</script>

<aside class="sidebar">
  <SessionList />
</aside>

<style>
  .sidebar {
    width: 240px;
    background: var(--bg-secondary);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
  }
</style>
