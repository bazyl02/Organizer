package com.bazyl02.organizer.service;

import com.bazyl02.organizer.dto.CreateSubtaskRequest;
import com.bazyl02.organizer.dto.SubtaskResponse;
import com.bazyl02.organizer.dto.UpdateSubtaskRequest;
import com.bazyl02.organizer.model.Subtask;
import com.bazyl02.organizer.model.Task;
import com.bazyl02.organizer.repository.SubtaskRepository;
import com.bazyl02.organizer.repository.TaskRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.ArgumentCaptor;

import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class SubtaskServiceTest {
    @Mock
    private SubtaskRepository subtaskRepository;

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private SubtaskService subtaskService;

    @Test
    void shouldReturnSubtasksOfTask(){
        //Arrange
        Long taskId = 1L;

        Task task = new Task();
        task.setId(taskId);

        List<Subtask> subtasks = List.of(
                new Subtask(task,"subtask1"),
                new Subtask(task,"subtask2")
        );

        when(taskRepository.existsById(taskId))
                .thenReturn(true);

        when(subtaskRepository.findByTaskId(taskId))
                .thenReturn(subtasks);

        //Act
        List<SubtaskResponse> results = subtaskService.getSubtasks(taskId);

        //Assert
        assertThat(results).hasSize(2);
        assertThat(results).extracting(SubtaskResponse::getTitle)
                .containsExactly("subtask1","subtask2");
        assertThat(results).extracting(SubtaskResponse::isCompleted)
                .containsExactly(false,false);

        verify(taskRepository).existsById(taskId);
        verify(subtaskRepository).findByTaskId(taskId);
    }

    @Test
    void shouldThrowNotFoundWhenGettingSubtasksOfNonexistentTask(){
        //Arrange
        Long taskId = 42L;

        when(taskRepository.existsById(taskId))
                .thenReturn(false);

        //Act & Assert
        assertThatThrownBy(() -> subtaskService.getSubtasks(taskId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Task not found");

        verifyNoInteractions(subtaskRepository);
        verify(taskRepository).existsById(taskId);
    }

    @Test
    void shouldCreateSubtask(){
        //Arrange
        Long taskId = 1L;

        Task task = new Task();
        task.setId(taskId);

        Subtask subtask = new Subtask(task,"subtask1");
        subtask.setId(10L);

        CreateSubtaskRequest request = new CreateSubtaskRequest();
        request.setTitle("subtask1");

        when(taskRepository.findById(taskId))
                .thenReturn(Optional.of(task));

        when(subtaskRepository.save(any(Subtask.class)))
                .thenReturn(subtask);

        //Act
        SubtaskResponse result = subtaskService.createSubtask(taskId,request);

        //Assert
        assertThat(result.getId()).isEqualTo(10L);
        assertThat(result.getTitle()).isEqualTo("subtask1");
        assertThat(result.isCompleted()).isFalse();

        ArgumentCaptor<Subtask> captor = ArgumentCaptor.forClass(Subtask.class);
        verify(subtaskRepository).save(captor.capture());

        assertThat(captor.getValue().getTitle()).isEqualTo("subtask1");
        assertThat(captor.getValue().getTask()).isEqualTo(task);
    }

    @Test
    void shouldThrowNotFoundWhenCreatingSubtaskForNonexistentTask(){
        //Arrange
        Long taskId = 42L;

        CreateSubtaskRequest request = new CreateSubtaskRequest();
        request.setTitle("subtask1");

        when(taskRepository.findById(taskId))
                .thenReturn(Optional.empty());

        //Act & Assert
        assertThatThrownBy(() -> subtaskService.createSubtask(taskId,request))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Task not found");

        verifyNoInteractions(subtaskRepository);
        verify(taskRepository).findById(taskId);
    }

    @Test
    void shouldThrowBadRequestWhenCreatingSubtaskWithNullTitle(){
        //Arrange
        Long taskId = 1L;

        Task task = new Task();
        task.setId(taskId);

        CreateSubtaskRequest request = new CreateSubtaskRequest();
        request.setTitle(null);

        when(taskRepository.findById(taskId))
                .thenReturn(Optional.of(task));

        //Act & Assert
        assertThatThrownBy(() -> subtaskService.createSubtask(taskId,request))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Subtask title cannot be empty");

        verifyNoInteractions(subtaskRepository);
        verify(taskRepository).findById(taskId);
    }

    @Test
    void shouldThrowBadRequestWhenCreatingSubtaskWithEmptyTitle(){
        //Arrange
        Long taskId = 1L;

        Task task = new Task();
        task.setId(taskId);

        CreateSubtaskRequest request = new CreateSubtaskRequest();
        request.setTitle("  ");

        when(taskRepository.findById(taskId))
                .thenReturn(Optional.of(task));

        //Act & Assert
        assertThatThrownBy(() -> subtaskService.createSubtask(taskId,request))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Subtask title cannot be empty");

        verifyNoInteractions(subtaskRepository);
        verify(taskRepository).findById(taskId);
    }

    @Test
    void shouldUpdateSubtaskCompletion(){
        //Arrange
        Long taskId = 1L;
        Long subtaskId = 10L;

        Task task = new Task();
        task.setId(taskId);

        Subtask subtask = new Subtask(task,"subtask1");
        subtask.setId(subtaskId);

        UpdateSubtaskRequest request = new UpdateSubtaskRequest();
        request.setCompleted(true);

        when(subtaskRepository.findByIdAndTask_Id(subtaskId, taskId))
                .thenReturn(Optional.of(subtask));

        when(subtaskRepository.save(any(Subtask.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        SubtaskResponse result = subtaskService.updateSubtask(taskId, subtaskId, request);

        assertThat(result.getTitle()).isEqualTo("subtask1");
        assertThat(result.isCompleted()).isTrue();

        verify(subtaskRepository).save(subtask);
        verify(subtaskRepository).findByIdAndTask_Id(subtaskId,taskId);
    }

    @Test
    void shouldUpdateSubtaskTitle(){
        //Arrange
        Long taskId = 1L;
        Long subtaskId = 10L;

        Task task = new Task();
        task.setId(taskId);

        Subtask subtask = new Subtask(task,"subtask1");
        subtask.setId(subtaskId);

        UpdateSubtaskRequest request = new UpdateSubtaskRequest();
        request.setTitle("New title");

        when(subtaskRepository.findByIdAndTask_Id(subtaskId, taskId))
                .thenReturn(Optional.of(subtask));

        when(subtaskRepository.save(any(Subtask.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        // Act
        SubtaskResponse result = subtaskService.updateSubtask(taskId, subtaskId, request);

        assertThat(result.getTitle()).isEqualTo("New title");
        assertThat(result.isCompleted()).isFalse();

        verify(subtaskRepository).save(subtask);
        verify(subtaskRepository).findByIdAndTask_Id(subtaskId,taskId);
    }

    @Test
    void shouldPreserveExistingValuesWhenUpdatingWithEmptyRequest() {
        Long taskId = 1L;
        Long subtaskId = 10L;

        Task task = new Task();
        task.setId(taskId);

        Subtask subtask = new Subtask(task,"subtask1");
        subtask.setId(subtaskId);
        subtask.setCompleted(true);

        UpdateSubtaskRequest request = new UpdateSubtaskRequest();

        when(subtaskRepository.findByIdAndTask_Id(subtaskId, taskId))
                .thenReturn(Optional.of(subtask));

        when(subtaskRepository.save(any(Subtask.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        SubtaskResponse result = subtaskService.updateSubtask(taskId, subtaskId, request);

        assertThat(result.getTitle()).isEqualTo("subtask1");
        assertThat(result.isCompleted()).isTrue();

        verify(subtaskRepository).save(subtask);
        verify(subtaskRepository).findByIdAndTask_Id(subtaskId,taskId);
    }

    @Test
    void shouldChangeBothValuesWhenUpdating() {
        Long taskId = 1L;
        Long subtaskId = 10L;

        Task task = new Task();
        task.setId(taskId);

        Subtask subtask = new Subtask(task,"subtask1");
        subtask.setId(subtaskId);
        subtask.setCompleted(true);

        UpdateSubtaskRequest request = new UpdateSubtaskRequest();
        request.setTitle("New title");
        request.setCompleted(false);

        when(subtaskRepository.findByIdAndTask_Id(subtaskId, taskId))
                .thenReturn(Optional.of(subtask));

        when(subtaskRepository.save(any(Subtask.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        SubtaskResponse result = subtaskService.updateSubtask(taskId, subtaskId, request);

        assertThat(result.getTitle()).isEqualTo("New title");
        assertThat(result.isCompleted()).isFalse();

        verify(subtaskRepository).save(subtask);
        verify(subtaskRepository).findByIdAndTask_Id(subtaskId,taskId);
    }

    @Test
    void shouldThrowBadRequestWhenUpdatingSubtaskWithEmptyTitle(){
        //Arrange
        Long taskId = 1L;
        Long subtaskId = 10L;

        Task task = new Task();
        task.setId(taskId);

        Subtask subtask = new Subtask(task,"subtask1");
        subtask.setId(subtaskId);

        UpdateSubtaskRequest request = new UpdateSubtaskRequest();
        request.setTitle("   ");

        when(subtaskRepository.findByIdAndTask_Id(subtaskId, taskId))
                .thenReturn(Optional.of(subtask));

        //Act & Assert
        assertThatThrownBy(() -> subtaskService.updateSubtask(taskId,subtaskId,request))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Subtask title cannot be empty");

        verify(subtaskRepository,never()).save(any(Subtask.class));
        verify(subtaskRepository).findByIdAndTask_Id(subtaskId,taskId);
    }

    @Test
    void shouldThrowNotFoundWhenUpdatingNonexistentSubtask(){
        //Arrange
        Long taskId = 1L;
        Long subtaskId = 10L;

        UpdateSubtaskRequest request = new UpdateSubtaskRequest();

        when(subtaskRepository.findByIdAndTask_Id(subtaskId, taskId))
                .thenReturn(Optional.empty());

        //Act & Assert
        assertThatThrownBy(() -> subtaskService.updateSubtask(taskId,subtaskId,request))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Subtask not found");

        verify(subtaskRepository,never()).save(any(Subtask.class));
        verify(subtaskRepository).findByIdAndTask_Id(subtaskId,taskId);
    }

    @Test
    void shouldDeleteSubtask() {
        //Arrange
        Long taskId = 1L;
        Long subtaskId = 10L;

        Task task = new Task();
        task.setId(taskId);

        Subtask subtask = new Subtask(task,"subtask1");
        subtask.setId(subtaskId);

        when(subtaskRepository.findByIdAndTask_Id(subtaskId, taskId))
                .thenReturn(Optional.of(subtask));

        //Act
        subtaskService.deleteSubtask(taskId, subtaskId);

        //Assert
        verify(subtaskRepository).findByIdAndTask_Id(subtaskId, taskId);
        verify(subtaskRepository).delete(subtask);
    }

    @Test
    void shouldThrowNotFoundWhenDeletingNonexistentSubtask(){
        //Arrange
        Long taskId = 1L;
        Long subtaskId = 10L;

        when(subtaskRepository.findByIdAndTask_Id(subtaskId, taskId))
                .thenReturn(Optional.empty());

        //Act & Assert
        assertThatThrownBy(() -> subtaskService.deleteSubtask(taskId,subtaskId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Subtask not found");

        verify(subtaskRepository,never()).delete(any(Subtask.class));
        verify(subtaskRepository).findByIdAndTask_Id(subtaskId,taskId);
    }

}
