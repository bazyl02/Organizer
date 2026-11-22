package com.bazyl02.organizer.controller;

import com.bazyl02.organizer.dto.CreateTagRequest;
import com.bazyl02.organizer.model.Tag;
import com.bazyl02.organizer.service.TagService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tags")
public class TagController {
    private final TagService tagService;

    public TagController(TagService tagService){
        this.tagService = tagService;
    }

    @GetMapping
    public List<Tag> getAllTags(){
        return tagService.getAllTags();
    }

    @PostMapping
    public Tag createTag(@RequestBody CreateTagRequest request){
        return tagService.getOrCreateTag(request.getName());
    }

    @DeleteMapping("/{id}")
    public void deleteTag(@PathVariable Long id){
        tagService.deleteTag(id);
    }

}
