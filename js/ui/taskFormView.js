import { validateTaskInput } from '../domain/taskValidation.js';

const VALIDATED_FIELDS = ['nombre', 'descripcion', 'asignado', 'fecha', 'estado'];

/**
 * Vista modal del formulario para crear y modificar tareas con errores inline,
 * conservación de datos y protección frente a envíos repetidos.
 */
export class TaskFormView {
    /**
     * @param {{
     *   modalElement?: HTMLDialogElement | null,
     *   titleElement?: HTMLElement | null,
     *   feedbackElement?: HTMLElement | null,
     *   formElement: HTMLFormElement | null,
     *   cancelButtonElement?: HTMLButtonElement | null,
     *   submitButtonElement?: HTMLButtonElement | null,
     *   taskService: object,
     *   onTaskSaved?: (info: { taskId: number, mode: 'create' | 'edit' }) => void
     * }} options
     */
    constructor({
        modalElement = null,
        titleElement = null,
        feedbackElement = null,
        priorityDotElement = null,
        formElement,
        cancelButtonElement = null,
        submitButtonElement = null,
        taskService,
        onTaskSaved
    }) {
        this.modalElement = modalElement;
        this.titleElement = titleElement;
        this.feedbackElement = feedbackElement;
        this.priorityDotElement = priorityDotElement;
        this.formElement = formElement;
        this.cancelButtonElement = cancelButtonElement;
        this.submitButtonElement = submitButtonElement;
        this.taskService = taskService;
        this.onTaskSaved = onTaskSaved;
        this.editingTaskId = null;
        this.lastTriggerElement = null;
        this.isSubmitting = false;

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

        // Limpia el error del campo cuando el usuario corrige su entrada.
        this.formElement.addEventListener('input', event => {
            const fieldName = event.target?.name;
            if (fieldName) this.clearFieldError(fieldName);
        });
        this.formElement.addEventListener('change', event => {
            const fieldName = event.target?.name;
            if (fieldName) this.clearFieldError(fieldName);
            if (fieldName === 'prioridad') {
                this.syncPriorityDot(event.target.value);
            }
        });

        this.formElement.addEventListener('submit', event => {
            event.preventDefault();
            if (this.isSubmitting) return;

            this.isSubmitting = true;
            if (this.submitButtonElement) {
                this.submitButtonElement.disabled = true;
            }

            try {
                this.clearModalFeedback();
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
                    this.renderFieldErrors(validation.errors);
                    if (validation.firstInvalidField) {
                        this.formElement.elements[validation.firstInvalidField]?.focus();
                    }
                    return;
                }

                this.clearAllFieldErrors();
                const isEdit = this.editingTaskId !== null;
                const result = isEdit
                    ? this.taskService.editTask(this.editingTaskId, tarea)
                    : this.taskService.addTask(tarea);

                if (!result.ok) {
                    // Conserva los valores ingresados y no anuncia éxito si falla la persistencia.
                    this.showModalFeedback(result.error || 'No se pudo guardar la tarea.');
                    return;
                }

                this.onTaskSaved?.({
                    taskId: result.task.id,
                    mode: isEdit ? 'edit' : 'create'
                });
                this.formElement.reset();
                this.close(false);
            } finally {
                this.isSubmitting = false;
                if (this.submitButtonElement) {
                    this.submitButtonElement.disabled = false;
                }
            }
        });
    }

    renderFieldErrors(errors) {
        for (const field of VALIDATED_FIELDS) {
            const message = errors[field] ?? '';
            const control = this.formElement?.elements[field];
            const errorEl = document.getElementById(`error-${field}`);

            if (errorEl) errorEl.textContent = message;
            if (control) {
                if (message) {
                    control.setAttribute('aria-invalid', 'true');
                } else {
                    control.removeAttribute('aria-invalid');
                }
            }
        }
    }

    clearFieldError(field) {
        const control = this.formElement?.elements[field];
        const errorEl = document.getElementById(`error-${field}`);
        if (errorEl) errorEl.textContent = '';
        if (control) control.removeAttribute('aria-invalid');
    }

    clearAllFieldErrors() {
        for (const field of VALIDATED_FIELDS) {
            this.clearFieldError(field);
        }
    }

    showModalFeedback(message) {
        if (!this.feedbackElement) return;
        this.feedbackElement.textContent = message;
        this.feedbackElement.hidden = false;
    }

    clearModalFeedback() {
        if (!this.feedbackElement) return;
        this.feedbackElement.textContent = '';
        this.feedbackElement.hidden = true;
    }

    syncPriorityDot(priority) {
        if (this.priorityDotElement) {
            this.priorityDotElement.dataset.prioridad = priority || 'baja';
        }
    }

    openForCreate(triggerElement = null) {
        if (!this.formElement) return;

        this.editingTaskId = null;
        this.lastTriggerElement = triggerElement;
        if (this.titleElement) {
            this.titleElement.textContent = 'Nueva tarea';
        }
        if (this.submitButtonElement) {
            this.submitButtonElement.textContent = 'Asignar tarea';
        }
        this.formElement.reset();
        this.syncPriorityDot(this.formElement.elements.prioridad?.value);
        this.clearAllFieldErrors();
        this.clearModalFeedback();
        this.openModal();
    }

    openForEdit(task, triggerElement = null) {
        if (!task || !this.formElement) return;

        this.editingTaskId = task.id;
        this.lastTriggerElement = triggerElement;
        if (this.titleElement) {
            this.titleElement.textContent = 'Modificar tarea';
        }
        if (this.submitButtonElement) {
            this.submitButtonElement.textContent = 'Guardar cambios';
        }

        this.clearAllFieldErrors();
        this.clearModalFeedback();

        const { elements } = this.formElement;
        elements.nombre.value = task.nombre ?? '';
        elements.descripcion.value = task.descripcion ?? '';
        elements.asignado.value = task.asignadoA ?? '';
        elements.categoria.value = task.categoria ?? 'Otro';
        elements.fecha.value = task.fechaDeEntrega ?? '';
        elements.estado.value = task.estado ?? '';
        elements.prioridad.value = task.prioridad ?? 'baja';
        this.syncPriorityDot(elements.prioridad.value);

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
        this.clearAllFieldErrors();
        this.clearModalFeedback();

        if (restoreFocus && this.lastTriggerElement?.isConnected) {
            this.lastTriggerElement.focus();
        }
        this.lastTriggerElement = null;
    }
}
