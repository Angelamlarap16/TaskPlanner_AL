const MONTH_NAMES = [
    'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
    'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
];

/**
 * Formatea YYYY-MM-DD como "día mes año" sin conversión a UTC/zona horaria.
 * @param {string} fechaDeEntrega
 * @returns {string}
 */
export function formatCardDate(fechaDeEntrega) {
    const raw = String(fechaDeEntrega ?? '').trim();
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
    if (!match) return raw;

    const year = match[1];
    const monthIndex = Number(match[2]) - 1;
    const day = Number(match[3]);
    if (monthIndex < 0 || monthIndex > 11 || day < 1 || day > 31) {
        return raw;
    }

    return `${day} ${MONTH_NAMES[monthIndex]} ${year}`;
}

/**
 * Construye una tarjeta compacta con el nombre de la tarea y su fecha de entrega
 * en la esquina superior derecha, identificando la prioridad en borde superior e izquierdo.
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

    const titulo = document.createElement('span');
    titulo.className = 'task-card-title';
    titulo.textContent = task.nombre;

    const fecha = document.createElement('time');
    fecha.className = 'task-card-date';
    if (task.fechaDeEntrega) {
        fecha.dateTime = task.fechaDeEntrega;
    }
    fecha.textContent = formatCardDate(task.fechaDeEntrega);

    boton.append(titulo, fecha);
    tarjeta.append(boton);
    return tarjeta;
}
