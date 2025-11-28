package com.taskmanagement.service.impl;

import com.taskmanagement.dto.file.FileAttachmentDto;
import com.taskmanagement.exception.ResourceNotFoundException;
import com.taskmanagement.model.Comment;
import com.taskmanagement.model.FileAttachment;
import com.taskmanagement.model.Task;
import com.taskmanagement.repository.CommentRepository;
import com.taskmanagement.repository.FileAttachmentRepository;
import com.taskmanagement.repository.TaskRepository;
import com.taskmanagement.service.FileAttachmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class FileAttachmentServiceImpl implements FileAttachmentService {
    @Autowired
    private FileAttachmentRepository fileAttachmentRepository;
    @Autowired
    private TaskRepository taskRepository;
    @Autowired
    private CommentRepository commentRepository;

    @Value("${app.file.upload-dir:uploads/}")
    private String uploadDir;

    @Override
    @Transactional
    public FileAttachmentDto uploadToTask(Long taskId, MultipartFile file) {
        Task task = taskRepository.findById(taskId)
            .orElseThrow(() -> new ResourceNotFoundException("Task", "id", taskId));

        try {
            // Create unique filename to avoid conflicts
            String originalFilename = file.getOriginalFilename();
            String fileExtension = getFileExtension(originalFilename);
            String uniqueFilename = UUID.randomUUID().toString() + "." + fileExtension;

            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Save file to disk
            Path filePath = uploadPath.resolve(uniqueFilename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Create file attachment record
            FileAttachment attachment = new FileAttachment();
            attachment.setFilename(originalFilename);
            attachment.setFileType(file.getContentType());
            attachment.setUrl("/api/files/download/" + uniqueFilename);
            attachment.setTask(task);

            FileAttachment saved = fileAttachmentRepository.save(attachment);
            return toDto(saved);

        } catch (IOException e) {
            throw new RuntimeException("Failed to store file: " + file.getOriginalFilename(), e);
        }
    }

    @Override
    @Transactional
    public FileAttachmentDto uploadToComment(Long commentId, MultipartFile file) {
        Comment comment = commentRepository.findById(commentId)
            .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", commentId));

        try {
            // Create unique filename to avoid conflicts
            String originalFilename = file.getOriginalFilename();
            String fileExtension = getFileExtension(originalFilename);
            String uniqueFilename = UUID.randomUUID().toString() + "." + fileExtension;

            // Create upload directory if it doesn't exist
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Save file to disk
            Path filePath = uploadPath.resolve(uniqueFilename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            // Create file attachment record
            FileAttachment attachment = new FileAttachment();
            attachment.setFilename(originalFilename);
            attachment.setFileType(file.getContentType());
            attachment.setUrl("/api/files/download/" + uniqueFilename);
            attachment.setComment(comment);

            FileAttachment saved = fileAttachmentRepository.save(attachment);
            return toDto(saved);

        } catch (IOException e) {
            throw new RuntimeException("Failed to store file: " + file.getOriginalFilename(), e);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public List<FileAttachmentDto> getFilesForTask(Long taskId) {
        return fileAttachmentRepository.findByTaskId(taskId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<FileAttachmentDto> getFilesForComment(Long commentId) {
        return fileAttachmentRepository.findByCommentId(commentId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    /**
     * Get file content for download
     */
    public byte[] getFileContent(String filename) throws IOException {
        Path filePath = Paths.get(uploadDir).resolve(filename);
        if (!Files.exists(filePath)) {
            throw new ResourceNotFoundException("File", "filename", filename);
        }
        return Files.readAllBytes(filePath);
    }

    /**
     * Delete file from storage
     */
    @Transactional
    public void deleteFile(String filename) {
        try {
            Path filePath = Paths.get(uploadDir).resolve(filename);
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            // Log error but don't fail the transaction
            System.err.println("Failed to delete file: " + filename);
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "";
        }
        return filename.substring(filename.lastIndexOf(".") + 1);
    }

    private FileAttachmentDto toDto(FileAttachment attachment) {
        FileAttachmentDto dto = new FileAttachmentDto();
        dto.setId(attachment.getId());
        dto.setFilename(attachment.getFilename());
        dto.setFileType(attachment.getFileType());
        dto.setUrl(attachment.getUrl());
        dto.setTaskId(attachment.getTask() != null ? attachment.getTask().getId() : null);
        dto.setCommentId(attachment.getComment() != null ? attachment.getComment().getId() : null);
        return dto;
    }
}
