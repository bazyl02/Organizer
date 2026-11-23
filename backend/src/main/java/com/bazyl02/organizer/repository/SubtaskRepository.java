package com.bazyl02.organizer.repository;

import com.bazyl02.organizer.model.Subtask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SubtaskRepository extends JpaRepository<Subtask,Long> {

    List<Subtask> findByTaskId(Long taskId);

    Optional<Subtask> findByIdAndTask_Id(Long id, Long taskId);
}
