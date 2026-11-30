/**
 * Construye una tarjeta compacta que muestra únicamente el nombre de la tarea
 * e identifica su prioridad mediante borde superior e izquierdo en CSS.
 * @param {object} task
 * @returns {HTMLElement}
 */
export function createTaskCard(task) {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'task-card';
    tarjeta.dataset.taskId = String(task.id);
    tarjeta.dataset.prioridad = task.prioridad || 'baja';

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'task-card-trigger';
    boton.textContent = task.nombre;

    tarjeta.append(boton);
    return tarjeta;
}
