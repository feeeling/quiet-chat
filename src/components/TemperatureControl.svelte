<script>
  import { chat } from '../stores/chat.svelte.js';
  import { CHAT_CONFIG } from '../lib/config.js';

  let desc = $derived(CHAT_CONFIG.tempPresets.find(p => chat.currentTemp <= p.max)?.desc || '');
  let label = $derived(CHAT_CONFIG.tempPresets.find(p => chat.currentTemp <= p.max)?.label || '');
</script>

<div class="temp-control">
  <span class="temp-val">🌡️ {chat.currentTemp.toFixed(1)}</span>
  <input type="range" min="0" max="2" step="0.1" value={chat.currentTemp}
    oninput={(e) => chat.setTemperature(parseFloat(e.target.value))} />
  <span class="temp-desc">{label} - {desc}</span>
</div>

<style>
  .temp-control {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 12px;
    background: var(--bg);
    border-radius: 8px;
    border: 1px solid var(--border);
  }
  .temp-val {
    font-size: 14px;
    font-weight: bold;
    color: #1890FF;
    min-width: 50px;
  }
  .temp-control input {
    flex: 1;
    height: 6px;
    -webkit-appearance: none;
    background: linear-gradient(to right, #52C41A, #FA8C16, #FF4D4F);
    border-radius: 3px;
    outline: none;
  }
  .temp-control input::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: #1890FF;
    cursor: pointer;
    border: 2px solid white;
    box-shadow: 0 2px 4px rgba(0,0,0,.2);
  }
  .temp-desc {
    font-size: 12px;
    color: var(--text-secondary);
    min-width: 150px;
  }
</style>
