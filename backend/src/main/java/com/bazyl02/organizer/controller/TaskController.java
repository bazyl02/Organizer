package com.bazyl02.organizer.controller;

import com.bazyl02.organizer.dto.CreateTaskRequest;
import com.bazyl02.organizer.dto.UpdateTaskRequest;
import com.bazyl02.organizer.model.Task;
import com.bazyl02.organizer.service.TaskService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("api/tasks")
public class TaskController {
    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public List<Task> getAllTasks() {
        return taskService.getAllTasks();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task createTask(@RequestBody CreateTaskRequest request) {
        return taskService.createTask(request);
    }

    @PatchMapping("/{id}/completion")
    public Task updateTaskCompletion(@PathVariable Long id, @RequestBody Map<String,Boolean> request){
        boolean completed = request.get("completed");

        return taskService.updateTaskCompletion(id,completed);
    }

    @PatchMapping("/{id}")
    public Task updateTask(@PathVariable Long id, @RequestBody UpdateTaskRequest request) {
        return taskService.updateTaskDetails(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTask(@PathVariable Long id){
        taskService.deleteTask(id);
    }
}
