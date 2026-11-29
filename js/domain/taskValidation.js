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
 * Valida los campos de entrada de una tarea sin acoplarse al DOM ni a alert().
 * @param {{ nombre?: unknown, descripcion?: unknown, asignadoA?: unknown, fechaDeEntrega?: unknown, estado?: unknown }} task
 * @returns {{ valid: boolean, message?: string }}
 */
export function validateTaskInput(task) {
    const nombre = typeof task?.nombre === 'string' ? task.nombre : '';
    const descripcion = typeof task?.descripcion === 'string' ? task.descripcion : '';

    if (nombre.trim().length <= 8) {
        return { valid: false, message: VALIDATION_MESSAGES.nombre };
    }
    if (descripcion.trim().length <= 15) {
        return { valid: false, message: VALIDATION_MESSAGES.descripcion };
    }
    if (!validarResponsable(task?.asignadoA)) {
        return { valid: false, message: VALIDATION_MESSAGES.asignadoA };
    }
    if (!task?.fechaDeEntrega) {
        return { valid: false, message: VALIDATION_MESSAGES.fechaDeEntrega };
    }
    if (!BOARD_COLUMNS.has(task?.estado)) {
        return { valid: false, message: VALIDATION_MESSAGES.estado };
    }

    return { valid: true };
}
