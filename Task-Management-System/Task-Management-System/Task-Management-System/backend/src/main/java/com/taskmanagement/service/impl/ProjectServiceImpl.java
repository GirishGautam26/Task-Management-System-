package com.taskmanagement.service.impl;

import com.taskmanagement.dto.project.CreateProjectRequest;
import com.taskmanagement.dto.project.ProjectDto;
import com.taskmanagement.dto.project.UpdateProjectRequest;
import com.taskmanagement.exception.ResourceNotFoundException;
import com.taskmanagement.mapper.ProjectMapper;
import com.taskmanagement.model.Project;
import com.taskmanagement.model.User;
import com.taskmanagement.model.enums.ProjectStatus;
import com.taskmanagement.repository.ProjectRepository;
import com.taskmanagement.repository.UserRepository;
import com.taskmanagement.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectServiceImpl implements ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ProjectMapper projectMapper;

    @Override
    @Transactional(readOnly = true)
    public List<ProjectDto> getAllProjects() {
        List<Project> projects = projectRepository.findAll();
        return projects.stream()
            .filter(project -> project.getStatus() != ProjectStatus.PENDING)
            .map(projectMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectDto> getProjectsForUser() {
        // For development: return projects for admin user
        User adminUser = userRepository.findByEmail("admin@example.com").orElse(null);
        if (adminUser != null) {
            List<Project> projects = projectRepository.findProjectsForUser(adminUser);
            return projects.stream()
                .map(projectMapper::toDto)
                .collect(Collectors.toList());
        }
        return List.of(); // Return empty list if admin user not found
    }

    @Override
    @Transactional(readOnly = true)
    public ProjectDto getProjectById(Long id) {
        Project project = projectRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Project", "id", id));

        // Only allow access to projects that are not PENDING
        if (project.getStatus() == ProjectStatus.PENDING) {
            throw new ResourceNotFoundException("Project", "id", id);
        }

        return projectMapper.toDto(project);
    }

    @Override
    @Transactional
    public ProjectDto createProject(CreateProjectRequest createProjectRequest) {
        // For development: use admin user as creator
        User adminUser = userRepository.findByEmail("admin@example.com").orElse(null);
        Project project = projectMapper.toEntity(createProjectRequest);
        project.setCreatedBy(adminUser);

        // Set project manager if specified
        if (createProjectRequest.getProjectManagerId() != null) {
            User projectManager = userRepository.findById(createProjectRequest.getProjectManagerId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", createProjectRequest.getProjectManagerId()));
            project.setProjectManager(projectManager);
        }

        // Add members if specified
        if (createProjectRequest.getMemberIds() != null && !createProjectRequest.getMemberIds().isEmpty()) {
            Set<User> members = createProjectRequest.getMemberIds().stream()
                .map(userId -> userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId)))
                .collect(Collectors.toSet());
            project.setMembers(members);
        }

        Project savedProject = projectRepository.save(project);
        return projectMapper.toDto(savedProject);
    }

    @Override
    @Transactional
    public ProjectDto updateProject(Long id, UpdateProjectRequest updateProjectRequest) {
        Project project = projectRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Project", "id", id));

        projectMapper.updateEntityFromDto(updateProjectRequest, project);

        // Update project manager if specified
        if (updateProjectRequest.getProjectManagerId() != null) {
            User projectManager = userRepository.findById(updateProjectRequest.getProjectManagerId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", updateProjectRequest.getProjectManagerId()));
            project.setProjectManager(projectManager);
        }

        // Update members if specified
        if (updateProjectRequest.getMemberIds() != null) {
            Set<User> members = updateProjectRequest.getMemberIds().stream()
                .map(userId -> userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId)))
                .collect(Collectors.toSet());
            project.setMembers(members);
        }

        Project updatedProject = projectRepository.save(project);
        return projectMapper.toDto(updatedProject);
    }

    @Override
    @Transactional
    public void deleteProject(Long id) {
        Project project = projectRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Project", "id", id));
        projectRepository.delete(project);
    }

    @Override
    @Transactional
    public ProjectDto addMemberToProject(Long projectId, Long userId) {
        Project project = projectRepository.findById(projectId)
            .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        project.addMember(user);
        Project updatedProject = projectRepository.save(project);
        return projectMapper.toDto(updatedProject);
    }

    @Override
    @Transactional
    public ProjectDto removeMemberFromProject(Long projectId, Long userId) {
        Project project = projectRepository.findById(projectId)
            .orElseThrow(() -> new ResourceNotFoundException("Project", "id", projectId));

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        project.removeMember(user);
        Project updatedProject = projectRepository.save(project);
        return projectMapper.toDto(updatedProject);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectDto> getTemplateProjects() {
        List<Project> templates = projectRepository.findTemplateProjects();
        return templates.stream()
            .map(projectMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ProjectDto createProjectFromTemplate(Long templateId, CreateProjectRequest request) {
        projectRepository.findById(templateId)
            .orElseThrow(() -> new ResourceNotFoundException("Project template", "id", templateId));

        // Create new project based on template
        Project project = projectMapper.toEntity(request);
        project.setIsTemplate(false);

        // Copy tasks from template (you might want to implement this)
        // For now, just save the basic project
        Project savedProject = projectRepository.save(project);
        return projectMapper.toDto(savedProject);
    }

    @Override
    @Transactional
    public ProjectDto approveProject(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", id));

        project.setStatus(ProjectStatus.ACTIVE);
        Project updatedProject = projectRepository.save(project);
        return projectMapper.toDto(updatedProject);
    }

    @Override
    @Transactional
    public ProjectDto rejectProject(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project", "id", id));

        project.setStatus(ProjectStatus.CANCELLED);
        Project updatedProject = projectRepository.save(project);
        return projectMapper.toDto(updatedProject);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectDto> getPendingProjects() {
        return projectRepository.findAll().stream()
                .filter(project -> project.getStatus() == ProjectStatus.PENDING)
                .map(projectMapper::toDto)
                .collect(Collectors.toList());
    }
}
