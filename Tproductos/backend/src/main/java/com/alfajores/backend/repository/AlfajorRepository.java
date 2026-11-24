package com.alfajores.backend.repository;

import com.alfajores.backend.model.Alfajor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AlfajorRepository extends JpaRepository<Alfajor, Long> {
    
}