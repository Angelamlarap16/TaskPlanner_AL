package com.petplanner.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record TaskRequestDto(
    @NotBlank(message = "El nombre de la tarea es obligatorio.")
    @Size(min = 9, max = 100, message = "El nombre debe tener entre 9 y 100 caracteres.")
    String nombre,

    @NotBlank(message = "La descripción es obligatoria.")
    @Size(min = 16, message = "La descripción debe tener al menos 16 caracteres.")
    String descripcion,

    @NotBlank(message = "El responsable es obligatorio.")
    @Size(min = 9, max = 100, message = "El responsable debe tener entre 9 y 100 caracteres.")
    String asignadoA,

    @NotBlank(message = "La categoría es obligatoria.")
    @Pattern(
        regexp = "Medico|Medicinas|Alimentacion|Paseo|Higiene|Otro",
        message = "Categoría no válida."
    )
    String categoria,

    @NotNull(message = "Es obligatorio seleccionar una fecha de entrega.")
    LocalDate fechaDeEntrega,

    @NotBlank(message = "El estado es obligatorio.")
    @Pattern(
        regexp = "POR HACER|EN PROCESO|REVISIÓN|HECHO",
        message = "Selecciona un estado válido."
    )
    String estado,

    @NotBlank(message = "La prioridad es obligatoria.")
    @Pattern(
        regexp = "baja|media|alta",
        message = "Prioridad no válida."
    )
    String prioridad
) {
    public TaskRequestDto {
        nombre = nombre == null ? null : nombre.trim();
        descripcion = descripcion == null ? null : descripcion.trim();
        asignadoA = asignadoA == null ? null : asignadoA.trim();
    }
}
