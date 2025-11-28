package com.taskmanagement.service;

import com.taskmanagement.dto.chat.ChatMessageDto;
import com.taskmanagement.dto.chat.SendChatMessageRequest;

import java.util.List;

public interface ChatService {
    ChatMessageDto sendMessage(Long senderId, SendChatMessageRequest request);
    List<ChatMessageDto> getMessagesBetween(Long userId1, Long userId2);
    List<ChatMessageDto> getReceivedMessages(Long receiverId);
    List<ChatMessageDto> getSentMessages(Long senderId);
}
