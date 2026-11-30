package com.petplanner.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record TaskStatusDto(
    @NotBlank(message = "El estado es obligatorio.")
    @Pattern(
        regexp = "POR HACER|EN PROCESO|REVISIÓN|HECHO",
        message = "Selecciona un estado válido."
    )
    String estado
) {}
