package com.taskmanagement.repository;

import com.taskmanagement.model.Project;
import com.taskmanagement.model.User;
import com.taskmanagement.model.enums.ProjectStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    List<Project> findByCreatedBy(User user);

    List<Project> findByProjectManager(User user);

    List<Project> findByStatus(ProjectStatus status);

    @Query("SELECT p FROM Project p WHERE :user MEMBER OF p.members OR p.createdBy = :user OR p.projectManager = :user")
    List<Project> findProjectsForUser(@Param("user") User user);

    @Query("SELECT p FROM Project p WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Project> findByNameContaining(@Param("name") String name);

    @Query("SELECT p FROM Project p WHERE p.isTemplate = true")
    List<Project> findTemplateProjects();
}
