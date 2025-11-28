package com.taskmanagement.service;

import com.taskmanagement.dto.file.FileAttachmentDto;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface FileAttachmentService {
    FileAttachmentDto uploadToTask(Long taskId, MultipartFile file);
    FileAttachmentDto uploadToComment(Long commentId, MultipartFile file);
    List<FileAttachmentDto> getFilesForTask(Long taskId);
    List<FileAttachmentDto> getFilesForComment(Long commentId);
    byte[] getFileContent(String filename) throws IOException;
}
