import { BOARD_COLUMNS } from '../config/taskConstants.js';
import { createTaskCard } from './taskCard.js';

/**
 * Vista del tablero de cuatro columnas, resumen de tareas y apertura de revisión.
 */
export class BoardView {
    /**
     * @param {{
     *   taskService: object,
     *   boardElement: HTMLElement | null,
     *   summaryElement: HTMLElement | null,
     *   getColumnElement?: (id: string) => HTMLElement | null,
     *   onInspectTask?: (task: object, triggerElement: HTMLElement) => void,
     *   notify?: (message: string, type?: 'success' | 'error') => void
     * }} options
     */
    constructor({
        taskService,
        boardElement,
        summaryElement,
        getColumnElement = id => document.getElementById(id),
        onInspectTask,
        notify = () => {}
    }) {
        this.taskService = taskService;
        this.boardElement = boardElement;
        this.summaryElement = summaryElement;
        this.getColumnElement = getColumnElement;
        this.onInspectTask = onInspectTask;
        this.notify = notify;

        this.bindEvents();
    }

    bindEvents() {
        if (!this.boardElement) return;

        this.boardElement.addEventListener('click', event => {
            const trigger = event.target.closest('.task-card-trigger');
            const tarjeta = trigger?.closest('[data-task-id]');
            if (!tarjeta) return;

            const taskId = Number(tarjeta.dataset.taskId);
            const task = this.taskService.getTaskById(taskId);
            if (task) {
                this.onInspectTask?.(task, trigger);
            }
        });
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

        const targetCard = this.render(nextTaskId);
        const focusTarget = targetCard?.querySelector('.task-card-trigger') || fallbackFocusElement;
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
                const tarjeta = createTaskCard(task);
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
