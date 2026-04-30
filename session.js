// 会话管理模块
class SessionManager {
  constructor() {
    this.sessionKey = 'deepseek_chat_session';
    this.configKey = 'deepseek_chat_config';
    this.timeout = 60 * 60 * 1000; // 默认1小时
    this.checkInterval = 60000; // 每分钟检查一次
    this.password = null;
    this.lastActivity = Date.now();
    this.timer = null;
    this.onTimeout = null; // 超时回调
    this.onPasswordRequired = null; // 需要密码回调
  }

  // 初始化
  init() {
    // 加载配置
    this.loadConfig();
    
    // 恢复会话
    this.restoreSession();
    
    // 设置活动监听
    this.setupActivityListeners();
    
    // 启动超时检查
    this.startTimeoutCheck();
    
    console.log('会话管理器初始化完成');
  }

  // 加载配置
  loadConfig() {
    const configData = localStorage.getItem(this.configKey);
    if (configData) {
      const config = JSON.parse(configData);
      if (config.timeout) {
        this.timeout = config.timeout;
      }
    }
  }

  // 保存配置
  saveConfig() {
    const configData = localStorage.getItem(this.configKey);
    const config = configData ? JSON.parse(configData) : {};
    config.timeout = this.timeout;
    localStorage.setItem(this.configKey, JSON.stringify(config));
  }

  // 设置超时时间
  setTimeout(minutes) {
    this.timeout = minutes * 60 * 1000;
    this.saveConfig();
  }

  // 获取超时时间（分钟）
  getTimeoutMinutes() {
    return Math.round(this.timeout / 60 / 1000);
  }

  // 恢复会话（从sessionStorage）
  restoreSession() {
    const sessionData = sessionStorage.getItem(this.sessionKey);
    if (sessionData) {
      const session = JSON.parse(sessionData);
      this.password = session.password;
      this.lastActivity = session.lastActivity || Date.now();
      
      // 检查是否已超时
      if (this.isExpired()) {
        this.clearPassword();
      }
    }
  }

  // 保存会话（到sessionStorage）
  saveSession() {
    const session = {
      password: this.password,
      lastActivity: this.lastActivity
    };
    sessionStorage.setItem(this.sessionKey, JSON.stringify(session));
  }

  // 设置密码
  setPassword(password) {
    this.password = password;
    this.lastActivity = Date.now();
    this.saveSession();
  }

  // 获取密码
  getPassword() {
    this.updateActivity();
    return this.password;
  }

  // 清除密码
  clearPassword() {
    this.password = null;
    sessionStorage.removeItem(this.sessionKey);
  }

  // 检查是否有密码
  hasPassword() {
    return this.password !== null;
  }

  // 检查是否已超时
  isExpired() {
    if (!this.password) return true;
    return Date.now() - this.lastActivity > this.timeout;
  }

  // 更新活动时间
  updateActivity() {
    this.lastActivity = Date.now();
    this.saveSession();
  }

  // 设置活动监听
  setupActivityListeners() {
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    events.forEach(event => {
      document.addEventListener(event, () => this.updateActivity(), true);
    });
  }

  // 启动超时检查
  startTimeoutCheck() {
    if (this.timer) {
      clearInterval(this.timer);
    }
    
    this.timer = setInterval(() => {
      if (this.password && this.isExpired()) {
        this.clearPassword();
        if (this.onTimeout) {
          this.onTimeout();
        }
      }
    }, this.checkInterval);
  }

  // 停止超时检查
  stopTimeoutCheck() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  // 检查密码是否需要输入
  checkPasswordRequired() {
    if (!this.hasPassword() || this.isExpired()) {
      if (this.onPasswordRequired) {
        this.onPasswordRequired();
      }
      return true;
    }
    return false;
  }

  // 清理
  cleanup() {
    this.stopTimeoutCheck();
    this.clearPassword();
  }
}

// 创建全局实例
const sessionManager = new SessionManager();
