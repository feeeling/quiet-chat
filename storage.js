// 存储管理类（集成加密）
class StorageManager {
  constructor(config) {
    this.config = config;
    this.configKey = 'deepseek_chat_config';
    this.sessionListKey = 'deepseek_chat_sessions';
    this.autoSave = config.storage.autoSave;
    this.autoSaveInterval = config.storage.autoSaveInterval;
    this.currentSession = null;
    this.autoSaveTimer = null;
  }

  // 初始化存储
  init() {
    console.log('存储管理器初始化完成');
    
    // 启动自动保存
    if (this.autoSave) {
      this.startAutoSave();
    }
  }

  // ============ API Key 加密存储 ============

  // 保存加密的API Key
  async saveApiKey(apiKey, password) {
    try {
      // 加密API Key
      const encryptedApiKey = await cryptoManager.encrypt(apiKey, password);
      
      // 计算密码哈希
      const passwordHash = await cryptoManager.hashPassword(password);
      
      // 获取现有配置
      const config = this.getConfig();
      
      // 更新配置
      config.encryptedApiKey = encryptedApiKey;
      config.passwordHash = passwordHash;
      config.createdAt = config.createdAt || new Date().toISOString();
      config.lastUsed = new Date().toISOString();
      
      // 保存到localStorage
      localStorage.setItem(this.configKey, JSON.stringify(config));
      
      return true;
    } catch (error) {
      console.error('保存API Key失败:', error);
      throw error;
    }
  }

  // 获取API Key（需要密码）
  async getApiKey(password) {
    try {
      const config = this.getConfig();
      
      if (!config.encryptedApiKey) {
        throw new Error('未设置API Key');
      }
      
      // 验证密码
      const passwordHash = await cryptoManager.hashPassword(password);
      if (passwordHash !== config.passwordHash) {
        throw new Error('密码错误');
      }
      
      // 解密API Key
      const apiKey = await cryptoManager.decrypt(config.encryptedApiKey, password);
      
      // 更新最后使用时间
      config.lastUsed = new Date().toISOString();
      localStorage.setItem(this.configKey, JSON.stringify(config));
      
      return apiKey;
    } catch (error) {
      console.error('获取API Key失败:', error);
      throw error;
    }
  }

  // 检查是否已设置API Key
  hasApiKey() {
    const config = this.getConfig();
    return !!config.encryptedApiKey;
  }

  // 验证密码
  async verifyPassword(password) {
    try {
      const config = this.getConfig();
      if (!config.passwordHash) {
        return false;
      }
      const passwordHash = await cryptoManager.hashPassword(password);
      return passwordHash === config.passwordHash;
    } catch (error) {
      return false;
    }
  }

  // 获取配置
  getConfig() {
    const configData = localStorage.getItem(this.configKey);
    return configData ? JSON.parse(configData) : {};
  }

  // 保存配置
  saveConfig(config) {
    localStorage.setItem(this.configKey, JSON.stringify(config));
  }

  // 删除API Key
  removeApiKey() {
    const config = this.getConfig();
    delete config.encryptedApiKey;
    delete config.passwordHash;
    localStorage.setItem(this.configKey, JSON.stringify(config));
  }

  // ============ 对话存储 ============

  // 创建新Session
  createSession(name = '新对话') {
    const sessionId = this.generateId();
    const session = {
      sessionId,
      sessionName: name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      currentBranchPath: [],
      tree: null
    };

    this.saveSession(session);
    this.currentSession = session;
    return session;
  }

  // 加载Session
  loadSession(sessionId) {
    const sessionData = localStorage.getItem(`session_${sessionId}`);
    if (sessionData) {
      this.currentSession = JSON.parse(sessionData);
      return this.currentSession;
    }
    return null;
  }

  // 保存Session
  saveSession(session) {
    session.updatedAt = new Date().toISOString();
    localStorage.setItem(`session_${session.sessionId}`, JSON.stringify(session));
    
    // 更新Session列表
    this.updateSessionList(session);
  }

  // 删除Session
  deleteSession(sessionId) {
    localStorage.removeItem(`session_${sessionId}`);
    
    // 从Session列表中移除
    const sessionList = this.getSessionList();
    const updatedList = sessionList.filter(s => s.sessionId !== sessionId);
    localStorage.setItem(this.sessionListKey, JSON.stringify(updatedList));
    
    // 如果删除的是当前Session，清空当前Session
    if (this.currentSession?.sessionId === sessionId) {
      this.currentSession = null;
    }
  }

  // 获取Session列表
  getSessionList() {
    const listData = localStorage.getItem(this.sessionListKey);
    return listData ? JSON.parse(listData) : [];
  }

  // 更新Session列表
  updateSessionList(session) {
    const sessionList = this.getSessionList();
    const index = sessionList.findIndex(s => s.sessionId === session.sessionId);
    
    const listItem = {
      sessionId: session.sessionId,
      sessionName: session.sessionName,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      messageCount: this.countMessages(session.tree)
    };

    if (index >= 0) {
      sessionList[index] = listItem;
    } else {
      sessionList.unshift(listItem);
    }

    localStorage.setItem(this.sessionListKey, JSON.stringify(sessionList));
  }

  // 统计消息数量
  countMessages(node) {
    if (!node) return 0;
    let count = 1;
    if (node.children) {
      for (const child of node.children) {
        count += this.countMessages(child);
      }
    }
    return count;
  }

  // 添加消息到树
  addMessage(parentId, message) {
    if (!this.currentSession) {
      throw new Error('没有活动的Session');
    }

    const newMessage = {
      id: this.generateId(),
      type: message.type,
      content: message.content,
      summary: this.generateSummary(message.content),
      temperature: message.temperature,
      timestamp: new Date().toISOString(),
      children: []
    };

    if (!this.currentSession.tree) {
      // 第一条消息
      this.currentSession.tree = newMessage;
      this.currentSession.currentBranchPath = [newMessage.id];
    } else {
      // 找到父节点并添加
      const parentNode = this.findNode(this.currentSession.tree, parentId);
      if (parentNode) {
        parentNode.children.push(newMessage);
        this.currentSession.currentBranchPath.push(newMessage.id);
      } else {
        throw new Error('找不到父节点');
      }
    }

    this.saveSession(this.currentSession);
    return newMessage;
  }

  // 查找节点
  findNode(node, nodeId) {
    if (node.id === nodeId) {
      return node;
    }
    if (node.children) {
      for (const child of node.children) {
        const found = this.findNode(child, nodeId);
        if (found) return found;
      }
    }
    return null;
  }

  // 修改消息（创建分支）
  modifyMessage(messageId, newContent) {
    if (!this.currentSession) {
      throw new Error('没有活动的Session');
    }

    const node = this.findNode(this.currentSession.tree, messageId);
    if (!node) {
      throw new Error('找不到要修改的消息');
    }

    // 创建新的分支
    const newBranch = {
      ...node,
      id: this.generateId(),
      content: newContent,
      summary: this.generateSummary(newContent),
      timestamp: new Date().toISOString(),
      children: []
    };

    // 添加到父节点的children
    const parentNode = this.findParentNode(this.currentSession.tree, messageId);
    if (parentNode) {
      parentNode.children.push(newBranch);
    }

    this.saveSession(this.currentSession);
    return newBranch;
  }

  // 查找父节点
  findParentNode(node, childId) {
    if (node.children) {
      for (const child of node.children) {
        if (child.id === childId) {
          return node;
        }
        const found = this.findParentNode(child, childId);
        if (found) return found;
      }
    }
    return null;
  }

  // 切换分支
  switchBranch(branchPath) {
    if (!this.currentSession) {
      throw new Error('没有活动的Session');
    }

    this.currentSession.currentBranchPath = branchPath;
    this.saveSession(this.currentSession);
  }

  // 获取当前分支的对话内容
  getCurrentConversation() {
    if (!this.currentSession || !this.currentSession.tree) {
      return [];
    }

    const conversation = [];
    this.buildConversation(this.currentSession.tree, this.currentSession.currentBranchPath, conversation);
    return conversation;
  }

  // 构建对话内容
  buildConversation(node, branchPath, conversation) {
    conversation.push({
      id: node.id,
      type: node.type,
      content: node.content,
      temperature: node.temperature,
      timestamp: node.timestamp
    });

    // 查找下一个节点
    if (node.children && branchPath.length > 1) {
      const nextId = branchPath[1];
      const nextNode = node.children.find(child => child.id === nextId);
      if (nextNode) {
        this.buildConversation(nextNode, branchPath.slice(1), conversation);
      }
    }
  }

  // 生成摘要
  generateSummary(content, maxLength = 30) {
    if (!content) return '';
    // 移除Markdown格式
    const plainText = content
      .replace(/```[\s\S]*?```/g, '[代码块]')
      .replace(/`[^`]+`/g, '[代码]')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/#{1,6}\s+/g, '')
      .replace(/\n/g, ' ')
      .trim();

    if (plainText.length <= maxLength) {
      return plainText;
    }
    return plainText.substring(0, maxLength) + '...';
  }

  // 生成唯一ID
  generateId() {
    return 'msg_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // 启动自动保存
  startAutoSave() {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer);
    }
    this.autoSaveTimer = setInterval(() => {
      if (this.currentSession) {
        this.saveSession(this.currentSession);
      }
    }, this.autoSaveInterval);
  }

  // 停止自动保存
  stopAutoSave() {
    if (this.autoSaveTimer) {
      clearInterval(this.autoSaveTimer);
      this.autoSaveTimer = null;
    }
  }

  // 导出Session为Markdown
  exportToMarkdown(sessionId) {
    const session = sessionId ? this.loadSession(sessionId) : this.currentSession;
    if (!session) {
      throw new Error('没有找到Session');
    }

    const conversation = this.getCurrentConversation();
    let markdown = `# ${session.sessionName}\n\n`;
    markdown += `创建时间: ${session.createdAt}\n\n`;
    markdown += `---\n\n`;

    for (const message of conversation) {
      const role = message.type === 'user' ? '👤 用户' : '🤖 AI';
      const time = new Date(message.timestamp).toLocaleString();
      const temp = message.temperature ? ` 🌡️ ${message.temperature}` : '';

      markdown += `## ${role}${temp}\n\n`;
      markdown += `*${time}*\n\n`;
      markdown += `${message.content}\n\n`;
      markdown += `---\n\n`;
    }

    return markdown;
  }

  // 清理存储
  cleanup() {
    this.stopAutoSave();
    console.log('存储管理器已清理');
  }
}

// 导出存储管理类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = StorageManager;
}
