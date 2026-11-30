import { BOARD_COLUMNS, CATEGORY_LABELS, STATUS_LABELS } from '../config/taskConstants.js';

// Colores temporales hasta aplicar el rediseño visual mediante variables y clases CSS.
const LEGACY_PRIORITY_COLORS = new Map([
    ['alta', '#e74c3c'],
    ['media', '#f39c12'],
    ['baja', '#2ecc71']
]);

function createDetailElement(etiqueta, valor) {
    const parrafo = document.createElement('p');
    const titulo = document.createElement('strong');
    // Los valores se muestran como texto, incluso si contienen etiquetas HTML.
    titulo.textContent = etiqueta;
    parrafo.append(titulo, ' ' + valor);
    return parrafo;
}

/**
 * Construye el elemento DOM de una tarjeta de tarea.
 * @param {object} task
 * @param {{
 *   onStatusChange?: (taskId: number, status: string) => void,
 *   draftAssignee?: string,
 *   assigneeError?: string
 * }} [options]
 * @returns {HTMLElement}
 */
export function createTaskCard(task, { onStatusChange, draftAssignee, assigneeError } = {}) {
    const tarjeta = document.createElement('article');
    tarjeta.dataset.taskId = String(task.id);

    const nombre = document.createElement('h3');
    nombre.textContent = task.nombre;

    const prioridad = document.createElement('span');
    prioridad.className = 'prioridad-tarea';
    prioridad.style.backgroundColor = LEGACY_PRIORITY_COLORS.get(task.prioridad) ?? '#bdc3c7';
    prioridad.textContent = task.prioridad;

    const campoEstado = document.createElement('label');
    const selectorEstado = document.createElement('select');
    for (const estado of BOARD_COLUMNS.keys()) {
        selectorEstado.add(new Option(STATUS_LABELS.get(estado), estado));
    }
    selectorEstado.value = task.estado;
    campoEstado.append('Estado: ', selectorEstado);
    selectorEstado.addEventListener('change', () => {
        onStatusChange?.(task.id, selectorEstado.value);
    });

    const campoResponsable = document.createElement('label');
    const responsable = document.createElement('input');
    responsable.type = 'text';
    responsable.value = draftAssignee ?? task.asignadoA;
    const errorId = `error-cuidador-${task.id}`;
    responsable.setAttribute('aria-describedby', errorId);
    if (assigneeError) {
        responsable.setAttribute('aria-invalid', 'true');
    }

    const errorResponsable = document.createElement('p');
    errorResponsable.id = errorId;
    errorResponsable.className = 'card-field-error';
    errorResponsable.setAttribute('aria-live', 'polite');
    errorResponsable.textContent = assigneeError ?? '';

    campoResponsable.append('Responsable: ', responsable, errorResponsable);

    const guardarResponsable = document.createElement('button');
    guardarResponsable.type = 'button';
    guardarResponsable.className = 'btn-guardar-responsable';
    guardarResponsable.textContent = 'Guardar responsable';

    const modificar = document.createElement('button');
    modificar.type = 'button';
    modificar.className = 'btn-modificar';
    modificar.textContent = 'Modificar tarea';

    const eliminar = document.createElement('button');
    eliminar.type = 'button';
    eliminar.className = 'btn-eliminar';
    eliminar.textContent = 'Eliminar';

    tarjeta.append(
        nombre,
        prioridad,
        createDetailElement('Categoría:', CATEGORY_LABELS.get(task.categoria) ?? task.categoria ?? ''),
        createDetailElement('Detalle:', task.descripcion),
        createDetailElement('Fecha límite:', task.fechaDeEntrega),
        campoEstado,
        campoResponsable,
        guardarResponsable,
        modificar
    );

    if (task.estado !== 'HECHO') {
        const completar = document.createElement('button');
        completar.type = 'button';
        completar.className = 'btn-completar';
        completar.textContent = 'Marcar como hecha';
        tarjeta.append(completar);
    }

    tarjeta.append(eliminar);
    return tarjeta;
}
