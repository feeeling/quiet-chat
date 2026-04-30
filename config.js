// Quiet Chat - 轻量化AI对话工具配置文件
const CONFIG = {
  // API配置
  api: {
    baseUrl: 'https://api.deepseek.com',
    apiKey: '', // 加密存储在localStorage
    model: 'deepseek-v4-pro', // 默认模型
    temperature: 0.7, // 默认温度
    maxTokens: 4096, // 最大token数
    stream: true, // 流式输出
    thinking: true // 思考模式
  },

  // 存储配置
  storage: {
    basePath: './conversations/', // 对话存储路径
    format: 'json', // 存储格式
    autoSave: true, // 自动保存
    autoSaveInterval: 30000 // 自动保存间隔（毫秒）
  },

  // 安全配置
  security: {
    // 密码配置
    password: {
      minLength: 8, // 最小长度
      requireLetter: true, // 需要字母
      requireNumber: false // 需要数字（可选）
    },
    // 超时配置
    timeout: {
      default: 60, // 默认超时时间（分钟）
      options: [
        { value: 15, label: '15分钟' },
        { value: 30, label: '30分钟' },
        { value: 60, label: '1小时' },
        { value: 120, label: '2小时' },
        { value: 240, label: '4小时' },
        { value: 0, label: '永不超时' }
      ]
    },
    // 加密配置
    encryption: {
      algorithm: 'AES-GCM',
      keyLength: 256,
      iterations: 100000
    }
  },

  // 界面配置
  ui: {
    theme: 'light', // 默认主题：light/dark
    language: 'zh-CN', // 默认语言
    fontSize: 14, // 字体大小
    codeTheme: 'github', // 代码高亮主题
    showTemperature: true, // 显示温度标签
    showTimestamp: true, // 显示时间戳
    showBranchMap: true, // 显示分支地图按钮
    securityWarningShown: false // 是否已显示安全警告
  },

  // 温度设置
  temperature: {
    min: 0,
    max: 2,
    step: 0.1,
    default: 0.7,
    presets: [
      { value: 0.3, label: '精确模式', description: '适合代码、事实查询' },
      { value: 0.7, label: '平衡模式', description: '适合日常对话' },
      { value: 1.0, label: '创意模式', description: '适合写作、头脑风暴' },
      { value: 1.5, label: '随机模式', description: '输出可能不稳定' }
    ]
  },

  // 模型配置
  models: [
    { id: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro', description: '高性能模型' },
    { id: 'deepseek-v4-flash', name: 'DeepSeek V4 Flash', description: '快速模型' }
  ],

  // 分支地图配置
  branchMap: {
    maxDepth: 10, // 最大深度
    nodeSize: { width: 200, height: 60 }, // 节点大小
    colors: {
      current: '#1890FF', // 当前分支颜色
      other: '#8C8C8C', // 其他分支颜色
      branch: '#FA8C16', // 分支点颜色
      user: '#1890FF', // 用户消息颜色
      assistant: '#722ED1' // AI回复颜色
    }
  },

  // 安全警告文案
  securityWarnings: {
    setup: [
      '主密码用于加密您的API Key',
      '忘记后需要配置新的API KEY',
      'API Key存储在本地浏览器中',
      '请勿将配置了API KEY的本程序发送给他人，以免API KEY被滥用'
    ],
    general: [
      '本地存储的API Key可能被恶意脚本窃取',
      '如果他人能访问您的电脑，可能查看',
      '建议定期更换API Key',
      '不要将配置了API KEY的本程序发送给他人'
    ],
    tips: [
      '设置强密码（至少8位）',
      '不要在公共电脑上使用',
      '定期检查API使用情况'
    ]
  }
};

// 导出配置
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONFIG;
}
