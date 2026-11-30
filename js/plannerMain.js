import { LocalTaskRepository } from './storage/localTaskRepository.js';
import { TaskService } from './services/taskService.js';
import { BoardView } from './ui/boardView.js';
import { TaskFormView } from './ui/taskFormView.js';

const repository = new LocalTaskRepository();
const taskService = new TaskService(repository);
taskService.load();

let taskFormView;

const boardView = new BoardView({
    taskService,
    boardElement: document.querySelector('.tablero-trello'),
    summaryElement: document.getElementById('resumen-tareas'),
    onEditTask: (task, triggerElement) => taskFormView?.openForEdit(task, triggerElement)
});

taskFormView = new TaskFormView({
    modalElement: document.getElementById('modal-tarea'),
    titleElement: document.getElementById('modal-tarea-titulo'),
    formElement: document.getElementById('formulario-tarea'),
    cancelButtonElement: document.getElementById('btn-cancelar-tarea'),
    taskService,
    onTaskCreated: savedTaskId => {
        boardView.render(savedTaskId)?.querySelector('select')?.focus();
    }
});

const newTaskButton = document.getElementById('btn-nueva-tarea');
newTaskButton?.addEventListener('click', () => {
    taskFormView.openForCreate(newTaskButton);
});

boardView.render();
