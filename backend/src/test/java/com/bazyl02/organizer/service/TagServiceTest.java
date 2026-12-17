package com.bazyl02.organizer.service;

import com.bazyl02.organizer.model.Tag;
import com.bazyl02.organizer.model.Task;
import com.bazyl02.organizer.repository.TagRepository;
import com.bazyl02.organizer.repository.TaskRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.ArgumentCaptor;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TagServiceTest {

    @Mock
    private TagRepository tagRepository;

    @Mock
    private TaskRepository taskRepository;

    @InjectMocks
    private TagService tagService;

    @Test
    void shouldReturnAllTags(){
        // Arrange
        List<Tag> tags = List.of(
                new Tag("tag1"),
                new Tag("tag2")
        );

        when(tagRepository.findAll())
                .thenReturn(tags);

        //Act
        List<Tag> result = tagService.getAllTags();

        //Assert
        assertThat(result).hasSize(2);
        assertThat(result).isEqualTo(tags);

        verify(tagRepository).findAll();
    }

    @Test
    void shouldCreateTag(){
        // Arrange
        String tagName = "New Tag";
        String normalizedName = "new tag";

        Tag newTag = new Tag(normalizedName);

        when(tagRepository.save(any(Tag.class)))
                .thenReturn(newTag);

        when(tagRepository.findByName(normalizedName))
                .thenReturn(Optional.empty());

        //Act
        Tag result = tagService.getOrCreateTag(tagName);

        // Assert
        assertThat(result).isEqualTo(newTag);

        verify(tagRepository).findByName(normalizedName);
        verify(tagRepository).save(any(Tag.class));
    }

    @Test
    void shouldNormalizeTagName(){
        // Arrange
        String tagName = "  NeW TAg  ";
        String normalizedName = "new tag";

        Tag newTag = new Tag(normalizedName);

        when(tagRepository.findByName(normalizedName))
                .thenReturn(Optional.empty());

        when(tagRepository.save(any(Tag.class)))
                .thenReturn(newTag);
        //Act
        tagService.getOrCreateTag(tagName);

        // Assert
        ArgumentCaptor<Tag> tagCaptor = ArgumentCaptor.forClass(Tag.class);

        verify(tagRepository).save(tagCaptor.capture());

        assertThat(tagCaptor.getValue().getName()).isEqualTo(normalizedName);
    }

    @Test
    void shouldReturnExistingTag(){
        // Arrange
        String tagName = "New Tag";
        String normalizedName = "new tag";

        Tag existingTag = new Tag(normalizedName);

        when(tagRepository.findByName(normalizedName))
                .thenReturn(Optional.of(existingTag));
        //Act
        Tag result = tagService.getOrCreateTag(tagName);

        assertThat(result).isEqualTo(existingTag);

        verify(tagRepository).findByName(normalizedName);
        verify(tagRepository, never()).save(any(Tag.class));
    }

    @Test
    void shouldThrowBadRequestWhenGettingTagWithNullName(){
        assertThatThrownBy(() -> tagService.getOrCreateTag(null))
                .isInstanceOf(ResponseStatusException.class)
                .satisfies(exception ->
                        assertThat(((ResponseStatusException) exception).getStatusCode())
                                .isEqualTo(HttpStatus.BAD_REQUEST)
                );

        verifyNoInteractions(tagRepository);
    }

    @Test
    void shouldThrowBadRequestWhenGettingTagWithEmptyName(){
        assertThatThrownBy(() -> tagService.getOrCreateTag(""))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Tag name cannot be empty");

        verifyNoInteractions(tagRepository);
    }

    @Test
    void shouldThrowBadRequestWhenGettingTagWithTooLongName(){
        String longName = "a".repeat(51);

        assertThatThrownBy(() -> tagService.getOrCreateTag(longName))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Tag name cannot exceed 50 characters");

        verifyNoInteractions(tagRepository);
    }

    @Test
    void shouldDeleteTagWithoutAnyTasks(){
        // Arrange
        Long tagId = 1L;

        Tag tag = new Tag("tag1");

        when(tagRepository.findById(tagId))
                .thenReturn(Optional.of(tag));

        when(taskRepository.findByTags_Id(tagId))
                .thenReturn(List.of());

        //Act
        tagService.deleteTag(tagId);

        //Assert
        verify(tagRepository).findById(tagId);
        verify(taskRepository).findByTags_Id(tagId);
        verify(tagRepository).delete(tag);
    }

    @Test
    void shouldDeleteTagWithAssociatedTasks(){
        // Arrange
        Long tagId = 1L;

        Tag tag = new Tag("tag1");

        Task task1 = new Task();
        task1.setTags(new HashSet<>(Set.of(tag)));

        Task task2 = new Task();
        task2.setTags(new HashSet<>(Set.of(tag)));

        when(tagRepository.findById(tagId))
                .thenReturn(Optional.of(tag));

        when(taskRepository.findByTags_Id(tagId))
                .thenReturn(List.of(task1,task2));

        //Act
        tagService.deleteTag(tagId);

        //Assert
        assertThat(task1.getTags()).doesNotContain(tag);
        assertThat(task2.getTags()).doesNotContain(tag);

        verify(tagRepository).delete(tag);
    }

    @Test
    void shouldThrowNotFoundWhenDeletingNonexistentTag(){
        // Arrange
        Long tagId = 42L;

        when(tagRepository.findById(tagId))
                .thenReturn(Optional.empty());

        //Act & Assert
        assertThatThrownBy(() -> tagService.deleteTag(tagId))
                .isInstanceOf(ResponseStatusException.class)
                .hasMessageContaining("Tag not found");

        verifyNoInteractions(taskRepository);
        verify(tagRepository, never()).delete(any(Tag.class));
    }

}
