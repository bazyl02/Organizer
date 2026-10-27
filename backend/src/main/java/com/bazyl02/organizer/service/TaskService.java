package com.bazyl02.organizer.service;

import com.bazyl02.organizer.model.Task;
import org.springframework.stereotype.Service;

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
}
