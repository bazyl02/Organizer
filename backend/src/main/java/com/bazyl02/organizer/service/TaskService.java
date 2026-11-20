package com.bazyl02.organizer.service;

import com.bazyl02.organizer.dto.UpdateTaskRequest;
import com.bazyl02.organizer.model.Task;
import com.bazyl02.organizer.model.TaskPriority;
import com.bazyl02.organizer.repository.TaskRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TaskService {
    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> getAllTasks() {
        return taskRepository.findAll();
    }

    public Task createTask(Task task) {
        task.setId(null);

        if (task.getPriority() == null) {
            task.setPriority(TaskPriority.MEDIUM);
        }

        return taskRepository.save(task);
    }

    public Task updateTaskCompletion(Long id, boolean completed){
        Task task = findTaskById(id);
        task.setCompleted(completed);
        return taskRepository.save(task);
    }

    public void deleteTask(Long id){
        Task task = findTaskById(id);
        taskRepository.delete(task);
    }

    public Task updateTaskDetails(Long id, UpdateTaskRequest request) {
        Task task = findTaskById(id);

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setDueDate(request.getDueDate());
        task.setPriority(request.getPriority() != null
                ? request.getPriority()
                : TaskPriority.MEDIUM);

        return taskRepository.save(task);
    }

    private Task findTaskById(Long id){
        return taskRepository
                .findById(id)
                .orElseThrow(
                        () -> new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Task not found"));
    }
}
