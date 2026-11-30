/**
 * Constantes de dominio, almacenamiento y etiquetas de Pet Task Planner.
 * Centraliza los valores compartidos entre validación, almacenamiento y UI.
 */

export const STORAGE_KEYS = Object.freeze({
    tareas: 'petTaskPlanner.tasks',
    currentId: 'petTaskPlanner.currentId'
});

// Cada estado válido tiene una columna en el tablero.
export const BOARD_COLUMNS = new Map([
    ['POR HACER', 'col-planificacion'],
    ['EN PROCESO', 'col-proceso'],
    ['REVISIÓN', 'col-revision'],
    ['HECHO', 'col-terminado']
]);

// Etiquetas visibles para los cuatro estados válidos del tablero.
export const STATUS_LABELS = new Map([
    ['POR HACER', 'En planificación'],
    ['EN PROCESO', 'En proceso'],
    ['REVISIÓN', 'En revisión'],
    ['HECHO', 'Terminado']
]);

// Etiquetas visibles para las categorías de tareas.
export const CATEGORY_LABELS = new Map([
    ['Medico', 'Control Médico'],
    ['Medicinas', 'Medicinas'],
    ['Alimentacion', 'Alimentación'],
    ['Paseo', 'Paseos / Rutina'],
    ['Higiene', 'Higiene'],
    ['Otro', 'Otro']
]);

// Etiquetas visibles para las prioridades de tareas.
export const PRIORITY_LABELS = new Map([
    ['baja', 'Baja'],
    ['media', 'Media'],
    ['alta', 'Alta']
]);

export const VALIDATION_MESSAGES = Object.freeze({
    nombre: 'El nombre de la tarea debe ser mayor a 8 caracteres.',
    descripcion: 'La descripción debe superar los 15 caracteres.',
    asignadoA: 'El nombre del responsable debe ser mayor a 8 caracteres.',
    fechaDeEntrega: 'Es obligatorio seleccionar una fecha de entrega.',
    estado: 'Selecciona un estado válido.',
    estadoInvalido: 'El estado de la tarea no es válido.'
});
