package com.bazyl02.organizer.service;

import com.bazyl02.organizer.model.Tag;
import com.bazyl02.organizer.model.Task;
import com.bazyl02.organizer.repository.TagRepository;
import com.bazyl02.organizer.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class TagService {
    private final TagRepository tagRepository;
    private final TaskRepository taskRepository;

    public  TagService(TagRepository tagRepository, TaskRepository taskRepository){
        this.tagRepository = tagRepository;
        this.taskRepository = taskRepository;
    }

    public List<Tag> getAllTags(){
        return tagRepository.findAll();
    }

    @Transactional
    public Tag getOrCreateTag(String name){
        String normalizedName = normalizeName(name);

        return tagRepository
                .findByName(normalizedName)
                .orElseGet(() ->
                        tagRepository.save(new Tag(normalizedName))
                );

    }

    @Transactional
    public void deleteTag(Long id) {
        Tag tag = tagRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Tag not found"
                        )
                );

        List<Task> tasks = taskRepository.findByTags_Id(id);

        for(Task task : tasks){
            task.getTags().remove(tag);
        }

        tagRepository.delete(tag);
    }


    private String normalizeName(String name) {
        if (name == null || name.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tag name cannot be empty"
            );
        }

        String normalized = name.trim().toLowerCase();

        if (normalized.length() > 50) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tag name cannot exceed 50 characters"
            );
        }

        return normalized;
    }
}
