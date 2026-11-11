package com.bazyl02.organizer.service;

import com.bazyl02.organizer.model.Task;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class TaskService {
    private final List<Task> tasks = new ArrayList<>();
    private final AtomicLong nextId = new AtomicLong(1);

    public TaskService() {
        tasks.add(new Task(
                nextId.getAndIncrement(),
                "Learn Spring Boot",
                "Create my first REST API",
                false,
                null
        ));

        tasks.add(new Task(
                nextId.getAndIncrement(),
                "Learn React",
                "Connect React to Spring Boot",
                false,
                null
        ));
    }

    public List<Task> getAllTasks() {
        return tasks;
    }

    public Task createTask(Task task) {
        task.setId(nextId.getAndIncrement());
        tasks.add(task);
        return task;
    }

    public Task updateTaskCompletion(Long id, boolean completed){
        Task task = findTaskById(id);
        task.setCompleted(completed);
        return task;
    }

    public void deleteTask(Long id){
        Task task = findTaskById(id);
        tasks.remove(task);
    }

    private Task findTaskById(Long id){
        return tasks.stream()
                .filter(task -> task.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Task not found"));
    }
}
