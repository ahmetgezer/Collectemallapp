// Simple logger wrapper with levels and environment awareness
import { Env } from '../config/env';

function fmt(level, msg, meta) {
  const ts = new Date().toISOString();
  const base = `[${ts}] [${level}] ${msg}`;
  if (!meta) return base;
  try {
    return base + ' ' + JSON.stringify(meta);
  } catch {
    return base + ' ' + String(meta);
  }
}

const logger = {
  debug(msg, meta) {
    if (Env.isDev) console.debug(fmt('DEBUG', msg, meta));
  },
  info(msg, meta) {
    console.info(fmt('INFO', msg, meta));
  },
  warn(msg, meta) {
    console.warn(fmt('WARN', msg, meta));
  },
  error(msg, meta) {
    console.error(fmt('ERROR', msg, meta));
  },
};

export default logger;
