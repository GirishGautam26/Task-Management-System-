package com.taskmanagement.dto.chat;

public class SendChatMessageRequest {
    private String content;
    private Long receiverId;

    // Getters and setters
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public Long getReceiverId() { return receiverId; }
    public void setReceiverId(Long receiverId) { this.receiverId = receiverId; }
}
