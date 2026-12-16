package com.bazyl02.organizer.service;

import com.bazyl02.organizer.dto.CreateTaskRequest;
import com.bazyl02.organizer.dto.UpdateTaskRequest;
import com.bazyl02.organizer.model.Tag;
import com.bazyl02.organizer.model.Task;
import com.bazyl02.organizer.repository.TaskRepository;
import com.bazyl02.organizer.model.TaskPriority;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.ArgumentCaptor;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private TagService tagService;

    @InjectMocks
    private TaskService taskService;

    @Test
    void shouldReturnAllTasks() {
        // Arrange
        List<Task> tasks = List.of(
                new Task(),
                new Task()
        );

        when(taskRepository.findAllWithTags()).thenReturn(tasks);

        // Act
        List<Task> result = taskService.getAllTasks();

        // Assert
        assertThat(result).hasSize(2);
        assertThat(result).isEqualTo(tasks);

        verify(taskRepository).findAllWithTags();
    }
    @Test
    void shouldThrowNotFoundWhenDeletingNonexistentTask() {
        // Arrange
        Long taskId = 42L;

        when(taskRepository.findById(taskId))
                .thenReturn(Optional.empty());

        // Act & Assert
        assertThatThrownBy(() -> taskService.deleteTask(taskId))
                .isInstanceOfSatisfying(
                        ResponseStatusException.class,
                        exception -> assertThat(exception.getStatusCode())
                                .isEqualTo(HttpStatus.NOT_FOUND)
                );

        verify(taskRepository, never()).delete(any(Task.class));
    }

    @Test
    void shouldCreateTaskWithDefaultValues() {
        // Arrange
        CreateTaskRequest request = new CreateTaskRequest();
        request.setTitle("Test task");
        request.setDescription("Test description");

        Task savedTask = new Task();
        savedTask.setId(1L);

        when(taskRepository.save(any(Task.class)))
                .thenReturn(savedTask);

        when(taskRepository.findByIdWithTags(1L))
                .thenReturn(Optional.of(savedTask));

        // Act
        Task result = taskService.createTask(request);

        // Assert
        assertThat(result).isEqualTo(savedTask);

        ArgumentCaptor<Task> taskCaptor = ArgumentCaptor.forClass(Task.class);

        verify(taskRepository).save(taskCaptor.capture());

        Task capturedTask = taskCaptor.getValue();

        assertThat(capturedTask.getTitle()).isEqualTo("Test task");
        assertThat(capturedTask.getDescription()).isEqualTo("Test description");
        assertThat(capturedTask.getPriority()).isEqualTo(TaskPriority.MEDIUM);
        assertThat(capturedTask.isCompleted()).isFalse();
        assertThat(capturedTask.getTags()).isEmpty();

        verify(taskRepository).findByIdWithTags(1L);
    }

    @Test
    void shouldCreateTaskWithSpecifiedPriority() {
        // Arrange
        CreateTaskRequest request = new CreateTaskRequest();
        request.setTitle("Important task");
        request.setPriority(TaskPriority.HIGH);

        Task savedTask = new Task();
        savedTask.setId(2L);

        when(taskRepository.save(any(Task.class)))
                .thenReturn(savedTask);

        when(taskRepository.findByIdWithTags(2L))
                .thenReturn(Optional.of(savedTask));

        // Act
        taskService.createTask(request);

        // Assert
        ArgumentCaptor<Task> taskCaptor = ArgumentCaptor.forClass(Task.class);

        verify(taskRepository).save(taskCaptor.capture());

        assertThat(taskCaptor.getValue().getPriority())
                .isEqualTo(TaskPriority.HIGH);
    }

    @Test
    void shouldCreateTaskWithTags() {
        // Arrange
        CreateTaskRequest request = new CreateTaskRequest();
        request.setTitle("Tagged task");
        request.setTags(List.of("Work", "Important"));

        Tag workTag = new Tag();
        workTag.setId(1L);
        workTag.setName("Work");

        Tag importantTag = new Tag();
        importantTag.setId(2L);
        importantTag.setName("Important");

        when(tagService.getOrCreateTag("Work"))
                .thenReturn(workTag);

        when(tagService.getOrCreateTag("Important"))
                .thenReturn(importantTag);

        Task savedTask = new Task();
        savedTask.setId(3L);

        when(taskRepository.save(any(Task.class)))
                .thenReturn(savedTask);

        when(taskRepository.findByIdWithTags(3L))
                .thenReturn(Optional.of(savedTask));

        // Act
        taskService.createTask(request);

        // Assert
        ArgumentCaptor<Task> taskCaptor = ArgumentCaptor.forClass(Task.class);

        verify(taskRepository).save(taskCaptor.capture());

        assertThat(taskCaptor.getValue().getTags())
                .containsExactlyInAnyOrder(workTag, importantTag);

        verify(tagService).getOrCreateTag("Work");
        verify(tagService).getOrCreateTag("Important");
    }

    @Test
    void shouldCreateTaskWithoutTags() {
        // Arrange
        CreateTaskRequest request = new CreateTaskRequest();
        request.setTitle("Task without tags");

        Task savedTask = new Task();
        savedTask.setId(4L);

        when(taskRepository.save(any(Task.class)))
                .thenReturn(savedTask);

        when(taskRepository.findByIdWithTags(4L))
                .thenReturn(Optional.of(savedTask));

        // Act
        taskService.createTask(request);

        // Assert
        ArgumentCaptor<Task> taskCaptor = ArgumentCaptor.forClass(Task.class);

        verify(taskRepository).save(taskCaptor.capture());

        assertThat(taskCaptor.getValue().getTags()).isEmpty();

        verifyNoInteractions(tagService);
    }

    @Test
    void shouldMarkTaskAsCompleted() {
        // Arrange
        Long taskId = 1L;

        Task task = new Task();
        task.setId(taskId);
        task.setCompleted(false);

        when(taskRepository.findById(taskId))
                .thenReturn(Optional.of(task));

        when(taskRepository.save(any(Task.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(taskRepository.findByIdWithTags(taskId))
                .thenReturn(Optional.of(task));

        // Act
        Task result = taskService.updateTaskCompletion(taskId, true);

        // Assert
        assertThat(result.isCompleted()).isTrue();

        verify(taskRepository).findById(taskId);
        verify(taskRepository).save(task);
        verify(taskRepository).findByIdWithTags(taskId);
    }

    @Test
    void shouldMarkTaskAsIncomplete() {
        // Arrange
        Long taskId = 1L;

        Task task = new Task();
        task.setId(taskId);
        task.setCompleted(true);

        when(taskRepository.findById(taskId))
                .thenReturn(Optional.of(task));

        when(taskRepository.save(any(Task.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(taskRepository.findByIdWithTags(taskId))
                .thenReturn(Optional.of(task));

        // Act
        Task result = taskService.updateTaskCompletion(taskId, false);

        // Assert
        assertThat(result.isCompleted()).isFalse();
    }

    @Test
    void shouldThrowNotFoundWhenUpdatingCompletionOfNonexistentTask() {
        // Arrange
        Long taskId = 42L;

        when(taskRepository.findById(taskId))
                .thenReturn(Optional.empty());

        // Act & Assert
        assertThatThrownBy(() -> taskService.updateTaskCompletion(taskId, true))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Task not found");

        verify(taskRepository, never()).save(any(Task.class));
    }

    @Test
    void shouldUpdateTaskDetails() {
        // Arrange
        Long taskId = 1L;

        Task task = new Task();
        task.setId(taskId);
        task.setTitle("Old title");
        task.setDescription("Old description");
        task.setPriority(TaskPriority.LOW);

        LocalDate dueDate = LocalDate.of(2026, 12, 31);

        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setTitle("New title");
        request.setDescription("New description");
        request.setDueDate(dueDate);
        request.setPriority(TaskPriority.HIGH);
        request.setTags(List.of("Work"));

        Tag workTag = new Tag();
        workTag.setId(1L);
        workTag.setName("Work");

        when(taskRepository.findById(taskId))
                .thenReturn(Optional.of(task));

        when(tagService.getOrCreateTag("Work"))
                .thenReturn(workTag);

        when(taskRepository.save(any(Task.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(taskRepository.findByIdWithTags(taskId))
                .thenReturn(Optional.of(task));

        // Act
        Task result = taskService.updateTaskDetails(taskId, request);

        // Assert
        assertThat(result.getTitle()).isEqualTo("New title");
        assertThat(result.getDescription()).isEqualTo("New description");
        assertThat(result.getDueDate()).isEqualTo(dueDate);
        assertThat(result.getPriority()).isEqualTo(TaskPriority.HIGH);
        assertThat(result.getTags()).containsExactly(workTag);

        verify(taskRepository).save(task);
        verify(tagService).getOrCreateTag("Work");
    }

    @Test
    void shouldPreserveExistingTagsWhenUpdatingTaskDetails() {
        // Arrange
        Long taskId = 1L;

        Tag existingTag = new Tag();
        existingTag.setId(1L);
        existingTag.setName("Work");

        Task task = new Task();
        task.setId(taskId);
        task.setTitle("Old title");
        task.setTags(new HashSet<>(Set.of(existingTag)));

        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setTitle("New title");
        request.setDescription("Updated description");
        request.setPriority(TaskPriority.MEDIUM);
        request.setTags(null);

        when(taskRepository.findById(taskId))
                .thenReturn(Optional.of(task));

        when(taskRepository.save(any(Task.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(taskRepository.findByIdWithTags(taskId))
                .thenReturn(Optional.of(task));

        // Act
        Task result = taskService.updateTaskDetails(taskId, request);

        // Assert
        assertThat(result.getTitle()).isEqualTo("New title");
        assertThat(result.getTags()).containsExactly(existingTag);

        verifyNoInteractions(tagService);
    }

    @Test
    void shouldRemoveAllTagsWhenEmptyTagListIsProvided() {
        // Arrange
        Long taskId = 1L;

        Tag existingTag = new Tag();
        existingTag.setName("Work");

        Task task = new Task();
        task.setId(taskId);
        task.setTags(new HashSet<>(Set.of(existingTag)));

        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setTitle("Updated title");
        request.setDescription("Updated description");
        request.setPriority(TaskPriority.MEDIUM);
        request.setTags(List.of());

        when(taskRepository.findById(taskId))
                .thenReturn(Optional.of(task));

        when(taskRepository.save(any(Task.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(taskRepository.findByIdWithTags(taskId))
                .thenReturn(Optional.of(task));

        // Act
        Task result = taskService.updateTaskDetails(taskId, request);

        // Assert
        assertThat(result.getTags()).isEmpty();

        verifyNoInteractions(tagService);
    }

    @Test
    void shouldThrowNotFoundWhenUpdatingNonexistentTask() {
        // Arrange
        Long taskId = 42L;

        UpdateTaskRequest request = new UpdateTaskRequest();
        request.setTitle("Updated title");

        when(taskRepository.findById(taskId))
                .thenReturn(Optional.empty());

        // Act & Assert
        assertThatThrownBy(() -> taskService.updateTaskDetails(taskId, request))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Task not found");

        verify(taskRepository, never()).save(any(Task.class));
    }
}
