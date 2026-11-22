package com.bazyl02.organizer.service;

import com.bazyl02.organizer.dto.CreateTaskRequest;
import com.bazyl02.organizer.dto.UpdateTaskRequest;
import com.bazyl02.organizer.model.Tag;
import com.bazyl02.organizer.model.Task;
import com.bazyl02.organizer.model.TaskPriority;
import com.bazyl02.organizer.repository.TaskRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class TaskService {
    private final TaskRepository taskRepository;
    private final TagService tagService;

    public TaskService(TaskRepository taskRepository, TagService tagService) {
        this.taskRepository = taskRepository;
        this.tagService = tagService;
    }

    public List<Task> getAllTasks() {
        return taskRepository.findAllWithTags();
    }

    public Task createTask(CreateTaskRequest request) {
        Task task = new Task();

        task.setId(null);

        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        task.setDueDate(request.getDueDate());
        task.setPriority(request.getPriority() != null
                ? request.getPriority()
                : TaskPriority.MEDIUM);
        task.setCompleted(request.isCompleted());

        Set<Tag> tags = request.getTags() == null
                ? new HashSet<>()
                : request.getTags().stream()
                .map(tagService::getOrCreateTag)
                .collect(Collectors.toSet());

        task.setTags(tags);

        Task savedTask = taskRepository.save(task);

        return taskRepository.findByIdWithTags(savedTask.getId())
                .orElseThrow();
    }

    public Task updateTaskCompletion(Long id, boolean completed){
        Task task = findTaskById(id);
        task.setCompleted(completed);
        Task savedTask = taskRepository.save(task);

        return taskRepository.findByIdWithTags(savedTask.getId())
                .orElseThrow();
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

        if (request.getTags() != null) {
            Set<Tag> tags = request.getTags().stream()
                    .map(tagService::getOrCreateTag)
                    .collect(Collectors.toSet());

            task.setTags(tags);
        }

        Task savedTask = taskRepository.save(task);

        return taskRepository.findByIdWithTags(savedTask.getId())
                .orElseThrow();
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
