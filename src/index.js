const { loadConfig } = require('./config');
const { Monitor } = require('./monitors/monitor');
const { AlertManager } = require('./alerts/alertManager');
const { startAPI } = require('./api/server');

async function main() {
  const config = loadConfig();
  const alertManager = new AlertManager(config.alerts);
  const monitors = config.targets.map(t => new Monitor(t, alertManager, config.rules));

  console.log(`\n🏥 API Health Dashboard`);
  console.log(`   Monitoring ${monitors.length} target(s)\n`);

  monitors.forEach(m => m.start());
  startAPI(monitors, config);

  process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down...');
    monitors.forEach(m => m.stop());
    process.exit(0);
  });
}

main().catch(err => { console.error('Fatal:', err); process.exit(1); });
