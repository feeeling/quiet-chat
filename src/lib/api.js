// DeepSeek API 客户端
import { CHAT_CONFIG } from './config.js';

export class ApiClient {
  #apiKey;

  constructor(apiKey) {
    this.#apiKey = apiKey;
  }

  updateApiKey(key) { this.#apiKey = key; }

  async chatStream(messages, { temperature = CHAT_CONFIG.temperature, model = CHAT_CONFIG.model } = {}, onChunk) {
    const res = await fetch(`${CHAT_CONFIG.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.#apiKey}` },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens: CHAT_CONFIG.maxTokens,
        stream: true,
        thinking: { type: 'enabled' },
      }),
    });
    if (!res.ok) {
      const e = await res.json().catch(() => ({}));
      throw new Error(e.error?.message || `API error: ${res.status}`);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let reasoning = '';
    let content = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue;
        const data = line.slice(6);
        if (data === '[DONE]') return { reasoning, content };
        try {
          const delta = JSON.parse(data)?.choices?.[0]?.delta;
          if (delta?.reasoning_content) { reasoning += delta.reasoning_content; onChunk?.({ type: 'reasoning', content: delta.reasoning_content }); }
          if (delta?.content) { content += delta.content; onChunk?.({ type: 'content', content: delta.content }); }
        } catch { /* skip */ }
      }
    }
    return { reasoning, content };
  }

  async getBalance() {
    const res = await fetch(`${CHAT_CONFIG.baseUrl}/user/balance`, {
      headers: { Authorization: `Bearer ${this.#apiKey}` },
    });
    if (!res.ok) throw new Error(`Balance error: ${res.status}`);
    const data = await res.json();
    return { balance: data.balance, currency: data.currency || 'CNY' };
  }
}
