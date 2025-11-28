package com.taskmanagement.controller;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.annotation.SubscribeMapping;
import org.springframework.stereotype.Controller;
import org.springframework.messaging.handler.annotation.Payload;

@Controller
public class WebSocketChatController {

    @MessageMapping("/chat.sendMessage")
    @SendTo("/topic/public")
    public String sendMessage(@Payload String message, SimpMessageHeaderAccessor headerAccessor) {
        // You can map to DTO and persist if needed
        return message;
    }

    @SubscribeMapping("/topic/public")
    public String subscribe() {
        return "Subscribed to public chat";
    }
}
