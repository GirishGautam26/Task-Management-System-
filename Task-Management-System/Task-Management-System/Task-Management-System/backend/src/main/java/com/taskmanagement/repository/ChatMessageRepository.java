package com.taskmanagement.repository;

import com.taskmanagement.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findBySenderIdAndReceiverId(Long senderId, Long receiverId);
    List<ChatMessage> findByReceiverId(Long receiverId);
    List<ChatMessage> findBySenderId(Long senderId);
}
