import { BOARD_COLUMNS, CATEGORY_LABELS, PRIORITY_LABELS, STATUS_LABELS } from './config/taskConstants.js';
import { LocalTaskRepository } from './storage/localTaskRepository.js';
import { TaskService } from './services/taskService.js';
import { BoardView } from './ui/boardView.js';
import { TaskFormView } from './ui/taskFormView.js';

const feedbackElement = document.getElementById('planner-feedback');

function showFeedback(message, type = 'success') {
    if (!feedbackElement) return;
    feedbackElement.textContent = message;
    feedbackElement.classList.remove('is-success', 'is-error');
    feedbackElement.classList.add(type === 'error' ? 'is-error' : 'is-success');
    feedbackElement.setAttribute('role', type === 'error' ? 'alert' : 'status');
    feedbackElement.hidden = false;
}

const repository = new LocalTaskRepository();
const taskService = new TaskService(repository);
const loadResult = taskService.load();

if (!loadResult.ok && loadResult.error) {
    showFeedback(loadResult.error, 'error');
}

const newTaskButton = document.getElementById('btn-nueva-tarea');

// Elementos del modal de revisión
const reviewDialog = document.getElementById('modal-revision-tarea');
const reviewFeedbackElement = document.getElementById('modal-review-feedback');
const cancelReviewButton = document.getElementById('btn-cancelar-revision');
const deleteReviewButton = document.getElementById('btn-eliminar-revision');
const editReviewButton = document.getElementById('btn-modificar-revision');
const reviewFields = {
    nombre: document.getElementById('revision-nombre'),
    descripcion: document.getElementById('revision-descripcion'),
    responsable: document.getElementById('revision-responsable'),
    categoria: document.getElementById('revision-categoria'),
    fecha: document.getElementById('revision-fecha'),
    estado: document.getElementById('revision-estado'),
    prioridad: document.getElementById('revision-prioridad'),
    prioridadDot: document.getElementById('revision-prioridad-dot')
};

// Elementos del modal de confirmación de eliminación
const deleteDialog = document.getElementById('modal-confirmar-eliminacion');
const deleteMessage = document.getElementById('modal-eliminar-mensaje');
const cancelDeleteButton = document.getElementById('btn-cancelar-eliminar');
const confirmDeleteButton = document.getElementById('btn-confirmar-eliminar');

let reviewingTask = null;
let reviewTriggerElement = null;
let pendingDeleteTaskId = null;
let deleteTriggerElement = null;
let taskFormView;
let boardView;

if (reviewFields.estado) {
    for (const estado of BOARD_COLUMNS.keys()) {
        reviewFields.estado.add(new Option(STATUS_LABELS.get(estado), estado));
    }
}

function showReviewFeedback(message, type = 'success') {
    if (!reviewFeedbackElement) return;
    reviewFeedbackElement.textContent = message;
    reviewFeedbackElement.classList.remove('is-success', 'is-error');
    reviewFeedbackElement.classList.add(type === 'error' ? 'is-error' : 'is-success');
    reviewFeedbackElement.setAttribute('role', type === 'error' ? 'alert' : 'status');
    reviewFeedbackElement.hidden = false;
}

function clearReviewFeedback() {
    if (!reviewFeedbackElement) return;
    reviewFeedbackElement.textContent = '';
    reviewFeedbackElement.classList.remove('is-success', 'is-error');
    reviewFeedbackElement.hidden = true;
}

function openReviewDialog(task, triggerElement) {
    reviewingTask = task;
    reviewTriggerElement = triggerElement;
    clearReviewFeedback();

    if (reviewFields.nombre) reviewFields.nombre.textContent = task.nombre ?? '';
    if (reviewFields.descripcion) reviewFields.descripcion.textContent = task.descripcion ?? '';
    if (reviewFields.responsable) reviewFields.responsable.textContent = task.asignadoA ?? '';
    if (reviewFields.categoria) {
        reviewFields.categoria.textContent = CATEGORY_LABELS.get(task.categoria) ?? task.categoria ?? '';
    }
    if (reviewFields.fecha) reviewFields.fecha.textContent = task.fechaDeEntrega ?? '';
    if (reviewFields.estado) {
        reviewFields.estado.value = task.estado ?? '';
    }
    if (reviewFields.prioridad) {
        reviewFields.prioridad.textContent = PRIORITY_LABELS.get(task.prioridad) ?? task.prioridad ?? '';
    }
    if (reviewFields.prioridadDot) {
        reviewFields.prioridadDot.dataset.prioridad = task.prioridad || 'baja';
    }

    if (reviewDialog?.showModal) {
        reviewDialog.showModal();
        cancelReviewButton?.focus();
    }
}

function closeReviewDialog(restoreFocus = true) {
    if (reviewDialog?.open) {
        reviewDialog.close();
    }
    reviewingTask = null;
    clearReviewFeedback();
    if (restoreFocus && reviewTriggerElement?.isConnected) {
        reviewTriggerElement.focus();
    }
    reviewTriggerElement = null;
}

function openDeleteDialog(task, triggerElement) {
    pendingDeleteTaskId = task.id;
    deleteTriggerElement = triggerElement;
    if (deleteMessage) {
        deleteMessage.textContent = `¿Seguro que deseas eliminar la tarea "${task.nombre}"?`;
    }
    if (deleteDialog?.showModal) {
        deleteDialog.showModal();
        cancelDeleteButton?.focus();
    }
}

function closeDeleteDialog(restoreFocus = true) {
    if (deleteDialog?.open) {
        deleteDialog.close();
    }
    pendingDeleteTaskId = null;
    if (restoreFocus && deleteTriggerElement?.isConnected) {
        deleteTriggerElement.focus();
    }
    deleteTriggerElement = null;
}

boardView = new BoardView({
    taskService,
    boardElement: document.querySelector('.tablero-trello'),
    summaryElement: document.getElementById('resumen-tareas'),
    notify: showFeedback,
    onInspectTask: (task, triggerElement) => openReviewDialog(task, triggerElement)
});

cancelReviewButton?.addEventListener('click', () => {
    closeReviewDialog(true);
});

reviewDialog?.addEventListener('cancel', event => {
    event.preventDefault();
    closeReviewDialog(true);
});

reviewFields.estado?.addEventListener('change', () => {
    if (!reviewingTask) return;

    const result = taskService.updateTask(reviewingTask.id, reviewFields.estado.value);
    if (result.ok) {
        reviewingTask = result.task;
        const movedCard = boardView.render(reviewingTask.id);
        reviewTriggerElement = movedCard?.querySelector('.task-card-trigger') ?? reviewTriggerElement;
        showReviewFeedback('Estado actualizado correctamente.', 'success');
    } else {
        reviewFields.estado.value = reviewingTask.estado;
        showReviewFeedback(result.error || 'No se pudo actualizar el estado.', 'error');
        reviewFields.estado.focus();
    }
});

editReviewButton?.addEventListener('click', () => {
    if (!reviewingTask) return;
    const taskToEdit = reviewingTask;
    const triggerEl = reviewTriggerElement;
    closeReviewDialog(false);
    taskFormView?.openForEdit(taskToEdit, triggerEl);
});

deleteReviewButton?.addEventListener('click', () => {
    if (!reviewingTask) return;
    const taskToDelete = reviewingTask;
    const triggerEl = reviewTriggerElement;
    closeReviewDialog(false);
    openDeleteDialog(taskToDelete, triggerEl);
});

cancelDeleteButton?.addEventListener('click', () => {
    closeDeleteDialog(true);
});

deleteDialog?.addEventListener('cancel', event => {
    event.preventDefault();
    closeDeleteDialog(true);
});

confirmDeleteButton?.addEventListener('click', () => {
    if (pendingDeleteTaskId === null) return;
    const taskIdToDelete = pendingDeleteTaskId;
    closeDeleteDialog(false);
    boardView.deleteConfirmedTask(taskIdToDelete, newTaskButton);
});

taskFormView = new TaskFormView({
    modalElement: document.getElementById('modal-tarea'),
    titleElement: document.getElementById('modal-tarea-titulo'),
    feedbackElement: document.getElementById('modal-form-feedback'),
    priorityDotElement: document.getElementById('form-priority-dot'),
    formElement: document.getElementById('formulario-tarea'),
    cancelButtonElement: document.getElementById('btn-cancelar-tarea'),
    submitButtonElement: document.getElementById('btn-guardar-tarea'),
    taskService,
    onTaskSaved: ({ taskId, mode }) => {
        if (mode === 'edit') {
            showFeedback('Tarea modificada correctamente.', 'success');
        } else {
            showFeedback('Tarea creada correctamente.', 'success');
        }
        boardView.render(taskId)?.querySelector('.task-card-trigger')?.focus();
    }
});

newTaskButton?.addEventListener('click', () => {
    taskFormView.openForCreate(newTaskButton);
});

boardView.render();
