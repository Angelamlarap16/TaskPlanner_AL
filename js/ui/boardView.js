import { BOARD_COLUMNS } from '../config/taskConstants.js';
import { createTaskCard } from './taskCard.js';

/**
 * Vista del tablero de cuatro columnas, resumen de tareas, borradores inline y eventos delegados.
 */
export class BoardView {
    /**
     * @param {{
     *   taskService: object,
     *   boardElement: HTMLElement | null,
     *   summaryElement: HTMLElement | null,
     *   getColumnElement?: (id: string) => HTMLElement | null,
     *   onEditTask?: (task: object, triggerElement: HTMLElement) => void,
     *   onRequestDelete?: (task: object, triggerElement: HTMLElement) => void,
     *   notify?: (message: string, type?: 'success' | 'error') => void
     * }} options
     */
    constructor({
        taskService,
        boardElement,
        summaryElement,
        getColumnElement = id => document.getElementById(id),
        onEditTask,
        onRequestDelete,
        notify = () => {}
    }) {
        this.taskService = taskService;
        this.boardElement = boardElement;
        this.summaryElement = summaryElement;
        this.getColumnElement = getColumnElement;
        this.onEditTask = onEditTask;
        this.onRequestDelete = onRequestDelete;
        this.notify = notify;
        this.draftAssignees = new Map();
        this.cardErrors = new Map();

        this.bindEvents();
    }

    bindEvents() {
        if (!this.boardElement) return;

        // Conserva borradores de cuidador en otras tarjetas cuando el tablero se vuelve a renderizar.
        this.boardElement.addEventListener('input', event => {
            const input = event.target.closest('input[type="text"]');
            const tarjeta = input?.closest('[data-task-id]');
            if (!tarjeta) return;

            const taskId = Number(tarjeta.dataset.taskId);
            const task = this.taskService.getTaskById(taskId);
            if (task && input.value === task.asignadoA) {
                this.draftAssignees.delete(taskId);
            } else {
                this.draftAssignees.set(taskId, input.value);
            }

            this.cardErrors.delete(taskId);
            input.removeAttribute('aria-invalid');
            const errorEl = tarjeta.querySelector('.card-field-error');
            if (errorEl) errorEl.textContent = '';
        });

        this.boardElement.addEventListener('click', event => {
            const boton = event.target.closest('button');
            const tarjeta = boton?.closest('[data-task-id]');
            if (!tarjeta) return;

            const taskId = Number(tarjeta.dataset.taskId);
            if (boton.classList.contains('btn-completar')) {
                const res = this.taskService.updateTask(taskId, 'HECHO');
                if (res.ok) {
                    this.notify('Tarea marcada como terminada.', 'success');
                    this.render(taskId)?.querySelector('select')?.focus();
                } else {
                    this.notify(res.error, 'error');
                }
            } else if (boton.classList.contains('btn-guardar-responsable')) {
                const responsable = tarjeta.querySelector('input');
                const res = this.taskService.assignTask(taskId, responsable.value);
                if (res.ok) {
                    this.draftAssignees.delete(taskId);
                    this.cardErrors.delete(taskId);
                    responsable.value = res.task.asignadoA;
                    responsable.removeAttribute('aria-invalid');
                    const errorEl = tarjeta.querySelector('.card-field-error');
                    if (errorEl) errorEl.textContent = '';
                    this.notify('Responsable actualizado correctamente.', 'success');
                } else {
                    this.cardErrors.set(taskId, res.error);
                    responsable.setAttribute('aria-invalid', 'true');
                    const errorEl = tarjeta.querySelector('.card-field-error');
                    if (errorEl) errorEl.textContent = res.error;
                    this.notify(res.error, 'error');
                }
                responsable.focus();
            } else if (boton.classList.contains('btn-modificar')) {
                const task = this.taskService.getTaskById(taskId);
                if (task) {
                    this.onEditTask?.(task, boton);
                }
            } else if (boton.classList.contains('btn-eliminar')) {
                const task = this.taskService.getTaskById(taskId);
                if (task) {
                    this.onRequestDelete?.(task, boton);
                }
            }
        });
    }

    handleStatusChange(taskId, status) {
        const res = this.taskService.updateTask(taskId, status);
        if (res.ok) {
            this.notify('Estado de la tarea actualizado.', 'success');
            this.render(taskId)?.querySelector('select')?.focus();
        } else {
            this.notify(res.error, 'error');
            this.render(taskId)?.querySelector('select')?.focus();
        }
    }

    clearDraft(taskId) {
        this.draftAssignees.delete(taskId);
        this.cardErrors.delete(taskId);
    }

    /**
     * Elimina una tarea confirmada y recupera el foco en la siguiente tarjeta o elemento de respaldo.
     * @param {number} taskId
     * @param {HTMLElement | null} [fallbackFocusElement]
     * @returns {boolean}
     */
    deleteConfirmedTask(taskId, fallbackFocusElement = null) {
        const currentCard = this.boardElement?.querySelector(`[data-task-id="${taskId}"]`);
        const nextCard = currentCard?.nextElementSibling?.closest('[data-task-id]')
            || (currentCard?.previousElementSibling?.hasAttribute('data-task-id') ? currentCard.previousElementSibling : null);
        const nextTaskId = nextCard ? Number(nextCard.dataset.taskId) : null;

        const res = this.taskService.deleteTask(taskId);
        if (!res.ok) {
            this.notify(res.error, 'error');
            return false;
        }

        this.clearDraft(taskId);
        const targetCard = this.render(nextTaskId);
        const focusTarget = targetCard?.querySelector('select, button') || fallbackFocusElement;
        focusTarget?.focus();

        this.notify('Tarea eliminada correctamente.', 'success');
        return true;
    }

    render(selectedTaskId) {
        if (this.summaryElement) {
            const total = this.taskService.getAllTasks().length;
            this.summaryElement.textContent = total === 0
                ? 'No hay tareas registradas.'
                : 'Total de tareas: ' + total;
        }

        let selectedCard;
        for (const [estado, idColumna] of BOARD_COLUMNS) {
            const columna = this.getColumnElement(idColumna);
            if (!columna) continue;

            const tarjetas = this.taskService.getTasksWithStatus(estado).map(task => {
                const tarjeta = createTaskCard(task, {
                    onStatusChange: (id, status) => this.handleStatusChange(id, status),
                    draftAssignee: this.draftAssignees.get(task.id),
                    assigneeError: this.cardErrors.get(task.id)
                });
                if (task.id === selectedTaskId) {
                    selectedCard = tarjeta;
                }
                return tarjeta;
            });

            columna.replaceChildren(columna.firstElementChild, ...tarjetas);
        }

        return selectedCard;
    }
}
