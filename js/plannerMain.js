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
const deleteDialog = document.getElementById('modal-confirmar-eliminacion');
const deleteMessage = document.getElementById('modal-eliminar-mensaje');
const cancelDeleteButton = document.getElementById('btn-cancelar-eliminar');
const confirmDeleteButton = document.getElementById('btn-confirmar-eliminar');

let pendingDeleteTaskId = null;
let deleteTriggerElement = null;
let taskFormView;
let boardView;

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
    onEditTask: (task, triggerElement) => taskFormView?.openForEdit(task, triggerElement),
    onRequestDelete: (task, triggerElement) => {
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
    formElement: document.getElementById('formulario-tarea'),
    cancelButtonElement: document.getElementById('btn-cancelar-tarea'),
    submitButtonElement: document.getElementById('btn-guardar-tarea'),
    taskService,
    onTaskSaved: ({ taskId, mode }) => {
        if (mode === 'edit') {
            boardView.clearDraft(taskId);
            showFeedback('Tarea modificada correctamente.', 'success');
        } else {
            showFeedback('Tarea creada correctamente.', 'success');
        }
        boardView.render(taskId)?.querySelector('select')?.focus();
    }
});

newTaskButton?.addEventListener('click', () => {
    taskFormView.openForCreate(newTaskButton);
});

boardView.render();
