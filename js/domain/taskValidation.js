import { BOARD_COLUMNS, VALIDATION_MESSAGES } from '../config/taskConstants.js';

/**
 * Valida que el responsable sea una cadena de más de 8 caracteres útiles.
 * @param {unknown} asignadoA
 * @returns {boolean}
 */
export function validarResponsable(asignadoA) {
    return typeof asignadoA === 'string' && asignadoA.trim().length > 8;
}

/**
 * Valida todos los campos de entrada de una tarea sin acoplarse al DOM ni a alert().
 * Conserva las reglas de longitud y obligatoriedad existentes.
 * @param {{ nombre?: unknown, descripcion?: unknown, asignadoA?: unknown, fechaDeEntrega?: unknown, estado?: unknown }} task
 * @returns {{ valid: boolean, errors: Record<string, string>, firstInvalidField?: string, message?: string }}
 */
export function validateTaskInput(task) {
    const errors = {};
    const nombre = typeof task?.nombre === 'string' ? task.nombre : '';
    const descripcion = typeof task?.descripcion === 'string' ? task.descripcion : '';

    if (nombre.trim().length <= 8) {
        errors.nombre = VALIDATION_MESSAGES.nombre;
    }
    if (descripcion.trim().length <= 15) {
        errors.descripcion = VALIDATION_MESSAGES.descripcion;
    }
    if (!validarResponsable(task?.asignadoA)) {
        errors.asignado = VALIDATION_MESSAGES.asignadoA;
    }
    if (!task?.fechaDeEntrega) {
        errors.fecha = VALIDATION_MESSAGES.fechaDeEntrega;
    }
    if (!BOARD_COLUMNS.has(task?.estado)) {
        errors.estado = VALIDATION_MESSAGES.estado;
    }

    const firstInvalidField = Object.keys(errors)[0];
    return {
        valid: !firstInvalidField,
        errors,
        firstInvalidField,
        message: firstInvalidField ? errors[firstInvalidField] : undefined
    };
}
