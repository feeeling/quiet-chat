// 对话状态 - Svelte 5 runes (closure pattern)
import {
  createSession, loadSession, deleteSession, getSessionList,
  addMessage, modifyMessage, getConversation,
  findNode, findParent, buildToNode,
} from '../lib/storage.js';
import { CHAT_CONFIG } from '../lib/config.js';

function createChatStore() {
  let _messages = $state([]);
  let _currentSession = $state(null);
  let _isGenerating = $state(false);
  let _streamContent = $state('');
  let _reasoningContent = $state('');
  let _sessionList = $state(getSessionList());
  let _currentTemp = $state(CHAT_CONFIG.temperature);
  let _currentModel = $state(CHAT_CONFIG.model);
  let _apiClient = null;

  function setApiClient(client) { _apiClient = client; }
  function setTemperature(v) { _currentTemp = v; }
  function setModel(m) { _currentModel = m; }

  function newSession() {
    const s = createSession();
    _currentSession = s;
    _messages = [];
    _sessionList = getSessionList();
  }

  function loadSessionById(id) {
    const s = loadSession(id);
    if (!s) return;
    _currentSession = s;
    _messages = getConversation(s);
    _sessionList = getSessionList();
  }

  function removeSession(id) {
    if (!confirm('确定删除这个对话？')) return;
    deleteSession(id);
    _sessionList = getSessionList();
    if (_currentSession?.id === id) {
      const rest = getSessionList();
      if (rest.length > 0) loadSessionById(rest[0].id);
      else newSession();
    }
  }

  async function sendMessage(text) {
    if (!text.trim() || _isGenerating || !_apiClient) return;

    _isGenerating = true;
    _streamContent = '';
    _reasoningContent = '';

    const userMsg = addMessage(_currentSession, _currentSession.branchPath.at(-1),
      { type: 'user', content: text, temperature: _currentTemp });
    _messages = getConversation(_currentSession);

    const history = _messages.map(m => ({ role: m.type === 'user' ? 'user' : 'assistant', content: m.content }));
    history.unshift({ role: 'system', content: 'You are a helpful assistant.' });

    try {
      const result = await _apiClient.chatStream(history, { temperature: _currentTemp, model: _currentModel }, (chunk) => {
        if (chunk.type === 'reasoning') _reasoningContent += chunk.content;
        else _streamContent += chunk.content;
      });
      addMessage(_currentSession, userMsg.id, { type: 'assistant', content: result.content, temperature: _currentTemp });
      _messages = getConversation(_currentSession);
    } catch (e) {
      console.error(e);
    } finally {
      _isGenerating = false;
      _streamContent = '';
      _reasoningContent = '';
    }
  }

  async function regenerate(msgId) {
    if (!_apiClient) return;
    const parent = findParent(_currentSession.tree, msgId);
    if (!parent) return;

    _isGenerating = true;
    _streamContent = '';
    _reasoningContent = '';

    const msgs = buildToNode(_currentSession.tree, parent.id);

    try {
      const result = await _apiClient.chatStream(msgs, { temperature: _currentTemp, model: _currentModel }, (chunk) => {
        if (chunk.type === 'reasoning') _reasoningContent += chunk.content;
        else _streamContent += chunk.content;
      });
      modifyMessage(_currentSession, msgId, result.content);
      _messages = getConversation(_currentSession);
    } catch (e) {
      console.error(e);
    } finally {
      _isGenerating = false;
      _streamContent = '';
      _reasoningContent = '';
    }
  }

  function editMessage(msgId, newText) {
    const current = findNode(_currentSession.tree, msgId);
    if (!current || !newText || newText === current.content) return;
    modifyMessage(_currentSession, msgId, newText);
    _messages = getConversation(_currentSession);
  }

  return {
    get messages() { return _messages; },
    get currentSession() { return _currentSession; },
    get isGenerating() { return _isGenerating; },
    get streamContent() { return _streamContent; },
    get reasoningContent() { return _reasoningContent; },
    get sessionList() { return _sessionList; },
    get currentTemp() { return _currentTemp; },
    get currentModel() { return _currentModel; },
    setApiClient,
    setTemperature,
    setModel,
    newSession,
    loadSessionById,
    removeSession,
    sendMessage,
    regenerate,
    editMessage,
  };
}

export const chat = createChatStore();
