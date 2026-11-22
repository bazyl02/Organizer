package com.bazyl02.organizer.repository;

import com.bazyl02.organizer.model.Tag;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TagRepository extends JpaRepository<Tag,Long> {
        Optional<Tag> findByName(String name);
        boolean existsByNameIgnoreCase(String name);
}
