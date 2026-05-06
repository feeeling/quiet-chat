// API配置
export const CHAT_CONFIG = {
  baseUrl: 'https://api.deepseek.com',
  model: 'deepseek-v4-pro',
  temperature: 0.7,
  maxTokens: 4096,

  models: [
    { id: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro' },
    { id: 'deepseek-v4-flash', name: 'DeepSeek V4 Flash' },
  ],

  tempPresets: [
    { max: 0.3, label: '精确模式', desc: '适合代码、事实查询' },
    { max: 0.7, label: '平衡模式', desc: '适合日常对话' },
    { max: 1.2, label: '创意模式', desc: '适合写作、头脑风暴' },
    { max: 2.0, label: '随机模式', desc: '输出可能不稳定' },
  ],

  timeoutOptions: [
    { value: 15, label: '15分钟' },
    { value: 30, label: '30分钟' },
    { value: 60, label: '1小时' },
    { value: 120, label: '2小时' },
    { value: 240, label: '4小时' },
    { value: 0, label: '永不超时' },
  ],
};

export const STORAGE_KEYS = {
  config: 'qc_config',
  sessionList: 'qc_sessions',
  preferences: 'qc_preferences',
  session: 'qc_session',
};
