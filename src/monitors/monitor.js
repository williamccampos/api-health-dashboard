class Monitor {
  constructor(target, alertManager, rules) {
    this.target = target;
    this.alertManager = alertManager;
    this.rules = rules || [];
    this.timer = null;
    this.history = [];
    this.status = 'pending';
    this.lastCheck = null;
  }

  start() {
    this.check();
    this.timer = setInterval(() => this.check(), this.target.intervalMs);
    console.log(`  ✓ ${this.target.name} — every ${this.target.interval}`);
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
  }

  async check() {
    const start = Date.now();
    let result = { timestamp: new Date().toISOString(), target: this.target.name };

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.target.timeoutMs);

      const res = await fetch(this.target.url, {
        method: this.target.method || 'GET',
        headers: this.target.headers || {},
        signal: controller.signal
      });
      clearTimeout(timeout);

      result.status = res.status;
      result.responseTime = Date.now() - start;
      result.ok = res.status === this.target.expected_status;
    } catch (err) {
      result.status = 0;
      result.responseTime = Date.now() - start;
      result.ok = false;
      result.error = err.name === 'AbortError' ? 'TIMEOUT' : err.message;
    }

    const prevStatus = this.status;
    this.status = result.ok ? 'up' : 'down';
    this.lastCheck = result;
    this.history.push(result);
    if (this.history.length > 100) this.history.shift();

    // Evaluate rules and alert on state change
    if (prevStatus !== 'pending' && prevStatus !== this.status) {
      this.evaluateRules(result);
    }
    // Also alert on rule conditions (e.g., slow response)
    if (result.ok) this.evaluateWarnings(result);
  }

  evaluateRules(result) {
    const msg = result.ok
      ? `✅ ${this.target.name} is back UP (${result.responseTime}ms)`
      : `🔴 ${this.target.name} is DOWN — ${result.error || 'HTTP ' + result.status}`;
    this.alertManager.send(msg, result.ok ? 'recovery' : 'critical');
  }

  evaluateWarnings(result) {
    for (const rule of this.rules) {
      if (rule.condition.includes('response_time >')) {
        const threshold = parseInt(rule.condition.split('>')[1]);
        if (result.responseTime > threshold) {
          const msg = rule.message
            .replace('{name}', this.target.name)
            .replace('{response_time}', result.responseTime);
          this.alertManager.send(msg, rule.severity);
        }
      }
    }
  }

  toJSON() {
    return {
      name: this.target.name,
      url: this.target.url,
      status: this.status,
      lastCheck: this.lastCheck,
      uptime: this.getUptime(),
      avgResponseTime: this.getAvgResponseTime(),
      history: this.history.slice(-20)
    };
  }

  getUptime() {
    if (!this.history.length) return 100;
    const ok = this.history.filter(h => h.ok).length;
    return Math.round((ok / this.history.length) * 10000) / 100;
  }

  getAvgResponseTime() {
    if (!this.history.length) return 0;
    const sum = this.history.reduce((a, h) => a + h.responseTime, 0);
    return Math.round(sum / this.history.length);
  }
}

module.exports = { Monitor };
