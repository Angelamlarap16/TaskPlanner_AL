import { STORAGE_KEYS } from '../config/taskConstants.js';

/**
 * Repositorio de tareas respaldado por localStorage.
 * Conserva las claves y el esquema existentes, manejando errores sin destruir datos irrecuperables.
 */
export class LocalTaskRepository {
    /**
     * Carga las tareas y reconcilia el siguiente ID disponible.
     * @returns {{ tasks: Array<object>, currentId: number, loadError: string | null, hasUnrecoverableData: boolean }}
     */
    load() {
        let tareasGuardadas = null;
        let idGuardado = null;

        try {
            tareasGuardadas = localStorage.getItem(STORAGE_KEYS.tareas);
            idGuardado = localStorage.getItem(STORAGE_KEYS.currentId);
        } catch {
            return {
                tasks: [],
                currentId: 1,
                loadError: 'No se pudo acceder a localStorage para leer las tareas guardadas.',
                hasUnrecoverableData: true
            };
        }

        let tasks = [];
        if (tareasGuardadas !== null && tareasGuardadas !== '') {
            try {
                const tareasRecuperadas = JSON.parse(tareasGuardadas);
                if (!Array.isArray(tareasRecuperadas)) {
                    return {
                        tasks: [],
                        currentId: 1,
                        loadError: 'Los datos guardados en localStorage no tienen un formato válido y se conservaron sin cambios.',
                        hasUnrecoverableData: true
                    };
                }
                tasks = tareasRecuperadas;
            } catch {
                return {
                    tasks: [],
                    currentId: 1,
                    loadError: 'No se pudieron leer los datos guardados en localStorage; el contenido original se conservó sin cambios.',
                    hasUnrecoverableData: true
                };
            }
        }

        const mayorId = tasks.reduce((mayor, task) => Math.max(mayor, Number(task?.id) || 0), 0);
        const siguienteIdGuardado = Number(idGuardado);
        const currentId = Number.isInteger(siguienteIdGuardado) && siguienteIdGuardado > mayorId
            ? siguienteIdGuardado
            : mayorId + 1;

        return {
            tasks,
            currentId,
            loadError: null,
            hasUnrecoverableData: false
        };
    }

    /**
     * Persiste el arreglo completo de tareas y el siguiente ID.
     * @param {Array<object>} tasks
     * @param {number} currentId
     * @returns {{ ok: boolean, error?: string }}
     */
    save(tasks, currentId) {
        try {
            localStorage.setItem(STORAGE_KEYS.tareas, JSON.stringify(tasks));
            localStorage.setItem(STORAGE_KEYS.currentId, String(currentId));
            return { ok: true };
        } catch {
            return {
                ok: false,
                error: 'No se pudieron guardar los cambios en localStorage. Verifica el espacio disponible o los permisos del navegador.'
            };
        }
    }
}
