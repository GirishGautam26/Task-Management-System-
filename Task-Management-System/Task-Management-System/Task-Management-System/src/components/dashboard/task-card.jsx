import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Calendar, Clock, Users, MessageSquare, Download, AlertCircle } from "lucide-react";
import { format, differenceInDays, differenceInHours, differenceInMinutes, isPast, isToday, isTomorrow } from "date-fns";
import { AuthService } from "../../lib/auth";
import { TaskService } from "../../lib/tasks";
import { TeamChat } from "../tasks/team-chat";
import { AdminChat } from "../tasks/admin-chat";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../ui/dialog";

export default function TaskCard({ task, onStatusChange, showAssignee = false, users = [] }) {
  const [showTeamChat, setShowTeamChat] = useState(false);
  const [showAdminChat, setShowAdminChat] = useState(false);
  const [countdown, setCountdown] = useState("");
  const authService = AuthService.getInstance();
  const currentUser = authService.getCurrentUser();
  const taskService = TaskService.getInstance();
  const isAdmin = currentUser?.role?.toString().toUpperCase() === 'ADMIN';

  // Error handling for invalid task data
  if (!task) {
    console.error('TaskCard - No task data provided');
    return <div className="p-4 text-center text-muted-foreground">No task data available</div>;
  }

  // Simple debug log for team features - Define variables early
  const isCollaborative = task.assignedTo && Array.isArray(task.assignedTo) && task.assignedTo.length > 1;
  // Force team features to always show for testing
  const showTeamFeatures = true; // Always show for now to test

  // Move all function definitions to the top to avoid hoisting issues
  const getStatusColor = (status) => {
    // Handle both lowercase and uppercase status values from backend
    const normalizedStatus = status?.toString().toLowerCase();
    console.log('getStatusColor - Original status:', status, 'Normalized:', normalizedStatus);
    
    switch (normalizedStatus) {
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "in-progress":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "pending":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      case "submitted":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "overdue":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toString().toLowerCase()) {
      case "high":
        return "destructive";
      case "medium":
        return "default";
      case "low":
        return "secondary";
      default:
        return "default";
    }
  };

  const getTaskCardColor = (task) => {
    // Check if task is overdue first (highest priority)
    // Set due date to end of day (23:59:59) for proper overdue calculation
    const dueDate = task.dueDate ? new Date(task.dueDate) : null;
    if (dueDate) {
      dueDate.setHours(23, 59, 59, 999);
    }
    const isOverdue = dueDate && dueDate < new Date() && task.status !== "completed";
    if (isOverdue) {
      return "bg-red-50 border-red-200 dark:bg-red-950 dark:border-red-800";
    }
    
    // Check if it's a group task with submissions (should be blue for in-progress)
    const hasSubmissions = task.userSubmissions && Object.keys(task.userSubmissions).length > 0;
    const isGroupTask = task.assignedTo && Array.isArray(task.assignedTo) && task.assignedTo.length > 1;
    
    if (isGroupTask && hasSubmissions && task.status !== "completed") {
      return "bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800";
    }
    
    // Check status colors
    switch (task.status?.toString().toLowerCase()) {
      case "completed":
        return "bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800";
      case "in-progress":
        return "bg-blue-50 border-blue-200 dark:bg-blue-950 dark:border-blue-800";
      case "pending":
        return "bg-orange-50 border-orange-200 dark:bg-orange-950 dark:border-orange-800";
      case "submitted":
        return "bg-purple-50 border-purple-200 dark:bg-purple-950 dark:border-purple-800";
      default:
        return "";
    }
  };

  console.log(`TaskCard - Task "${task.title}" - assignedTo:`, task.assignedTo, 'type:', typeof task.assignedTo, 'isCollaborative:', isCollaborative, 'showTeamFeatures:', showTeamFeatures);
  console.log('TaskCard - Full task object:', task);
  console.log('TaskCard - getStatusColor for status:', task.status, 'returns:', getStatusColor(task.status));

  // Countdown timer effect
  useEffect(() => {
    const updateCountdown = () => {
      if (!task.dueDate || task.status === "completed") {
        setCountdown("");
        return;
      }

      const now = new Date();
      // Set due date to end of day (23:59:59)
      const dueDate = new Date(task.dueDate);
      if (isNaN(dueDate.getTime())) {
        setCountdown("");
        return;
      }
      dueDate.setHours(23, 59, 59, 999);

      if (dueDate < now) {
        setCountdown("Overdue");
        return;
      }

      const days = differenceInDays(dueDate, now);
      const hours = differenceInHours(dueDate, now) % 24;
      const minutes = differenceInMinutes(dueDate, now) % 60;

      if (days > 0) {
        setCountdown(`${days}d ${hours}h ${minutes}m`);
      } else if (hours > 0) {
        setCountdown(`${hours}h ${minutes}m`);
      } else if (minutes > 0) {
        setCountdown(`${minutes}m`);
      } else {
        setCountdown("Less than 1m");
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [task.dueDate, task.status]);

  const getNextStatus = (currentStatus) => {
    switch (currentStatus) {
      case "pending":
        return "in-progress";
      case "in-progress":
        return "completed";
      default:
        return null;
    }
  };

  const getTaskProgress = (task) => {
    // For group tasks, calculate based on submissions
    const isGroupTask = task.assignedTo && task.assignedTo.length > 1;
    
    if (isGroupTask && task.userSubmissions) {
      const totalMembers = task.assignedTo.length;
      const submittedCount = Object.keys(task.userSubmissions).length;
      const progress = Math.round((submittedCount / totalMembers) * 100);
      return Math.min(progress, 100);
    }
    
    // For individual tasks, use status-based progress
    switch (task.status) {
      case "completed":
        return 100;
      case "submitted":
        return 75;
      case "in-progress":
        return 50;
      case "pending":
        return 0;
      default:
        return 0;
    }
  };

  const getProgressColor = (progress) => {
    if (progress === 100) return "bg-green-500";
    if (progress >= 75) return "bg-blue-500";
    if (progress >= 50) return "bg-yellow-500";
    if (progress >= 25) return "bg-orange-500";
    return "bg-gray-300";
  };

  const getCompletionTag = (task) => {
    const isGroupTask = task.assignedTo && task.assignedTo.length > 1;
    if (!isGroupTask) return null;

    const totalMembers = task.assignedTo.length;
    const submittedCount = task.userSubmissions ? Object.keys(task.userSubmissions).length : 0;
    const progress = Math.round((submittedCount / totalMembers) * 100);

    let color = "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    let text = `${submittedCount}/${totalMembers} submitted`;
    let glow = false;

    if (progress === 100) {
      color = "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      text = "✓ Complete";
      glow = true;
    } else if (progress >= 75) {
      color = "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      text = `${submittedCount}/${totalMembers} almost done`;
    } else if (progress >= 50) {
      color = "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      text = `${submittedCount}/${totalMembers} in progress`;
    } else if (progress > 0) {
      color = "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
      text = `${submittedCount}/${totalMembers} started`;
    }

    return (
      <Badge 
        variant="outline" 
        className={`text-xs ${color} ${glow ? "shadow-lg shadow-green-200/50 animate-pulse" : ""}`}
      >
        {text}
      </Badge>
    );
  };

  const nextStatus = getNextStatus(task.status);
  // Set due date to end of day (23:59:59) for proper overdue calculation
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  if (dueDate) {
    dueDate.setHours(23, 59, 59, 999);
  }
  const isOverdue = dueDate && dueDate < new Date() && task.status !== "completed";

  return (
    <>
      <Card className={`transition-all hover:shadow-md ${getTaskCardColor(task)} ${isOverdue ? "border-destructive" : ""}`}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg leading-tight">{task.title}</CardTitle>
                <div className="flex gap-1">
                  {showAssignee && task.assignedTo && (
                    <div className="flex -space-x-1">
                      {task.assignedTo.slice(0, 3).map((userId) => (
                        <Avatar key={userId} className="h-5 w-5 border border-background">
                          <AvatarFallback className="text-xs">
                            {users.find(u => String(u.id) === String(userId))?.name?.charAt(0).toUpperCase() || '?'}
                          </AvatarFallback>
                        </Avatar>
                      ))}
                      {task.assignedTo.length > 3 && (
                        <div className="text-xs text-muted-foreground ml-2">
                          +{task.assignedTo.length - 3} more
                        </div>
                      )}
                    </div>
                  )}
                  <div className="flex gap-1">
                    {nextStatus && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          onStatusChange(task.id, nextStatus);
                        }}
                        className="h-8 w-8 p-0 text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                        title={`Mark as ${nextStatus}`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                          <polyline points="22 4 12 14.01 9 11.01"></polyline>
                        </svg>
                      </Button>
                    )}
                    {!isAdmin && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowAdminChat(true);
                        }}
                        className="h-8 w-8 p-0 text-green-600 hover:text-green-700 dark:text-green-400 dark:hover:text-green-300"
                        title="Contact Admin"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10z"></path>
                        </svg>
                      </Button>
                    )}
                    {true && ( // Always show team chat for testing
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowTeamChat(true);
                        }}
                        className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
                        title="Team Chat"
                      >
                        <MessageSquare className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={getPriorityColor(task.priority)} className="text-xs">
                  {task.priority}
                </Badge>
                <Badge className={`text-xs ${getStatusColor(task.status)}`} style={{ 
                  backgroundColor: task.status?.toString().toLowerCase() === 'pending' ? '#fed7aa' : 
                                   task.status?.toString().toLowerCase() === 'completed' ? '#bbf7d0' :
                                   task.status?.toString().toLowerCase() === 'in-progress' ? '#bfdbfe' :
                                   task.status?.toString().toLowerCase() === 'submitted' ? '#e9d5ff' :
                                   '#f3f4f6',
                  color: task.status?.toString().toLowerCase() === 'pending' ? '#9a3412' : 
                         task.status?.toString().toLowerCase() === 'completed' ? '#166534' :
                         task.status?.toString().toLowerCase() === 'in-progress' ? '#1e40af' :
                         task.status?.toString().toLowerCase() === 'submitted' ? '#6b21a8' :
                         '#374151'
                }}>
                    {task.status?.toString().toLowerCase().replace("-", " ") || task.status}
                  </Badge>
                  {task.userSubmissions && currentUser?.id && task.userSubmissions[String(currentUser.id)]?.files?.length > 0 && (
                    <Badge variant="outline" className="text-xs">
                      {task.userSubmissions[String(currentUser.id)].files.length} file(s)
                    </Badge>
                  )}
                {showTeamFeatures && (
                  <Badge variant="outline" className="text-xs flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    Team
                  </Badge>
                )}
                {showTeamFeatures && getCompletionTag(task)}
              </div>
              
              {/* Progress Bar - Always visible for testing */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Progress</span>
                  <span>{getTaskProgress(task)}%</span>
                </div>
                <Progress 
                  value={getTaskProgress(task)} 
                  className="h-2"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {task.description && (
            <CardDescription className="text-sm leading-relaxed">
              {task.description}
            </CardDescription>
          )}

          {true && ( // Always show team section for testing
            <div className="space-y-3 border border-blue-200 p-3 rounded-md bg-blue-50/50">
              <div className="text-xs text-blue-600 font-medium">🚀 Team Features Active ({task.assignedTo?.length || 0} members)</div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">Team Members:</span>
                </div>
                {task.comments && task.comments.length > 0 && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MessageSquare className="h-3 w-3" />
                    {task.comments.length}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {task.assignedTo && task.assignedTo.length > 0 ? (
                  task.assignedTo.map((userId) => {
                    // Handle both string and number comparisons
                    const user = users.find((u) => String(u.id) === String(userId));
                    const userName = user ? user.name : "Unknown User";
                    const userEmail = user ? user.email : "No email";

                    return (
                      <div key={userId} className="flex items-center gap-2 p-2 bg-muted/50 rounded-md">
                        <Avatar className="h-6 w-6 border border-background">
                          <AvatarFallback className="text-xs">
                            {userName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate">{userName}</div>
                          <div className="text-xs text-muted-foreground truncate">{userEmail}</div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-sm text-muted-foreground p-2">No team members assigned</div>
                )}
              </div>

              <div className="flex items-center justify-between md:hidden">
                <div className="flex -space-x-1">
                  {task.assignedTo && task.assignedTo.slice(0, 3).map((userId) => (
                    <Avatar key={userId} className="h-5 w-5 border border-background">
                      <AvatarFallback className="text-xs">
                        {users.find(u => String(u.id) === String(userId))?.name?.charAt(0).toUpperCase() || '?'}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                </div>
                {task.assignedTo && task.assignedTo.length > 3 && (
                  <div className="text-xs text-muted-foreground ml-2">
                    +{task.assignedTo.length - 3} more
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <div className="flex flex-col">
                <span className={isOverdue ? "text-destructive font-medium" : ""}>
                  {task.dueDate ? format(new Date(task.dueDate), "MMM dd, yyyy") : "No due date"}
                </span>
                {countdown && (
                  <div className={`text-xs font-medium flex items-center gap-1 ${
                    isOverdue ? "text-red-600" : 
                    countdown.includes("d") ? "text-orange-600" : 
                    countdown.includes("h") ? "text-yellow-600" : "text-red-600"
                  }`}>
                    <Clock className="h-3 w-3" />
                    {countdown}
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Team Chat Dialog */}
      {showTeamChat && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={(e) => {
            e.stopPropagation();
            setShowTeamChat(false);
          }}
        >
          <div 
            className="bg-background rounded-lg shadow-lg w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Team Chat: {task.title}</h2>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTeamChat(false);
                }}
                className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
              >
                <span className="sr-only">Close</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M18 6 6 18"></path>
                  <path d="m6 6 12 12"></path>
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <TeamChat 
                taskId={task.id} 
                currentUserId={currentUser?.id} 
                isOpen={showTeamChat} 
                onClose={() => setShowTeamChat(false)} 
              />
            </div>
          </div>
        </div>
      )}

      {/* Admin Chat Dialog */}
      {showAdminChat && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          onClick={(e) => {
            e.stopPropagation();
            setShowAdminChat(false);
          }}
        >
          <div 
            className="bg-background rounded-lg shadow-lg w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                <h2 className="text-lg font-semibold">Admin Support: {task.title}</h2>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setShowAdminChat(false);
                }}
                className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
              >
                <span className="sr-only">Close</span>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                  <path d="M18 6 6 18"></path>
                  <path d="m6 6 12 12"></path>
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <AdminChat 
                taskId={task.id} 
                currentUserId={currentUser?.id} 
                isOpen={showAdminChat} 
                onClose={() => setShowAdminChat(false)} 
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
