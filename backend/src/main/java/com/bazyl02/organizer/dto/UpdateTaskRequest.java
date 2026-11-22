package com.bazyl02.organizer.dto;

import com.bazyl02.organizer.model.TaskPriority;

import java.time.LocalDate;
import java.util.List;

public class UpdateTaskRequest {
    private String title;
    private String description;
    private LocalDate dueDate;
    private TaskPriority priority = TaskPriority.MEDIUM;
    private List<String> tags;


    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public LocalDate getDueDate() {
        return dueDate;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }

    public TaskPriority getPriority() {
        return priority;
    }

    public void setPriority(TaskPriority priority) {
        this.priority = priority;
    }

    public List<String> getTags() {
        return tags;
    }

    public void setTags(List<String> tags) {
        this.tags = tags;
    }
}
