import type { DomainErrorCode } from '@/domain/errors';
import type { PocketColorToken, PocketIconId } from '@/domain/schemas';

const domainErrors: Record<DomainErrorCode, string> = {
  INVALID_AMOUNT: 'Escribe un monto válido.',
  AMOUNT_MUST_BE_POSITIVE: 'Escribe un monto mayor a 0.',
  INVALID_POCKET_NAME: 'Escribe un nombre para el bolsillo (máx. 40 caracteres).',
  INVALID_BUDGET: 'Escribe un presupuesto válido mayor o igual a 0.',
  INVALID_DATE: 'Selecciona una fecha válida.',
  POCKET_NOT_FOUND: 'No encontramos ese bolsillo.',
  TRANSACTION_NOT_FOUND: 'No encontramos ese movimiento.',
};

const pocketIcons: Record<PocketIconId, string> = {
  utensils: 'Comida',
  bus: 'Transporte',
  sparkles: 'Ocio',
  'piggy-bank': 'Ahorro',
  home: 'Hogar',
  'shopping-bag': 'Compras',
  heart: 'Salud',
  coffee: 'Café',
  smartphone: 'Servicios',
  zap: 'Energía',
  gift: 'Regalos',
  briefcase: 'Trabajo',
};

const pocketColors: Record<PocketColorToken, string> = {
  lime: 'Lima',
  royal: 'Azul',
  coral: 'Coral',
  white: 'Blanco',
};

export const es = {
  app: {
    brandName: 'kaja chica',
    brandDot: '.',
    tagline: 'Tu dinero, dividido en bolsillos.',
  },
  tabs: {
    home: 'Inicio',
    stats: 'Estadísticas',
    settings: 'Ajustes',
  },
  dates: {
    today: 'Hoy',
    yesterday: 'Ayer',
    previousDayA11y: 'Día anterior',
    nextDayA11y: 'Día siguiente',
  },
  home: {
    heroLabel: 'Presupuesto disponible',
    heroSpentOf: (spent: string, budget: string) => `Gastado ${spent} de ${budget}`,
    pocketsSectionTitle: 'Tus bolsillos',
    addPocketButton: 'Nuevo bolsillo',
    addPocketA11y: 'Crear un nuevo bolsillo',
    recordExpenseButton: 'Registrar gasto',
    exceededBannerSingular: '1 bolsillo superó su presupuesto este mes.',
    exceededBannerPlural: (count: number) =>
      `${count} bolsillos superaron su presupuesto este mes.`,
    emptyTitle: 'Crea tu primer bolsillo',
    emptyDescription:
      'Divide tu dinero en categorías como Comida, Transporte o Ahorro para saber siempre cuánto te queda.',
    emptyAction: 'Crear bolsillo',
  },
  pockets: {
    periodMonthly: 'Mensual',
    periodWeekly: 'Semanal',
    remaining: (amount: string) => `Te quedan ${amount}`,
    exceededBy: (amount: string) => `Excedido por ${amount}`,
    spentOfBudget: (spent: string, budget: string) => `${spent} / ${budget}`,
    newTitle: 'Nuevo bolsillo',
    editTitle: 'Editar bolsillo',
    closeA11y: 'Cerrar',
    backA11y: 'Volver',
    editA11y: 'Editar bolsillo',
    nameLabel: 'Nombre',
    namePlaceholder: 'Ej. Comida, Transporte, Ahorro',
    budgetLabel: 'Presupuesto (C$)',
    budgetPlaceholder: '0.00',
    periodLabel: 'Periodo',
    iconLabel: 'Ícono',
    colorLabel: 'Color',
    createSubmit: 'Crear bolsillo',
    saveSubmit: 'Guardar cambios',
    archiveAction: 'Archivar bolsillo',
    deleteAction: 'Eliminar bolsillo',
    archiveConfirmTitle: '¿Archivar este bolsillo?',
    archiveConfirmMessage:
      'Desaparecerá de Inicio, pero sus movimientos se conservarán en tus estadísticas.',
    deleteConfirmTitle: '¿Eliminar este bolsillo?',
    deleteConfirmMessage: 'Esta acción ocultará el bolsillo de tu lista.',
    cancelAction: 'Cancelar',
    confirmArchive: 'Archivar',
    confirmDelete: 'Eliminar',
    detailTitleFallback: 'Bolsillo',
    detailRemainingLabel: 'Disponible del presupuesto',
    detailExceededLabel: 'Excedido del presupuesto',
    detailBudgetLabel: 'Presupuesto',
    detailSpentLabel: 'Gastado este mes',
    detailHistoryTitle: 'Movimientos recientes',
    detailHistoryEmpty: 'Aún no hay movimientos en este bolsillo.',
    notFoundTitle: 'Bolsillo no encontrado',
    notFoundDescription: 'Es posible que haya sido eliminado.',
    backHomeAction: 'Volver a Inicio',
    icons: pocketIcons,
    colors: pocketColors,
  },
  expenses: {
    newTitle: 'Registrar gasto',
    editTitle: 'Editar movimiento',
    pocketLabel: 'Bolsillo',
    notePlaceholder: 'Nota opcional (ej. Almuerzo, Uber...)',
    noteA11y: 'Nota del movimiento',
    dateLabel: 'Fecha',
    saveCreate: 'Guardar gasto',
    saveEdit: 'Guardar cambios',
    deleteAction: 'Eliminar movimiento',
    deleteConfirmTitle: '¿Eliminar este movimiento?',
    deleteConfirmMessage: 'El saldo del bolsillo y tu total se recalcularán al instante.',
    confirmDelete: 'Eliminar',
    noPocketsMessage: 'Primero crea un bolsillo para poder registrar gastos.',
    selectPocketError: 'Elige un bolsillo para guardar el gasto.',
    defaultExpenseLabel: 'Gasto',
    defaultIncomeLabel: 'Ingreso',
    defaultTransferLabel: 'Transferencia',
  },
  placeholders: {
    statsTitle: 'Estadísticas',
    statsDescription: 'Aquí verás tus gráficas de gasto por bolsillo y evolución mensual en M3.',
    settingsTitle: 'Ajustes',
    settingsDescription:
      'Moneda actual: Córdobas nicaragüenses (C$ · NIO). Más ajustes próximamente.',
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
