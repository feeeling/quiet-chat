<script>
  import Header from './components/Header.svelte';
  import Sidebar from './components/Sidebar.svelte';
  import ChatArea from './components/ChatArea.svelte';
  import InputArea from './components/InputArea.svelte';
  import BranchMap from './components/BranchMap.svelte';
  import SetupModal from './components/SetupModal.svelte';
  import PasswordModal from './components/PasswordModal.svelte';
  import SettingsModal from './components/SettingsModal.svelte';
  import SecurityWarningModal from './components/SecurityWarningModal.svelte';
  import Toast from './components/Toast.svelte';
  import { ui } from './stores/ui.svelte.js';
  import { chat } from './stores/chat.svelte.js';
  import { initSession, hasApiKey } from './lib/session.js';
  import { onMount } from 'svelte';

  onMount(() => {
    initSession();
    if (!hasApiKey()) {
      ui.showSetupModal = true;
    } else {
      ui.showPasswordModal = true;
    }
  });

  $effect(() => {
    document.body.className = ui.theme;
  });
</script>

<div class="app">
  <Header />
  <div class="main">
    <Sidebar />
    <div class="chat-column">
      <div class="session-title">
        <h2>{chat.currentSession?.name || '新对话'}</h2>
      </div>
      <ChatArea />
      <InputArea />
    </div>
  </div>
  <BranchMap />
  <SetupModal />
  <PasswordModal />
  <SettingsModal />
  <SecurityWarningModal />
  <Toast />
</div>

<style>
  :global(body) { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  :global(.light) { --text: #333; --text-secondary: #666; --bg: #fff; --bg-secondary: #f5f5f5; --border: #e8e8e8; }
  :global(.dark) { --text: #fff; --text-secondary: #aaa; --bg: #1a1a1a; --bg-secondary: #2d2d2d; --border: #404040; }
  .app { display: flex; flex-direction: column; height: 100vh; }
  .main { display: flex; flex: 1; overflow: hidden; }
  .chat-column { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
  .session-title { padding: 8px 20px; border-bottom: 1px solid var(--border); background: var(--bg-secondary); }
  .session-title h2 { font-size: 15px; color: var(--text); margin: 0; }
</style>
