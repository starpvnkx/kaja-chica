import type { DomainErrorCode } from '@/domain/errors';

const domainErrors: Record<DomainErrorCode, string> = {
  INVALID_AMOUNT: 'Escribe un monto válido.',
};

export const es = {
  app: {
    brandName: 'kaja chica',
    brandDot: '.',
    tagline: 'Tu dinero, dividido en bolsillos.',
  },
  database: {
    migrating: 'Preparando tu espacio...',
    migrationErrorTitle: 'No pudimos preparar la base de datos',
    migrationErrorDescription:
      'Ocurrió un problema al iniciar el almacenamiento local. Intenta abrir la app nuevamente.',
  },
  errors: {
    unexpectedTitle: 'Algo salió mal',
    unexpectedDescription:
      'Ocurrió un error inesperado. Puedes intentar cargar la pantalla de nuevo.',
    retryAction: 'Reintentar',
  },
  ui: {
    loadingLabel: 'Cargando',
    progress: {
      defaultLabel: 'Progreso del presupuesto',
    },
    numPad: {
      decimalLabel: 'Punto decimal',
      backspaceLabel: 'Borrar último dígito',
      backspaceHint: 'Mantén presionado para borrar todo el monto',
    },
  },
  domainErrors,
} as const;
