type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface Logger {
  debug: (message: string, meta?: unknown) => void;
  info: (message: string, meta?: unknown) => void;
  warn: (message: string, meta?: unknown) => void;
  error: (message: string, error?: unknown) => void;
}

const noopLogger: Logger = {
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
};

function prefix(level: LogLevel, tag: string): string {
  return `[${level.toUpperCase()}][${tag}]`;
}

export function createLogger(tag: string): Logger {
  if (!__DEV__) {
    return noopLogger;
  }
  return {
    debug: (message, meta) => {
      // eslint-disable-next-line no-console
      meta !== undefined
        ? console.debug(prefix('debug', tag), message, meta)
        : console.debug(prefix('debug', tag), message);
    },
    info: (message, meta) => {
      // eslint-disable-next-line no-console
      meta !== undefined
        ? console.info(prefix('info', tag), message, meta)
        : console.info(prefix('info', tag), message);
    },
    warn: (message, meta) => {
      // eslint-disable-next-line no-console
      meta !== undefined
        ? console.warn(prefix('warn', tag), message, meta)
        : console.warn(prefix('warn', tag), message);
    },
    error: (message, err) => {
      // eslint-disable-next-line no-console
      err !== undefined
        ? console.error(prefix('error', tag), message, err)
        : console.error(prefix('error', tag), message);
    },
  };
}
