import { BOARD_COLUMNS, VALIDATION_MESSAGES } from '../config/taskConstants.js';
import { createTaskCard } from './taskCard.js';

/**
 * Vista del tablero de cuatro columnas, resumen de tareas y eventos delegados.
 */
export class BoardView {
    /**
     * @param {{
     *   taskService: object,
     *   boardElement: HTMLElement | null,
     *   summaryElement: HTMLElement | null,
     *   getColumnElement?: (id: string) => HTMLElement | null,
     *   onEditTask?: (task: object, triggerElement: HTMLElement) => void,
     *   notify?: (message: string) => void
     * }} options
     */
    constructor({
        taskService,
        boardElement,
        summaryElement,
        getColumnElement = id => document.getElementById(id),
        onEditTask,
        notify = message => alert(message)
    }) {
        this.taskService = taskService;
        this.boardElement = boardElement;
        this.summaryElement = summaryElement;
        this.getColumnElement = getColumnElement;
        this.onEditTask = onEditTask;
        this.notify = notify;

        this.bindEvents();
    }

    bindEvents() {
        if (!this.boardElement) return;

        this.boardElement.addEventListener('click', event => {
            const boton = event.target.closest('button');
            const tarjeta = boton?.closest('[data-task-id]');
            if (!tarjeta) return;

            const taskId = Number(tarjeta.dataset.taskId);
            if (boton.classList.contains('btn-completar')) {
                if (this.taskService.updateTask(taskId, 'HECHO')) {
                    this.render(taskId)?.querySelector('select')?.focus();
                }
            } else if (boton.classList.contains('btn-guardar-responsable')) {
                const responsable = tarjeta.querySelector('input');
                if (this.taskService.assignTask(taskId, responsable.value)) {
                    responsable.value = this.taskService.getTaskById(taskId).asignadoA;
                } else {
                    this.notify(VALIDATION_MESSAGES.asignadoA);
                }
                responsable.focus();
            } else if (boton.classList.contains('btn-modificar')) {
                const task = this.taskService.getTaskById(taskId);
                if (task) {
                    this.onEditTask?.(task, boton);
                }
            } else if (boton.classList.contains('btn-eliminar')) {
                this.taskService.deleteTask(taskId);
                this.render();
            }
        });
    }

    handleStatusChange(taskId, status) {
        if (this.taskService.updateTask(taskId, status)) {
            this.render(taskId)?.querySelector('select')?.focus();
        }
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
                    onStatusChange: (id, status) => this.handleStatusChange(id, status)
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
