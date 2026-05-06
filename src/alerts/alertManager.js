class AlertManager {
  constructor(config) {
    this.config = config || {};
    this.lastAlert = {};
    this.cooldownMs = 60000; // 1 min between same alerts
  }

  async send(message, severity) {
    const key = message.slice(0, 50);
    const now = Date.now();
    if (this.lastAlert[key] && now - this.lastAlert[key] < this.cooldownMs) return;
    this.lastAlert[key] = now;

    console.log(`  [${severity.toUpperCase()}] ${message}`);

    if (this.config.telegram?.enabled) await this.sendTelegram(message);
    if (this.config.webhook?.enabled) await this.sendWebhook(message, severity);
  }

  async sendTelegram(message) {
    try {
      const { bot_token, chat_id } = this.config.telegram;
      await fetch(`https://api.telegram.org/bot${bot_token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id, text: message, parse_mode: 'HTML' })
      });
    } catch (e) { /* silent */ }
  }

  async sendWebhook(message, severity) {
    try {
      await fetch(this.config.webhook.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: message, severity })
      });
    } catch (e) { /* silent */ }
  }
}

module.exports = { AlertManager };
