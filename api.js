// DeepSeek API封装
class DeepSeekAPI {
  constructor(config) {
    this.baseUrl = config.api.baseUrl;
    this.apiKey = config.api.apiKey;
    this.model = config.api.model;
    this.temperature = config.api.temperature;
    this.maxTokens = config.api.maxTokens;
    this.stream = config.api.stream;
    this.thinking = config.api.thinking;
  }

  // 更新配置
  updateConfig(config) {
    if (config.apiKey) this.apiKey = config.apiKey;
    if (config.model) this.model = config.model;
    if (config.temperature !== undefined) this.temperature = config.temperature;
    if (config.maxTokens) this.maxTokens = config.maxTokens;
    if (config.stream !== undefined) this.stream = config.stream;
    if (config.thinking !== undefined) this.thinking = config.thinking;
  }

  // 发送消息（非流式）
  async sendMessage(messages, options = {}) {
    const {
      model = this.model,
      temperature = this.temperature,
      maxTokens = this.maxTokens,
      stream = false,
      thinking = this.thinking
    } = options;

    const requestBody = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream
    };

    // 添加思考模式
    if (thinking) {
      requestBody.thinking = { type: 'enabled' };
    }

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || `API请求失败: ${response.status}`);
      }

      const data = await response.json();
      return this.formatResponse(data);
    } catch (error) {
      console.error('API调用失败:', error);
      throw error;
    }
  }

  // 发送消息（流式）
  async sendMessageStream(messages, options = {}, onChunk) {
    const {
      model = this.model,
      temperature = this.temperature,
      maxTokens = this.maxTokens,
      thinking = this.thinking
    } = options;

    const requestBody = {
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: true
    };

    // 添加思考模式
    if (thinking) {
      requestBody.thinking = { type: 'enabled' };
    }

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || `API请求失败: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let reasoningContent = '';
      let content = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              return { reasoningContent, content };
            }

            try {
              const chunk = JSON.parse(data);
              const delta = chunk.choices?.[0]?.delta;

              if (delta) {
                if (delta.reasoning_content) {
                  reasoningContent += delta.reasoning_content;
                  onChunk?.({ type: 'reasoning', content: delta.reasoning_content });
                }
                if (delta.content) {
                  content += delta.content;
                  onChunk?.({ type: 'content', content: delta.content });
                }
              }
            } catch (e) {
              // 忽略解析错误
            }
          }
        }
      }

      return { reasoningContent, content };
    } catch (error) {
      console.error('API流式调用失败:', error);
      throw error;
    }
  }

  // 格式化响应
  formatResponse(data) {
    const choice = data.choices?.[0];
    if (!choice) {
      throw new Error('无效的API响应');
    }

    return {
      id: data.id,
      content: choice.message?.content || '',
      reasoningContent: choice.message?.reasoning_content || '',
      finishReason: choice.finish_reason,
      usage: data.usage
    };
  }

  // 查询余额
  async getBalance() {
    try {
      const response = await fetch(`${this.baseUrl}/user/balance`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`
        }
      });

      if (!response.ok) {
        throw new Error(`查询余额失败: ${response.status}`);
      }

      const data = await response.json();
      return {
        balance: data.balance,
        currency: data.currency || 'CNY'
      };
    } catch (error) {
      console.error('查询余额失败:', error);
      throw error;
    }
  }

  // 验证API Key
  async validateApiKey() {
    try {
      await this.getBalance();
      return true;
    } catch (error) {
      return false;
    }
  }
}

// 导出API类
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DeepSeekAPI;
}
