-- 1. Crear esquema con soporte completo para tildes y ñ (utf8mb4)
CREATE DATABASE IF NOT EXISTS pet_task_planner
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE pet_task_planner;

-- 2. Crear tabla principal de tareas
CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT NOT NULL,
    asignado_a VARCHAR(100) NOT NULL,
    categoria VARCHAR(30) NOT NULL,
    fecha_de_entrega DATE NOT NULL,
    estado VARCHAR(20) NOT NULL,
    prioridad VARCHAR(10) NOT NULL DEFAULT 'baja',
    PRIMARY KEY (id),
    INDEX idx_tasks_estado (estado),
    CONSTRAINT chk_tasks_nombre_len CHECK (CHAR_LENGTH(TRIM(nombre)) > 8),
    CONSTRAINT chk_tasks_descripcion_len CHECK (CHAR_LENGTH(TRIM(descripcion)) > 15),
    CONSTRAINT chk_tasks_asignado_len CHECK (CHAR_LENGTH(TRIM(asignado_a)) > 8),
    CONSTRAINT chk_tasks_categoria CHECK (
        categoria IN ('Medico', 'Medicinas', 'Alimentacion', 'Paseo', 'Higiene', 'Otro')
    ),
    CONSTRAINT chk_tasks_estado CHECK (
        estado IN ('POR HACER', 'EN PROCESO', 'REVISIÓN', 'HECHO')
    ),
    CONSTRAINT chk_tasks_prioridad CHECK (
        prioridad IN ('baja', 'media', 'alta')
    )
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
  
-- Insertar 4 tareas de prueba (una por cada estado)
INSERT INTO tasks (nombre, descripcion, asignado_a, categoria, fecha_de_entrega, estado, prioridad)
VALUES
    ('Comprar alimento', 'Comprar saco de alimento seco para perro adulto', 'Juan Pérez', 'Alimentacion', '2026-12-01', 'POR HACER', 'media'),
    ('Vacuna anual', 'Control veterinario y refuerzo de vacuna anual', 'María López', 'Medico', '2026-12-03', 'EN PROCESO', 'alta'),
    ('Revisar collar', 'Comprobar ajuste del collar y placa identificativa', 'Carlos Gómez', 'Otro', '2026-12-05', 'REVISIÓN', 'baja'),
    ('Baño y cepillado', 'Baño con champú suave y cepillado completo', 'Laura Torres', 'Higiene', '2026-11-30', 'HECHO', 'baja');

SELECT * FROM tasks ORDER BY id;

  