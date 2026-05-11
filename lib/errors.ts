import { NextResponse } from "next/server"

// ─── Error codes ─────────────────────────────────────────────────────────────

export type ApiErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "RATE_LIMITED"
  | "AI_ERROR"
  | "QUOTA_EXCEEDED"
  | "CONFLICT"
  | "INTERNAL_ERROR"

const STATUS: Record<ApiErrorCode, number> = {
  UNAUTHORIZED:     401,
  FORBIDDEN:        403,
  NOT_FOUND:        404,
  VALIDATION_ERROR: 422,
  RATE_LIMITED:     429,
  AI_ERROR:         502,
  QUOTA_EXCEEDED:   402,
  CONFLICT:         409,
  INTERNAL_ERROR:   500,
}

const DEFAULT_MSG: Record<ApiErrorCode, string> = {
  UNAUTHORIZED:     "Debes iniciar sesión para continuar.",
  FORBIDDEN:        "No tienes permisos para realizar esta acción.",
  NOT_FOUND:        "El recurso solicitado no existe.",
  VALIDATION_ERROR: "Los datos enviados son inválidos.",
  RATE_LIMITED:     "Demasiadas solicitudes. Intenta de nuevo en unos minutos.",
  AI_ERROR:         "El servicio de IA no está disponible. Intenta más tarde.",
  QUOTA_EXCEEDED:   "Has alcanzado tu límite mensual de generaciones.",
  CONFLICT:         "Ya existe un recurso con esos datos.",
  INTERNAL_ERROR:   "Error interno del servidor. Estamos trabajando en ello.",
}

// ─── Response helpers ────────────────────────────────────────────────────────

export function apiError(code: ApiErrorCode, detail?: string): NextResponse {
  return NextResponse.json(
    {
      error: {
        code,
        message: DEFAULT_MSG[code],
        ...(detail && process.env.NODE_ENV !== "production" ? { detail } : {}),
      },
    },
    { status: STATUS[code] }
  )
}

export const unauthorized    = ()             => apiError("UNAUTHORIZED")
export const forbidden       = ()             => apiError("FORBIDDEN")
export const notFound        = (d?: string)   => apiError("NOT_FOUND",        d)
export const validationError = (d?: string)   => apiError("VALIDATION_ERROR", d)
export const rateLimited     = ()             => apiError("RATE_LIMITED")
export const aiError         = (d?: string)   => apiError("AI_ERROR",         d)
export const quotaExceeded   = ()             => apiError("QUOTA_EXCEEDED")
export const conflict        = (d?: string)   => apiError("CONFLICT",         d)

export function internalError(err?: unknown): NextResponse {
  if (err) console.error("[API]", err instanceof Error ? err.message : err)
  return apiError("INTERNAL_ERROR")
}

// ─── Guard helpers ───────────────────────────────────────────────────────────

/** Throws a plain Error that API routes can catch and convert to a response. */
export class ApiException extends Error {
  constructor(
    public readonly code: ApiErrorCode,
    message?: string,
  ) {
    super(message ?? DEFAULT_MSG[code])
    this.name = "ApiException"
  }
  toResponse(): NextResponse {
    return apiError(this.code, this.message)
  }
}
