# api-health-dashboard

Real-time API health monitoring dashboard with configurable alerts.

Monitor multiple APIs, track latency, uptime and error rates — with instant notifications when things go wrong.

## Features

- 🔍 **Multi-API Monitoring** — HTTP health checks with configurable intervals
- 📊 **Real-time Dashboard** — Live status, latency charts, uptime percentage
- 🚨 **Alerts** — Telegram, Slack, webhook notifications on failures
- 📈 **History** — Incident timeline with response time trends
- ⚙️ **YAML Config** — Define endpoints, thresholds and alert rules declaratively
- 🐳 **Docker Ready** — Single command to run

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  Scheduler  │────▶│   Monitors   │────▶│  MongoDB    │
└─────────────┘     └──────────────┘     └─────────────┘
                           │                      │
                           ▼                      ▼
                    ┌──────────────┐     ┌─────────────┐
                    │    Alerts    │     │   REST API  │
                    │ (TG/Slack)   │     └─────────────┘
                    └──────────────┘            │
                                               ▼
                                      ┌─────────────────┐
                                      │  Web Dashboard  │
                                      │   (WebSocket)   │
                                      └─────────────────┘
```

## Quick Start

```bash
# Clone
git clone https://github.com/williamccampos/api-health-dashboard.git
cd api-health-dashboard

# Configure
cp config/targets.example.yml config/targets.yml
# Edit targets.yml with your APIs

# Run
docker-compose up
# or
npm install && npm start
```

Open `http://localhost:3000` to access the dashboard.

## Configuration

```yaml
# config/targets.yml
targets:
  - name: My API
    url: https://api.example.com/health
    method: GET
    interval: 30s
    timeout: 5s
    expected_status: 200
    headers:
      Authorization: Bearer ${API_TOKEN}

alerts:
  telegram:
    enabled: true
    bot_token: ${TG_BOT_TOKEN}
    chat_id: ${TG_CHAT_ID}
  webhook:
    enabled: true
    url: https://hooks.slack.com/services/xxx

rules:
  - condition: response_time > 2000
    severity: warning
    message: "⚠️ {name} slow: {response_time}ms"
  - condition: status != expected
    severity: critical
    message: "🔴 {name} DOWN — HTTP {status}"
```

## Tech Stack

- **Runtime:** Node.js
- **Database:** MongoDB
- **Real-time:** WebSocket
- **Frontend:** Vanilla JS (single-page, no framework)
- **Alerts:** Telegram Bot API, Slack Webhooks, generic HTTP
- **Deploy:** Docker / Docker Compose

## Roadmap

- [x] Core monitoring engine
- [x] YAML-based configuration
- [x] Telegram alerts
- [ ] Web dashboard with live charts
- [ ] Incident history and timeline
- [ ] Slack integration
- [ ] SSL certificate expiry monitoring
- [ ] Multi-region checks
- [ ] Public status page generation

## License

MIT
