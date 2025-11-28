package com.taskmanagement.controller;

import com.taskmanagement.dto.chat.ChatMessageDto;
import com.taskmanagement.dto.chat.SendChatMessageRequest;
import com.taskmanagement.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {
    @Autowired
    private ChatService chatService;

    @PostMapping("/send")
    public ResponseEntity<ChatMessageDto> sendMessage(
            @RequestParam Long senderId,
            @RequestBody SendChatMessageRequest request) {
        ChatMessageDto message = chatService.sendMessage(senderId, request);
        return ResponseEntity.ok(message);
    }

    @GetMapping("/between/{userId}")
    public ResponseEntity<List<ChatMessageDto>> getMessagesBetween(
            @RequestParam Long currentUserId,
            @PathVariable Long userId) {
        List<ChatMessageDto> messages = chatService.getMessagesBetween(currentUserId, userId);
        return ResponseEntity.ok(messages);
    }

    @GetMapping("/received")
    public ResponseEntity<List<ChatMessageDto>> getReceivedMessages(
            @RequestParam Long receiverId) {
        List<ChatMessageDto> messages = chatService.getReceivedMessages(receiverId);
        return ResponseEntity.ok(messages);
    }

    @GetMapping("/sent")
    public ResponseEntity<List<ChatMessageDto>> getSentMessages(
            @RequestParam Long senderId) {
        List<ChatMessageDto> messages = chatService.getSentMessages(senderId);
        return ResponseEntity.ok(messages);
    }
}
