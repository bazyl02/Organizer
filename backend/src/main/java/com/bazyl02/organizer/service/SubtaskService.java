package com.bazyl02.organizer.service;

import com.bazyl02.organizer.dto.CreateSubtaskRequest;
import com.bazyl02.organizer.dto.SubtaskResponse;
import com.bazyl02.organizer.dto.UpdateSubtaskRequest;
import com.bazyl02.organizer.model.Subtask;
import com.bazyl02.organizer.model.Task;
import com.bazyl02.organizer.repository.SubtaskRepository;
import com.bazyl02.organizer.repository.TaskRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class SubtaskService {

    private final SubtaskRepository subtaskRepository;
    private final TaskRepository taskRepository;


    public SubtaskService(SubtaskRepository subtaskRepository, TaskRepository taskRepository) {
        this.subtaskRepository = subtaskRepository;
        this.taskRepository = taskRepository;
    }

    @Transactional(readOnly = true)
    public List<SubtaskResponse> getSubtasks(Long taskId){

        if(!taskRepository.existsById(taskId)){
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Task not found"
            );
        }

        return subtaskRepository
                .findByTaskId(taskId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public SubtaskResponse createSubtask(Long taskId, CreateSubtaskRequest request){

        Task task = taskRepository.findById(taskId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,"Task not found"));

        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Subtask title cannot be empty"
            );
        }

        Subtask subtask = new Subtask(task,request.getTitle());

        Subtask savedSubtask = subtaskRepository.save(subtask);

        return toResponse(savedSubtask);
    }

    @Transactional
    public SubtaskResponse updateSubtask(Long taskId, Long id, UpdateSubtaskRequest request){

        Subtask subtask = findSubtask(taskId,id);

        if(request.getTitle() != null){
            if(request.getTitle().isBlank()){
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Subtask title cannot be empty"
                );
            }

            subtask.setTitle(request.getTitle().trim());
        }

        if (request.isCompleted() != null) {
            subtask.setCompleted(request.isCompleted());
        }

        Subtask savedSubtask = subtaskRepository.save(subtask);

        return toResponse(savedSubtask);
    }

    @Transactional
    public void deleteSubtask(Long taskId, Long id) {
        Subtask subtask = findSubtask(taskId, id);
        subtaskRepository.delete(subtask);
    }

    private Subtask findSubtask(Long taskId, Long subtaskId) {
        return subtaskRepository.findByIdAndTask_Id(subtaskId, taskId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Subtask not found"
                ));
    }

    private SubtaskResponse toResponse(Subtask subtask){
        SubtaskResponse response = new SubtaskResponse();

        response.setId(subtask.getId());
        response.setTitle(subtask.getTitle());
        response.setCompleted(subtask.isCompleted());

        return  response;
    }
}
