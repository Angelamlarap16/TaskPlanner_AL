import { STORAGE_KEYS } from '../config/taskConstants.js';

/**
 * Repositorio de tareas respaldado por localStorage.
 * Conserva exactamente las claves y el esquema de datos existentes.
 */
export class LocalTaskRepository {
    /**
     * Carga las tareas y reconcilia el siguiente ID disponible.
     * @returns {{ tasks: Array<object>, currentId: number }}
     */
    load() {
        const tareasGuardadas = localStorage.getItem(STORAGE_KEYS.tareas);
        const idGuardado = localStorage.getItem(STORAGE_KEYS.currentId);
        let tasks = [];

        if (tareasGuardadas) {
            try {
                const tareasRecuperadas = JSON.parse(tareasGuardadas);
                if (Array.isArray(tareasRecuperadas)) {
                    tasks = tareasRecuperadas;
                }
            } catch {
                tasks = [];
            }
        }

        const mayorId = tasks.reduce((mayor, task) => Math.max(mayor, Number(task.id) || 0), 0);
        const siguienteIdGuardado = Number(idGuardado);
        const currentId = Number.isInteger(siguienteIdGuardado) && siguienteIdGuardado > mayorId
            ? siguienteIdGuardado
            : mayorId + 1;

        return { tasks, currentId };
    }

    /**
     * Persiste el arreglo completo de tareas y el siguiente ID.
     * @param {Array<object>} tasks
     * @param {number} currentId
     */
    save(tasks, currentId) {
        localStorage.setItem(STORAGE_KEYS.tareas, JSON.stringify(tasks));
        localStorage.setItem(STORAGE_KEYS.currentId, String(currentId));
    }
}
