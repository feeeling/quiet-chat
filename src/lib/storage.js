// 对话存储管理
import { STORAGE_KEYS } from './config.js';

let _autoSaveTimer = null;

function genId() { return 'm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6); }

function nodeSummary(text, max = 30) {
  if (!text) return '';
  const plain = text.replace(/```[\s\S]*?```/g, '[代码]').replace(/`[^`]+`/g, '[代码]').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1').replace(/#{1,6}\s+/g, '').replace(/\n/g, ' ').trim();
  return plain.length <= max ? plain : plain.substring(0, max) + '...';
}

function countNodes(node) {
  if (!node) return 0;
  let c = 1;
  if (node.children) for (const ch of node.children) c += countNodes(ch);
  return c;
}

function findNode(tree, id) {
  if (!tree) return null;
  if (tree.id === id) return tree;
  if (!tree.children) return null;
  for (const ch of tree.children) {
    const found = findNode(ch, id);
    if (found) return found;
  }
  return null;
}

function findParent(tree, childId) {
  if (!tree || !tree.children) return null;
  for (const ch of tree.children) {
    if (ch.id === childId) return tree;
    const found = findParent(ch, childId);
    if (found) return found;
  }
  return null;
}

function buildPath(tree, branchPath, result) {
  if (!tree) return;
  result.push({ id: tree.id, type: tree.type, content: tree.content, temperature: tree.temperature, timestamp: tree.timestamp });
  if (tree.children && branchPath.length > 1) {
    const next = tree.children.find(c => c.id === branchPath[1]);
    if (next) buildPath(next, branchPath.slice(1), result);
  }
}

// ========== Session ==========

export function createSession(name = '新对话') {
  const s = {
    id: genId(), name, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    branchPath: [], tree: null,
  };
  saveSession(s);
  updateSessionList(s);
  return s;
}

export function loadSession(id) {
  const raw = localStorage.getItem(`session_${id}`);
  if (!raw) return null;
  return JSON.parse(raw);
}

export function saveSession(session) {
  session.updatedAt = new Date().toISOString();
  localStorage.setItem(`session_${session.id}`, JSON.stringify(session));
  updateSessionList(session);
}

export function deleteSession(id) {
  localStorage.removeItem(`session_${id}`);
  const list = getSessionList().filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEYS.sessionList, JSON.stringify(list));
}

export function getSessionList() {
  const raw = localStorage.getItem(STORAGE_KEYS.sessionList);
  return raw ? JSON.parse(raw) : [];
}

function updateSessionList(session) {
  const list = getSessionList();
  const idx = list.findIndex(s => s.id === session.id);
  const item = { id: session.id, name: session.name, createdAt: session.createdAt, updatedAt: session.updatedAt, msgCount: countNodes(session.tree) };
  if (idx >= 0) list[idx] = item;
  else list.unshift(item);
  localStorage.setItem(STORAGE_KEYS.sessionList, JSON.stringify(list));
}

// ========== 消息 ==========

export function addMessage(session, parentId, { type, content, temperature = 0.7 }) {
  const node = { id: genId(), type, content, summary: nodeSummary(content), temperature, timestamp: new Date().toISOString(), children: [] };
  if (!session.tree) {
    session.tree = node;
    session.branchPath = [node.id];
  } else {
    const parent = findNode(session.tree, parentId);
    if (parent) {
      parent.children.push(node);
      session.branchPath.push(node.id);
    } else {
      throw new Error('找不到父节点');
    }
  }
  saveSession(session);
  return node;
}

export function modifyMessage(session, msgId, newContent) {
  const node = findNode(session.tree, msgId);
  if (!node) throw new Error('找不到消息');
  const branch = { ...node, id: genId(), content: newContent, summary: nodeSummary(newContent), timestamp: new Date().toISOString(), children: [] };
  const parent = findParent(session.tree, msgId);
  if (parent) parent.children.push(branch);
  saveSession(session);
  return branch;
}

export function switchBranch(session, branchPath) {
  session.branchPath = branchPath;
  saveSession(session);
}

export function getConversation(session) {
  const result = [];
  if (session.tree) buildPath(session.tree, session.branchPath, result);
  return result;
}

export { findNode, findParent, genId, nodeSummary, buildToNode };
function buildToNode(tree, targetId) {
  const result = [{ role: 'system', content: 'You are a helpful assistant.' }];
  (function walk(node, tgt) {
    result.push({ role: node.type === 'user' ? 'user' : 'assistant', content: node.content });
    if (node.id === tgt) return true;
    if (node.children) for (const c of node.children) if (walk(c, tgt)) return true;
    result.pop();
    return false;
  })(tree, targetId);
  return result;
}
