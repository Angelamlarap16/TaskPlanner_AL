package com.petplanner.service;

import com.petplanner.dto.TaskRequestDto;
import com.petplanner.dto.TaskResponseDto;
import com.petplanner.dto.TaskStatusDto;
import com.petplanner.entity.TaskEntity;
import com.petplanner.exception.ResourceNotFoundException;
import com.petplanner.repository.TaskRepository;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class TaskService {
    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public List<TaskResponseDto> findAll() {
        return repository.findAll(Sort.by("id")).stream().map(TaskResponseDto::from).toList();
    }

    public TaskResponseDto findById(Long id) {
        return TaskResponseDto.from(findTask(id));
    }

    @Transactional
    public TaskResponseDto create(TaskRequestDto request) {
        TaskEntity task = new TaskEntity();
        applyRequest(task, request);
        return TaskResponseDto.from(repository.save(task));
    }

    @Transactional
    public TaskResponseDto update(Long id, TaskRequestDto request) {
        TaskEntity task = findTask(id);
        applyRequest(task, request);
        return TaskResponseDto.from(repository.save(task));
    }

    @Transactional
    public TaskResponseDto updateStatus(Long id, TaskStatusDto request) {
        TaskEntity task = findTask(id);
        task.setEstado(request.estado());
        return TaskResponseDto.from(repository.save(task));
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(findTask(id));
    }

    private TaskEntity findTask(Long id) {
        return repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("La tarea no existe."));
    }

    private void applyRequest(TaskEntity task, TaskRequestDto request) {
        task.setNombre(request.nombre());
        task.setDescripcion(request.descripcion());
        task.setAsignadoA(request.asignadoA());
        task.setCategoria(request.categoria());
        task.setFechaDeEntrega(request.fechaDeEntrega());
        task.setEstado(request.estado());
        task.setPrioridad(request.prioridad());
    }
}
