package com.taskmanagement.mapper;

import com.taskmanagement.dto.project.CreateProjectRequest;
import com.taskmanagement.dto.project.ProjectDto;
import com.taskmanagement.dto.project.UpdateProjectRequest;
import com.taskmanagement.model.Project;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class ProjectMapper {

    private final UserMapper userMapper;

    public ProjectDto toDto(Project project) {
        if (project == null) {
            return null;
        }
        ProjectDto dto = new ProjectDto();
        dto.setId(project.getId());
        dto.setName(project.getName());
        dto.setDescription(project.getDescription());
        dto.setStatus(project.getStatus());
        dto.setStartDate(project.getStartDate());
        dto.setEndDate(project.getEndDate());
        dto.setColor(project.getColor());
        dto.setIsTemplate(project.getIsTemplate());
        dto.setCreatedAt(project.getCreatedAt());
        dto.setUpdatedAt(project.getUpdatedAt());

        if (project.getCreatedBy() != null) {
            dto.setCreatedBy(userMapper.toDto(project.getCreatedBy()));
        }
        if (project.getProjectManager() != null) {
            dto.setProjectManager(userMapper.toDto(project.getProjectManager()));
        }
        if (project.getMembers() != null) {
            dto.setMembers(project.getMembers().stream()
                .map(userMapper::toDto)
                .collect(java.util.stream.Collectors.toSet()));
        }

        return dto;
    }

    public Project toEntity(CreateProjectRequest createProjectRequest) {
        if (createProjectRequest == null) {
            return null;
        }
        Project project = new Project();
        project.setName(createProjectRequest.getName());
        project.setDescription(createProjectRequest.getDescription());
        project.setStatus(createProjectRequest.getStatus());
        project.setStartDate(createProjectRequest.getStartDate());
        project.setEndDate(createProjectRequest.getEndDate());
        project.setColor(createProjectRequest.getColor());
        project.setIsTemplate(createProjectRequest.getIsTemplate());
        return project;
    }

    public void updateEntityFromDto(UpdateProjectRequest updateProjectRequest, Project project) {
        if (updateProjectRequest == null || project == null) {
            return;
        }
        if (updateProjectRequest.getName() != null) {
            project.setName(updateProjectRequest.getName());
        }
        if (updateProjectRequest.getDescription() != null) {
            project.setDescription(updateProjectRequest.getDescription());
        }
        if (updateProjectRequest.getStatus() != null) {
            project.setStatus(updateProjectRequest.getStatus());
        }
        if (updateProjectRequest.getStartDate() != null) {
            project.setStartDate(updateProjectRequest.getStartDate());
        }
        if (updateProjectRequest.getEndDate() != null) {
            project.setEndDate(updateProjectRequest.getEndDate());
        }
        if (updateProjectRequest.getColor() != null) {
            project.setColor(updateProjectRequest.getColor());
        }
        if (updateProjectRequest.getIsTemplate() != null) {
            project.setIsTemplate(updateProjectRequest.getIsTemplate());
        }
    }
}
