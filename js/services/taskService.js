import { BOARD_COLUMNS, VALIDATION_MESSAGES } from '../config/taskConstants.js';
import { validarResponsable } from '../domain/taskValidation.js';

/**
 * Servicio de dominio para gestionar tareas en memoria y sincronizarlas
 * mediante un repositorio inyectado.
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
    }

    load() {
        const { tasks, currentId } = this.repository.load();
        this.tasks = Array.isArray(tasks) ? tasks : [];
        this.currentId = currentId;
    }

    save() {
        this.repository.save(this.tasks, this.currentId);
    }

    getAllTasks() {
        // La copia evita que la interfaz agregue o quite elementos del arreglo interno.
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
        const newTask = { ...task, id: this.currentId++ };
        this.tasks.push(newTask);
        this.save();
        return newTask;
    }

    deleteTask(taskId) {
        this.tasks = this.tasks.filter(task => task.id !== taskId);
        this.save();
    }

    updateTask(taskId, status) {
        const task = this.getTaskById(taskId);
        if (!task || !BOARD_COLUMNS.has(status)) return false;

        task.estado = status;
        this.save();
        return true;
    }

    assignTask(taskId, assignee) {
        const task = this.getTaskById(taskId);
        if (!task || !validarResponsable(assignee)) return false;

        task.asignadoA = assignee.trim();
        this.save();
        return true;
    }

    /**
     * Actualiza los campos editables de una tarea existente sin duplicarla ni cambiar su ID.
     * @param {number} taskId
     * @param {{ nombre: string, descripcion: string, asignadoA: string, fechaDeEntrega: string, estado: string, prioridad: string, categoria: string }} updatedTask
     * @returns {boolean}
     */
    editTask(taskId, updatedTask) {
        const task = this.getTaskById(taskId);
        if (!task || !BOARD_COLUMNS.has(updatedTask?.estado)) return false;

        task.nombre = updatedTask.nombre;
        task.descripcion = updatedTask.descripcion;
        task.asignadoA = updatedTask.asignadoA;
        task.fechaDeEntrega = updatedTask.fechaDeEntrega;
        task.estado = updatedTask.estado;
        task.prioridad = updatedTask.prioridad;
        task.categoria = updatedTask.categoria;
        this.save();
        return true;
    }
}
