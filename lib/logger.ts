type Level = "info" | "warn" | "error"

interface Entry {
  level:     Level
  message:   string
  context?:  Record<string, unknown>
  timestamp: string
}

function emit(level: Level, message: string, context?: Record<string, unknown>) {
  const entry: Entry = { level, message, context, timestamp: new Date().toISOString() }
  const line = JSON.stringify(entry)

  if (level === "error") console.error(line)
  else if (level === "warn") console.warn(line)
  else console.log(line)
}

export const logger = {
  info:  (message: string, context?: Record<string, unknown>) => emit("info",  message, context),
  warn:  (message: string, context?: Record<string, unknown>) => emit("warn",  message, context),
  error: (message: string, context?: Record<string, unknown>) => emit("error", message, context),
}
