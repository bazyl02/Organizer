package com.bazyl02.organizer.controller;

import com.bazyl02.organizer.service.TaskService;
import com.bazyl02.organizer.dto.CreateTaskRequest;
import com.bazyl02.organizer.dto.UpdateTaskRequest;
import com.bazyl02.organizer.model.Task;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(TaskController.class)
class TaskControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private TaskService taskService;

    private Task createSampleTask() {
        Task task = new Task();
        task.setId(1L);
        task.setTitle("Test task");
        task.setDescription("Test description");
        task.setCompleted(false);
        return task;
    }

    @Test
    void shouldReturnAllTasks() throws Exception {
        // Arrange
        when(taskService.getAllTasks()).thenReturn(List.of());

        // Act & Assert
        mockMvc.perform(get("/api/tasks"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith("application/json"))
                .andExpect(jsonPath("$").isArray());

        verify(taskService).getAllTasks();
    }

    @Test
    void shouldCreateTask() throws Exception {
        // Arrange
        Task task = createSampleTask();

        when(taskService.createTask(any(CreateTaskRequest.class)))
                .thenReturn(task);

        String requestBody = """
            {
                "title": "Test task",
                "description": "Test description",
                "completed": false
            }
            """;

        // Act & Assert
        mockMvc.perform(post("/api/tasks")
                        .contentType("application/json")
                        .content(requestBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.title").value("Test task"));

        verify(taskService).createTask(any(CreateTaskRequest.class));
    }

    @Test
    void shouldUpdateTaskCompletion() throws Exception {
        // Arrange
        Long taskId = 1L;

        Task task = createSampleTask();
        task.setCompleted(true);

        when(taskService.updateTaskCompletion(taskId, true))
                .thenReturn(task);

        String requestBody = """
            {
                "completed": true
            }
            """;

        // Act & Assert
        mockMvc.perform(patch("/api/tasks/{id}/completion", taskId)
                        .contentType("application/json")
                        .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.completed").value(true));

        verify(taskService).updateTaskCompletion(taskId, true);
    }

    @Test
    void shouldUpdateTask() throws Exception {
        // Arrange
        Long taskId = 1L;

        Task task = createSampleTask();
        task.setTitle("Updated task");

        when(taskService.updateTaskDetails(
                eq(taskId), any(UpdateTaskRequest.class)))
                .thenReturn(task);

        String requestBody = """
            {
                "title": "Updated task",
                "description": "Updated description",
                "priority": "HIGH",
                "dueDate": "2026-12-31",
                "tags": ["Work"]
            }
            """;

        // Act & Assert
        mockMvc.perform(patch("/api/tasks/{id}", taskId)
                        .contentType("application/json")
                        .content(requestBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated task"));

        verify(taskService).updateTaskDetails(
                eq(taskId), any(UpdateTaskRequest.class));
    }

    @Test
    void shouldDeleteTask() throws Exception {
        // Arrange
        Long taskId = 1L;

        // Act & Assert
        mockMvc.perform(delete("/api/tasks/{id}", taskId))
                .andExpect(status().isNoContent())
                .andExpect(content().string(""));

        verify(taskService).deleteTask(taskId);
    }
}
