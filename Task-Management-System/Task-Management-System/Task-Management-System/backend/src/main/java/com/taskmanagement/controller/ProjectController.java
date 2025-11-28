package com.taskmanagement.controller;

import com.taskmanagement.dto.project.CreateProjectRequest;
import com.taskmanagement.dto.project.ProjectDto;
import com.taskmanagement.dto.project.UpdateProjectRequest;
import com.taskmanagement.service.ProjectService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
@Tag(name = "Projects", description = "Project management APIs")
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    @Operation(summary = "Get all projects for the current user")
    public ResponseEntity<List<ProjectDto>> getProjectsForUser() {
        return ResponseEntity.ok(projectService.getProjectsForUser());
    }

    @GetMapping("/all")
    @Operation(summary = "Get all projects")
    public ResponseEntity<List<ProjectDto>> getAllProjects() {
        return ResponseEntity.ok(projectService.getAllProjects());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get project by ID")
    public ResponseEntity<ProjectDto> getProjectById(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getProjectById(id));
    }

    @PostMapping
    @Operation(summary = "Create a new project")
    public ResponseEntity<ProjectDto> createProject(@Valid @RequestBody CreateProjectRequest createProjectRequest) {
        return ResponseEntity.ok(projectService.createProject(createProjectRequest));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a project")
    public ResponseEntity<ProjectDto> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProjectRequest updateProjectRequest) {
        return ResponseEntity.ok(projectService.updateProject(id, updateProjectRequest));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a project")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{projectId}/members/{userId}")
    @Operation(summary = "Add a member to a project")
    public ResponseEntity<ProjectDto> addMemberToProject(
            @PathVariable Long projectId,
            @PathVariable Long userId) {
        return ResponseEntity.ok(projectService.addMemberToProject(projectId, userId));
    }

    @DeleteMapping("/{projectId}/members/{userId}")
    @Operation(summary = "Remove a member from a project")
    public ResponseEntity<ProjectDto> removeMemberFromProject(
            @PathVariable Long projectId,
            @PathVariable Long userId) {
        return ResponseEntity.ok(projectService.removeMemberFromProject(projectId, userId));
    }

    @GetMapping("/templates")
    @Operation(summary = "Get all project templates")
    public ResponseEntity<List<ProjectDto>> getTemplateProjects() {
        return ResponseEntity.ok(projectService.getTemplateProjects());
    }

    @PostMapping("/from-template/{templateId}")
    @Operation(summary = "Create a project from a template")
    public ResponseEntity<ProjectDto> createProjectFromTemplate(
            @PathVariable Long templateId,
            @Valid @RequestBody CreateProjectRequest request) {
        return ResponseEntity.ok(projectService.createProjectFromTemplate(templateId, request));
    }

    @PutMapping("/{id}/approve")
    @Operation(summary = "Approve project (admin only)")
    public ResponseEntity<ProjectDto> approveProject(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.approveProject(id));
    }

    @PutMapping("/{id}/reject")
    @Operation(summary = "Reject project (admin only)")
    public ResponseEntity<ProjectDto> rejectProject(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.rejectProject(id));
    }

    @GetMapping("/pending")
    @Operation(summary = "Get all pending projects for approval (admin only)")
    public ResponseEntity<List<ProjectDto>> getPendingProjects() {
        return ResponseEntity.ok(projectService.getPendingProjects());
    }
}
