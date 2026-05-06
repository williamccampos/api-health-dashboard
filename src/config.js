const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

function loadConfig() {
  const configPath = path.resolve(__dirname, '../config/targets.yml');
  const examplePath = path.resolve(__dirname, '../config/targets.example.yml');
  const file = fs.existsSync(configPath) ? configPath : examplePath;

  let content = fs.readFileSync(file, 'utf8');
  // Replace ${ENV_VAR} with environment variables
  content = content.replace(/\$\{(\w+)\}/g, (_, key) => process.env[key] || '');

  const config = yaml.load(content);

  // Parse intervals
  config.targets = config.targets.map(t => ({
    ...t,
    intervalMs: parseInterval(t.interval || '30s'),
    timeoutMs: parseInterval(t.timeout || '5s')
  }));

  return config;
}

function parseInterval(str) {
  const match = str.match(/^(\d+)(ms|s|m|h)$/);
  if (!match) return 30000;
  const [, val, unit] = match;
  const multipliers = { ms: 1, s: 1000, m: 60000, h: 3600000 };
  return parseInt(val) * multipliers[unit];
}

module.exports = { loadConfig };
