import { validateTaskInput } from '../domain/taskValidation.js';

/**
 * Vista del formulario de creación de tareas.
 */
export class TaskFormView {
    /**
     * @param {{
     *   formElement: HTMLFormElement | null,
     *   taskService: object,
     *   onTaskCreated?: () => void,
     *   notify?: (message: string) => void
     * }} options
     */
    constructor({
        formElement,
        taskService,
        onTaskCreated,
        notify = message => alert(message)
    }) {
        this.formElement = formElement;
        this.taskService = taskService;
        this.onTaskCreated = onTaskCreated;
        this.notify = notify;

        this.bindEvents();
    }

    bindEvents() {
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
                this.notify(validation.message);
                return;
            }

            this.taskService.addTask(tarea);
            this.onTaskCreated?.();
            this.formElement.reset();
        });
    }
}
