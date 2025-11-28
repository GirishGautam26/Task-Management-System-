package com.taskmanagement.controller;

import com.taskmanagement.dto.file.FileAttachmentDto;
import com.taskmanagement.service.FileAttachmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/files")
public class FileAttachmentController {
    @Autowired
    private FileAttachmentService fileAttachmentService;

    @PostMapping("/task/{taskId}")
    public ResponseEntity<FileAttachmentDto> uploadToTask(@PathVariable Long taskId, @RequestParam("file") MultipartFile file) {
        FileAttachmentDto dto = fileAttachmentService.uploadToTask(taskId, file);
        return ResponseEntity.ok(dto);
    }

    @PostMapping("/comment/{commentId}")
    public ResponseEntity<FileAttachmentDto> uploadToComment(@PathVariable Long commentId, @RequestParam("file") MultipartFile file) {
        FileAttachmentDto dto = fileAttachmentService.uploadToComment(commentId, file);
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/task/{taskId}")
    public ResponseEntity<List<FileAttachmentDto>> getFilesForTask(@PathVariable Long taskId) {
        List<FileAttachmentDto> files = fileAttachmentService.getFilesForTask(taskId);
        return ResponseEntity.ok(files);
    }

    @GetMapping("/comment/{commentId}")
    public ResponseEntity<List<FileAttachmentDto>> getFilesForComment(@PathVariable Long commentId) {
        List<FileAttachmentDto> files = fileAttachmentService.getFilesForComment(commentId);
        return ResponseEntity.ok(files);
    }

    @GetMapping("/download/{filename}")
    public ResponseEntity<byte[]> downloadFile(@PathVariable String filename) {
        try {
            byte[] fileContent = fileAttachmentService.getFileContent(filename);

            return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .body(fileContent);

        } catch (IOException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
