import { validateTaskInput } from '../domain/taskValidation.js';

/**
 * Vista modal del formulario para crear y modificar tareas.
 */
export class TaskFormView {
    /**
     * @param {{
     *   modalElement?: HTMLDialogElement | null,
     *   titleElement?: HTMLElement | null,
     *   formElement: HTMLFormElement | null,
     *   cancelButtonElement?: HTMLButtonElement | null,
     *   taskService: object,
     *   onTaskCreated?: (taskId: number) => void,
     *   notify?: (message: string) => void
     * }} options
     */
    constructor({
        modalElement = null,
        titleElement = null,
        formElement,
        cancelButtonElement = null,
        taskService,
        onTaskCreated,
        notify = message => alert(message)
    }) {
        this.modalElement = modalElement;
        this.titleElement = titleElement;
        this.formElement = formElement;
        this.cancelButtonElement = cancelButtonElement;
        this.taskService = taskService;
        this.onTaskCreated = onTaskCreated;
        this.notify = notify;
        this.editingTaskId = null;
        this.lastTriggerElement = null;

        this.bindEvents();
    }

    bindEvents() {
        if (this.cancelButtonElement) {
            this.cancelButtonElement.addEventListener('click', () => {
                this.close(true);
            });
        }

        if (this.modalElement) {
            this.modalElement.addEventListener('cancel', event => {
                event.preventDefault();
                this.close(true);
            });
        }

        if (!this.formElement) return;

        this.formElement.addEventListener('submit', event => {
            event.preventDefault();

            const datos = new FormData(this.formElement);
            const tarea = {
                nombre: String(datos.get('nombre') ?? '').trim(),
                descripcion: String(datos.get('descripcion') ?? '').trim(),
                asignadoA: String(datos.get('asignado') ?? '').trim(),
                fechaDeEntrega: datos.get('fecha'),
                estado: datos.get('estado'),
                prioridad: datos.get('prioridad'),
                categoria: datos.get('categoria')
            };

            const validation = validateTaskInput(tarea);
            if (!validation.valid) {
                // Mantiene el modal abierto conservando los valores ingresados.
                this.notify(validation.message);
                return;
            }

            let savedTaskId;
            if (this.editingTaskId !== null) {
                savedTaskId = this.editingTaskId;
                this.taskService.editTask(savedTaskId, tarea);
            } else {
                const createdTask = this.taskService.addTask(tarea);
                savedTaskId = createdTask.id;
            }

            this.onTaskCreated?.(savedTaskId);
            this.formElement.reset();
            this.close(false);
        });
    }

    openForCreate(triggerElement = null) {
        if (!this.formElement) return;

        this.editingTaskId = null;
        this.lastTriggerElement = triggerElement;
        if (this.titleElement) {
            this.titleElement.textContent = 'Nueva tarea';
        }
        this.formElement.reset();
        this.openModal();
    }

    openForEdit(task, triggerElement = null) {
        if (!task || !this.formElement) return;

        this.editingTaskId = task.id;
        this.lastTriggerElement = triggerElement;
        if (this.titleElement) {
            this.titleElement.textContent = 'Modificar tarea';
        }

        const { elements } = this.formElement;
        elements.nombre.value = task.nombre ?? '';
        elements.descripcion.value = task.descripcion ?? '';
        elements.asignado.value = task.asignadoA ?? '';
        elements.categoria.value = task.categoria ?? 'Medico';
        elements.fecha.value = task.fechaDeEntrega ?? '';
        elements.estado.value = task.estado ?? '';
        elements.prioridad.value = task.prioridad ?? 'baja';

        this.openModal();
    }

    openModal() {
        if (this.modalElement?.showModal && !this.modalElement.open) {
            this.modalElement.showModal();
        }
        this.formElement?.elements?.nombre?.focus();
    }

    close(restoreFocus = true) {
        if (this.modalElement?.open && this.modalElement.close) {
            this.modalElement.close();
        }
        this.editingTaskId = null;

        if (restoreFocus && this.lastTriggerElement?.isConnected) {
            this.lastTriggerElement.focus();
        }
        this.lastTriggerElement = null;
    }
}
