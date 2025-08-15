type LogLevel = 'error' | 'warn' | 'info' | 'debug';

const LOG_LEVELS: { [key in LogLevel]: number } = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
};

const currentLogLevel = process.env.NODE_ENV === 'production' ? 'warn' : 'debug';

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] <= LOG_LEVELS[currentLogLevel as LogLevel];
}

function formatMessage(level: LogLevel, message: string, context?: any): string {
  const timestamp = new Date().toISOString();
  const contextStr = context ? ` | ${JSON.stringify(context)}` : '';
  return `[${timestamp}] [${level.toUpperCase()}] ${message}${contextStr}`;
}

const logger = {
  error: (message: string, error?: any) => {
    if (shouldLog('error')) {
      console.error(formatMessage('error', message, error));
      if (error?.stack) {
        console.error(error.stack);
      }
    }
  },

  warn: (message: string, context?: any) => {
    if (shouldLog('warn')) {
      console.warn(formatMessage('warn', message, context));
    }
  },

  info: (message: string, context?: any) => {
    if (shouldLog('info')) {
      console.info(formatMessage('info', message, context));
    }
  },

  debug: (message: string, context?: any) => {
    if (shouldLog('debug')) {
      console.debug(formatMessage('debug', message, context));
    }
  },
};

export default logger;
