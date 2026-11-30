import { BOARD_COLUMNS, VALIDATION_MESSAGES } from '../config/taskConstants.js';
import { validarResponsable } from '../domain/taskValidation.js';

/**
 * Servicio de dominio para gestionar tareas en memoria y sincronizarlas
 * mediante un repositorio inyectado, revirtiendo cambios si falla la persistencia.
 */
export class TaskService {
    /**
     * @param {{ load: Function, save: Function }} repository
     */
    constructor(repository) {
        if (!repository) {
            throw new TypeError('Se requiere un repositorio de tareas.');
        }
        this.repository = repository;
        this.tasks = [];
        this.currentId = 1;
        this.hasUnrecoverableData = false;
        this.loadError = null;
    }

    load() {
        const result = this.repository.load();
        this.tasks = Array.isArray(result?.tasks) ? result.tasks : [];
        this.currentId = result?.currentId ?? 1;
        this.hasUnrecoverableData = Boolean(result?.hasUnrecoverableData);
        this.loadError = result?.loadError ?? null;
        return {
            ok: !this.hasUnrecoverableData,
            error: this.loadError
        };
    }

    save() {
        if (this.hasUnrecoverableData) {
            return {
                ok: false,
                error: this.loadError || 'No se pueden guardar cambios porque hay datos previos en localStorage que no pudieron recuperarse.'
            };
        }
        return this.repository.save(this.tasks, this.currentId);
    }

    getAllTasks() {
        return [...this.tasks];
    }

    getTasksWithStatus(status) {
        return this.tasks.filter(task => task.estado === status);
    }

    getTaskById(taskId) {
        return this.tasks.find(task => task.id === taskId);
    }

    addTask(task) {
        if (!BOARD_COLUMNS.has(task?.estado)) {
            throw new RangeError(VALIDATION_MESSAGES.estadoInvalido);
        }
        const prevCurrentId = this.currentId;
        const newTask = { ...task, id: this.currentId++ };
        this.tasks.push(newTask);

        const result = this.save();
        if (!result.ok) {
            this.tasks.pop();
            this.currentId = prevCurrentId;
            return { ok: false, error: result.error };
        }
        return { ok: true, task: newTask };
    }

    deleteTask(taskId) {
        const prevTasks = [...this.tasks];
        const exists = prevTasks.some(task => task.id === taskId);
        if (!exists) {
            return { ok: false, error: 'La tarea ya no existe.' };
        }

        this.tasks = this.tasks.filter(task => task.id !== taskId);
        const result = this.save();
        if (!result.ok) {
            this.tasks = prevTasks;
            return { ok: false, error: result.error };
        }
        return { ok: true };
    }

    updateTask(taskId, status) {
        const task = this.getTaskById(taskId);
        if (!task || !BOARD_COLUMNS.has(status)) {
            return { ok: false, error: VALIDATION_MESSAGES.estadoInvalido };
        }

        const prevEstado = task.estado;
        task.estado = status;
        const result = this.save();
        if (!result.ok) {
            task.estado = prevEstado;
            return { ok: false, error: result.error };
        }
        return { ok: true, task };
    }

    assignTask(taskId, assignee) {
        const task = this.getTaskById(taskId);
        if (!task || !validarResponsable(assignee)) {
            return { ok: false, error: VALIDATION_MESSAGES.asignadoA };
        }

        const prevAssignee = task.asignadoA;
        task.asignadoA = assignee.trim();
        const result = this.save();
        if (!result.ok) {
            task.asignadoA = prevAssignee;
            return { ok: false, error: result.error };
        }
        return { ok: true, task };
    }

    /**
     * Actualiza los campos editables de una tarea existente sin duplicarla ni cambiar su ID.
     * @param {number} taskId
     * @param {{ nombre: string, descripcion: string, asignadoA: string, fechaDeEntrega: string, estado: string, prioridad: string, categoria: string }} updatedTask
     * @returns {{ ok: boolean, task?: object, error?: string }}
     */
    editTask(taskId, updatedTask) {
        const task = this.getTaskById(taskId);
        if (!task || !BOARD_COLUMNS.has(updatedTask?.estado)) {
            return { ok: false, error: VALIDATION_MESSAGES.estadoInvalido };
        }

        const snapshot = { ...task };
        task.nombre = updatedTask.nombre;
        task.descripcion = updatedTask.descripcion;
        task.asignadoA = updatedTask.asignadoA;
        task.fechaDeEntrega = updatedTask.fechaDeEntrega;
        task.estado = updatedTask.estado;
        task.prioridad = updatedTask.prioridad;
        task.categoria = updatedTask.categoria;

        const result = this.save();
        if (!result.ok) {
            Object.assign(task, snapshot);
            return { ok: false, error: result.error };
        }
        return { ok: true, task };
    }
}
