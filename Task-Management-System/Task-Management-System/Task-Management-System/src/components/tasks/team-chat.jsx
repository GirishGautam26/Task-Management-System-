import { useState, useEffect, useRef } from "react";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { ScrollArea } from "../ui/scroll-area";
import { AuthService } from "../../lib/auth";
import { format } from "date-fns";

export function TeamChat({ taskId, currentUserId, isOpen, onClose }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef(null);
  const authService = AuthService.getInstance();

  // Mock function to simulate fetching messages
  const fetchMessages = () => {
    // In a real app, you would fetch messages from your backend
    // For now, we'll use localStorage to persist messages
    const savedMessages = localStorage.getItem(`teamChat_${taskId}`);
    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    }
    setIsLoading(false);
  };

  useEffect(() => {
    if (isOpen) {
      fetchMessages();
      // Set up polling to check for new messages
      const interval = setInterval(fetchMessages, 5000);
      return () => clearInterval(interval);
    }
  }, [taskId, isOpen]);

  useEffect(() => {
    // Scroll to bottom when messages change
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const user = authService.getCurrentUser();
    if (!user) return;

    const message = {
      id: Date.now().toString(),
      taskId,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      content: newMessage.trim(),
      timestamp: new Date().toISOString(),
    };

    // Save to local storage
    const updatedMessages = [...messages, message];
    localStorage.setItem(`teamChat_${taskId}`, JSON.stringify(updatedMessages));
    
    setMessages(updatedMessages);
    setNewMessage("");
  };

  if (!isOpen) return null;

  const handleDialogClick = (e) => {
    // Prevent clicks inside the dialog from closing it
    e.stopPropagation();
  };

  return (
    <div className="border rounded-lg overflow-hidden bg-card" onClick={handleDialogClick}>
      <div className="p-3 border-b flex items-center justify-between bg-muted/50">
        <h4 className="font-medium">Team Chat</h4>
        <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0">
          ×
        </Button>
      </div>
      <ScrollArea className="h-64 p-3">
        {isLoading ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            Loading messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-center p-4">
            No messages yet. Start the conversation!
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => {
              const isCurrentUser = message.userId === currentUserId;
              return (
                <div
                  key={message.id}
                  className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`flex max-w-[80%] gap-2 ${isCurrentUser ? "flex-row-reverse" : ""}`}
                  >
                    {!isCurrentUser && (
                      <Avatar className="h-8 w-8 mt-1">
                        <AvatarFallback>
                          {message.userName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div>
                      <div
                        className={`rounded-lg px-3 py-2 ${
                          isCurrentUser
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted"
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                      </div>
                      <div
                        className={`text-xs mt-1 text-muted-foreground ${
                          isCurrentUser ? "text-right" : "text-left"
                        }`}
                      >
                        {format(new Date(message.timestamp), "h:mm a")}
                        {!isCurrentUser && ` • ${message.userName.split(' ')[0]}`}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </ScrollArea>
      <div className="p-3 border-t">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1"
          />
          <Button type="submit" disabled={!newMessage.trim()}>
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}
