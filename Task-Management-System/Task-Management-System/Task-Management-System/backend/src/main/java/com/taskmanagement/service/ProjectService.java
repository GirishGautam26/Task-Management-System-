package com.taskmanagement.service;

import com.taskmanagement.dto.project.CreateProjectRequest;
import com.taskmanagement.dto.project.ProjectDto;
import com.taskmanagement.dto.project.UpdateProjectRequest;

import java.util.List;

public interface ProjectService {
    List<ProjectDto> getAllProjects();
    List<ProjectDto> getProjectsForUser();
    ProjectDto getProjectById(Long id);
    ProjectDto createProject(CreateProjectRequest createProjectRequest);
    ProjectDto updateProject(Long id, UpdateProjectRequest updateProjectRequest);
    void deleteProject(Long id);
    ProjectDto addMemberToProject(Long projectId, Long userId);
    ProjectDto removeMemberFromProject(Long projectId, Long userId);
    List<ProjectDto> getTemplateProjects();
    ProjectDto createProjectFromTemplate(Long templateId, CreateProjectRequest request);
    ProjectDto approveProject(Long id);
    ProjectDto rejectProject(Long id);
    List<ProjectDto> getPendingProjects();
}
