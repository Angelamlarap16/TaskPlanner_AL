package com.petplanner;

import com.petplanner.controller.TaskController;
import com.petplanner.entity.TaskEntity;
import com.petplanner.exception.GlobalExceptionHandler;
import com.petplanner.repository.TaskRepository;
import com.petplanner.service.TaskService;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.LocalValidatorFactoryBean;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class TaskApiTests {
    private TaskRepository repository;
    private MockMvc mvc;
    private LocalValidatorFactoryBean validator;

    private static final String REQUEST = """
        {"nombre":"  Comprar alimento  ","descripcion":"Comprar alimento para las mascotas",
         "asignadoA":"  Juan Pérez  ","categoria":"Alimentacion",
         "fechaDeEntrega":"2026-12-01","estado":"POR HACER","prioridad":"media"}
        """;

    @BeforeEach
    void setUp() {
        repository = mock(TaskRepository.class);
        validator = new LocalValidatorFactoryBean();
        validator.afterPropertiesSet();
        mvc = MockMvcBuilders.standaloneSetup(new TaskController(new TaskService(repository)))
            .setControllerAdvice(new GlobalExceptionHandler())
            .setValidator(validator).build();
        when(repository.save(any(TaskEntity.class))).thenAnswer(invocation -> {
            TaskEntity task = invocation.getArgument(0);
            if (task.getId() == null) task.setId(1L);
            return task;
        });
    }

    @AfterEach
    void closeValidator() {
        validator.close();
    }

    @Test
    void createsNormalizedTask() throws Exception {
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content(REQUEST))
            .andExpect(status().isCreated())
            .andExpect(header().string("Location", "/api/tasks/1"))
            .andExpect(jsonPath("$.id").value(1))
            .andExpect(jsonPath("$.nombre").value("Comprar alimento"))
            .andExpect(jsonPath("$.asignadoA").value("Juan Pérez"))
            .andExpect(jsonPath("$.fechaDeEntrega").value("2026-12-01"));
    }

    @Test
    void listsAndFindsTasks() throws Exception {
        TaskEntity task = existingTask();
        when(repository.findAll(any(Sort.class))).thenReturn(List.of(task));
        mvc.perform(get("/api/tasks")).andExpect(status().isOk())
            .andExpect(jsonPath("$[0].id").value(1));
        mvc.perform(get("/api/tasks/1")).andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void updatesWithoutChangingId() throws Exception {
        existingTask();
        mvc.perform(put("/api/tasks/1").contentType(MediaType.APPLICATION_JSON).content(REQUEST))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(1))
            .andExpect(jsonPath("$.nombre").value("Comprar alimento"));
    }

    @Test
    void changesOnlyStatus() throws Exception {
        TaskEntity task = existingTask();
        task.setNombre("Vacuna anual");
        mvc.perform(patch("/api/tasks/1/estado").contentType(MediaType.APPLICATION_JSON)
                .content("{\"estado\":\"REVISIÓN\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.estado").value("REVISIÓN"))
            .andExpect(jsonPath("$.nombre").value("Vacuna anual"));
        assertEquals("REVISIÓN", task.getEstado());
    }

    @Test
    void deletesExistingTask() throws Exception {
        TaskEntity task = existingTask();
        mvc.perform(delete("/api/tasks/1")).andExpect(status().isNoContent());
        verify(repository).delete(task);
    }

    @Test
    void missingTaskReturnsNotFoundForEveryOperation() throws Exception {
        when(repository.findById(99L)).thenReturn(Optional.empty());
        mvc.perform(get("/api/tasks/99")).andExpect(status().isNotFound());
        mvc.perform(put("/api/tasks/99").contentType(MediaType.APPLICATION_JSON).content(REQUEST))
            .andExpect(status().isNotFound());
        mvc.perform(patch("/api/tasks/99/estado").contentType(MediaType.APPLICATION_JSON)
            .content("{\"estado\":\"HECHO\"}")).andExpect(status().isNotFound());
        mvc.perform(delete("/api/tasks/99")).andExpect(status().isNotFound());
        verify(repository, never()).delete(any());
    }

    @ParameterizedTest
    @ValueSource(strings = {"nombre", "descripcion", "asignadoA"})
    void rejectsShortTrimmedText(String field) throws Exception {
        String request = REQUEST.replaceAll("\"" + field + "\":\"[^\"]*\"", "\"" + field + "\":\"  corto  \"");
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content(request))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors." + field).exists());
        verify(repository, never()).save(any());
    }

    @Test
    void acceptsMinimumLengths() throws Exception {
        String request = REQUEST.replace("  Comprar alimento  ", "123456789")
            .replace("Comprar alimento para las mascotas", "1234567890123456")
            .replace("  Juan Pérez  ", "123456789");
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content(request))
            .andExpect(status().isCreated());
    }

    @ParameterizedTest
    @ValueSource(strings = {"nombre", "asignadoA"})
    void rejectsTextOverColumnLimit(String field) throws Exception {
        String request = REQUEST.replaceAll("\"" + field + "\":\"[^\"]*\"", "\"" + field + "\":\"" + "a".repeat(101) + "\"");
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content(request))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors." + field).exists());
    }

    @ParameterizedTest
    @ValueSource(strings = {"categoria", "estado", "prioridad"})
    void rejectsUnknownValues(String field) throws Exception {
        String request = REQUEST.replaceAll("\"" + field + "\":\"[^\"]*\"", "\"" + field + "\":\"INVALIDO\"");
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content(request))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors." + field).exists());
    }

    @Test
    void rejectsInvalidStatusWithoutSaving() throws Exception {
        mvc.perform(patch("/api/tasks/1/estado").contentType(MediaType.APPLICATION_JSON)
            .content("{\"estado\":\"INVALIDO\"}"))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.errors.estado").exists());
        verifyNoInteractions(repository);
    }

    @Test
    void rejectsMalformedJsonInvalidDateAndInvalidId() throws Exception {
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON).content("{"))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").exists());
        mvc.perform(post("/api/tasks").contentType(MediaType.APPLICATION_JSON)
            .content(REQUEST.replace("2026-12-01", "2026-13-40")))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").exists());
        mvc.perform(get("/api/tasks/abc")).andExpect(status().isBadRequest());
        verifyNoInteractions(repository);
    }

    private TaskEntity existingTask() {
        TaskEntity task = new TaskEntity();
        task.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(task));
        return task;
    }
}
