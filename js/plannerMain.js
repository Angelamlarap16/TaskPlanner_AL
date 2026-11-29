import { LocalTaskRepository } from './storage/localTaskRepository.js';
import { TaskService } from './services/taskService.js';
import { BoardView } from './ui/boardView.js';
import { TaskFormView } from './ui/taskFormView.js';

const repository = new LocalTaskRepository();
const taskService = new TaskService(repository);
taskService.load();

const boardView = new BoardView({
    taskService,
    boardElement: document.querySelector('.tablero-trello'),
    summaryElement: document.getElementById('resumen-tareas')
});

new TaskFormView({
    formElement: document.getElementById('formulario-tarea'),
    taskService,
    onTaskCreated: () => boardView.render()
});

boardView.render();
