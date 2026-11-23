package com.bazyl02.organizer.controller;

import com.bazyl02.organizer.dto.CreateSubtaskRequest;
import com.bazyl02.organizer.dto.SubtaskResponse;
import com.bazyl02.organizer.dto.UpdateSubtaskRequest;
import com.bazyl02.organizer.service.SubtaskService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks/{taskId}/subtasks")
public class SubtaskController {
    private final SubtaskService subtaskService;


    public SubtaskController(SubtaskService subtaskService) {
        this.subtaskService = subtaskService;
    }

    @GetMapping
    public List<SubtaskResponse> getSubtasks(
            @PathVariable Long taskId
    ) {
        return subtaskService.getSubtasks(taskId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SubtaskResponse createSubtask(
            @PathVariable Long taskId,
            @RequestBody CreateSubtaskRequest request
    ) {
        return subtaskService.createSubtask(taskId, request);
    }

    @PatchMapping("/{subtaskId}")
    public SubtaskResponse updateSubtask(
            @PathVariable Long taskId,
            @PathVariable Long subtaskId,
            @RequestBody UpdateSubtaskRequest request
    ) {
        return subtaskService.updateSubtask(
                taskId, subtaskId, request
        );
    }

    @DeleteMapping("/{subtaskId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSubtask(
            @PathVariable Long taskId,
            @PathVariable Long subtaskId
    ) {
        subtaskService.deleteSubtask(taskId, subtaskId);
    }
}
