package com.petplanner.dto;

import com.petplanner.entity.TaskEntity;
import java.time.LocalDate;

public record TaskResponseDto(
    Long id,
    String nombre,
    String descripcion,
    String asignadoA,
    String categoria,
    LocalDate fechaDeEntrega,
    String estado,
    String prioridad
) {
    public static TaskResponseDto from(TaskEntity entity) {
        return new TaskResponseDto(
            entity.getId(),
            entity.getNombre(),
            entity.getDescripcion(),
            entity.getAsignadoA(),
            entity.getCategoria(),
            entity.getFechaDeEntrega(),
            entity.getEstado(),
            entity.getPrioridad()
        );
    }
}
