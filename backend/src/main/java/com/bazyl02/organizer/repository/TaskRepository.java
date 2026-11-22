package com.bazyl02.organizer.repository;

import com.bazyl02.organizer.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task,Long> {
    List<Task> findByTags_Id(Long tagId);

    @Query("SELECT DISTINCT t FROM Task t LEFT JOIN FETCH t.tags")
    List<Task> findAllWithTags();

    @Query("""
    SELECT DISTINCT t
    FROM Task t
    LEFT JOIN FETCH t.tags
    WHERE t.id = :id
    """)
    Optional<Task> findByIdWithTags(@Param("id") Long id);
}
