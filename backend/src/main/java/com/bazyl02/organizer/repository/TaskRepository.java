package com.bazyl02.organizer.repository;

import com.bazyl02.organizer.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task,Long> {

}
