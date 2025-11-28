package com.taskmanagement.service.impl;

import com.taskmanagement.dto.chat.ChatMessageDto;
import com.taskmanagement.dto.chat.SendChatMessageRequest;
import com.taskmanagement.model.ChatMessage;
import com.taskmanagement.repository.ChatMessageRepository;
import com.taskmanagement.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ChatServiceImpl implements ChatService {
    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Override
    public ChatMessageDto sendMessage(Long senderId, SendChatMessageRequest request) {
        ChatMessage message = new ChatMessage();
        message.setContent(request.getContent());
        message.setSenderId(senderId);
        message.setReceiverId(request.getReceiverId());
        message.setSentAt(new Timestamp(System.currentTimeMillis()));
        ChatMessage saved = chatMessageRepository.save(message);
        return toDto(saved);
    }

    @Override
    public List<ChatMessageDto> getMessagesBetween(Long userId1, Long userId2) {
        List<ChatMessage> messages = chatMessageRepository.findBySenderIdAndReceiverId(userId1, userId2);
        messages.addAll(chatMessageRepository.findBySenderIdAndReceiverId(userId2, userId1));
        return messages.stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    public List<ChatMessageDto> getReceivedMessages(Long receiverId) {
        return chatMessageRepository.findByReceiverId(receiverId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    public List<ChatMessageDto> getSentMessages(Long senderId) {
        return chatMessageRepository.findBySenderId(senderId)
                .stream().map(this::toDto).collect(Collectors.toList());
    }

    private ChatMessageDto toDto(ChatMessage message) {
        ChatMessageDto dto = new ChatMessageDto();
        dto.setId(message.getId());
        dto.setContent(message.getContent());
        dto.setSenderId(message.getSenderId());
        dto.setReceiverId(message.getReceiverId());
        dto.setSentAt(message.getSentAt());
        return dto;
    }
}
