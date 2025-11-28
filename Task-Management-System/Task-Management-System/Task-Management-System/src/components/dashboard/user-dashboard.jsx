import { useState, useEffect } from "react";
import { useAuth } from "../../hooks/use-auth";
import { TaskService } from "../../lib/tasks";
import { AuthService } from "../../lib/auth";
import { StatsOverview } from "./stats-overview";
import TaskCard from "./task-card";
import { TaskDetailsModal } from "../tasks/task-details-modal";
import { TaskFilters } from "../tasks/task-filters";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Badge } from "../ui/badge";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Progress } from "../ui/progress";
import { LogOut, RefreshCw, Users, MessageSquare } from "lucide-react";

export function UserDashboard() {
	const { authState, logout } = useAuth();
	const [tasks, setTasks] = useState([]);
	const [filteredTasks, setFilteredTasks] = useState([]);
	const [users, setUsers] = useState([]);
	const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
	const [isLoading, setIsLoading] = useState(true);
	const [selectedTask, setSelectedTask] = useState(null);
	const [isModalOpen, setIsModalOpen] = useState(false);

	// Debug logging
	console.log('UserDashboard render - authState:', authState);
	console.log('UserDashboard render - authState.user:', authState.user);
	console.log('UserDashboard render - authState.isAuthenticated:', authState.isAuthenticated);
	console.log('UserDashboard render - authState.isLoading:', authState.isLoading);
	
	// Additional debugging for userId
	if (authState.user) {
		console.log('✅ User is authenticated with ID:', authState.user.id);
		console.log('✅ User ID type:', typeof authState.user.id);
	} else {
		console.log('❌ No authenticated user found');
	}

	// Filter states
	const [searchTerm, setSearchTerm] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");
	const [priorityFilter, setPriorityFilter] = useState("all");
	const [isSearching, setIsSearching] = useState(false);

	const taskService = TaskService.getInstance();
	const authService = AuthService.getInstance();

	const loadTasks = async () => {
		console.log('🔄 UserDashboard.loadTasks - CALLED');
		setIsLoading(true);
		if (authState.user) {
			// Load users from backend
			try {
				const response = await fetch('http://localhost:9191/api/users/all', {
					headers: {
						'Content-Type': 'application/json',
					},
				});
				if (response.ok) {
					const usersData = await response.json();
					console.log('UserDashboard - Users loaded from backend:', usersData);
					setUsers(usersData);
				}
			} catch (error) {
				console.error('Failed to load users:', error);
			}

			// Load tasks from TaskService (which includes localStorage + backend)
			console.log('UserDashboard - Loading tasks from TaskService...');
			console.log('UserDashboard - Checking localStorage before loading:', localStorage.getItem('task_management_tasks'));
			const userTasks = taskService.getTasksForUser(authState.user.id);
			console.log('UserDashboard - User ID:', authState.user.id);
			console.log('UserDashboard - User tasks after loading:', userTasks);
			setTasks(userTasks);
			
			// Calculate stats directly from the user's tasks
			const userStats = {
				total: userTasks.length,
				pending: userTasks.filter((t) => t.status === "pending").length,
				inProgress: userTasks.filter((t) => t.status === "in-progress").length,
				submitted: userTasks.filter((t) => t.status === "submitted").length,
				completed: userTasks.filter((t) => t.status === "completed").length,
			};
			
			// Debug logging
			console.log('UserDashboard - User tasks:', userTasks);
			console.log('UserDashboard - Calculated stats:', userStats);
			
			setStats(userStats);
		}
		setIsLoading(false);
	};

	useEffect(() => {
		loadTasks();
	}, [authState.user]);

	// DISABLED: Polling mechanism was interfering with submissions
	// useEffect(() => {
	// 	if (!authState.user) return;

	// 	const interval = setInterval(() => {
	// 		console.log('⏰ Polling check - every 5 seconds');
	// 		// Check if tasks have been updated by comparing last updated time
	// 		const currentTasks = taskService.getTasksForUser(authState.user.id);
	// 		const hasUpdates = currentTasks.some((task, index) => {
	// 			const currentTask = tasks[index];
	// 			// Don't reload if task is submitted (preserves user submissions)
	// 			if (currentTask && currentTask.status === "submitted") {
	// 				console.log('🛡️ Polling: Task', currentTask.id, 'is submitted - skipping reload');
	// 				return false;
	// 			}
	// 			return !currentTask || task.updatedAt !== currentTask.updatedAt;
	// 		});

	// 		if (hasUpdates) {
	// 			console.log('🔄 UserDashboard - Detected task updates, reloading...');
	// 			loadTasks();
	// 		} else {
	// 			console.log('✅ Polling: No updates detected');
	// 		}
	// 	}, 5000); // Check every 5 seconds

	// 	return () => clearInterval(interval);
	// }, [authState.user, tasks]);

	// Apply filters using backend search API
	useEffect(() => {
		const performSearch = async () => {
			if (!authState.user) return;

			setIsSearching(true);
			try {
				// Build search request
				const searchRequest = {
					keyword: searchTerm || null,
					status: statusFilter !== "all" ? statusFilter : null,
					priority: priorityFilter !== "all" ? priorityFilter : null,
					assignedUserId: authState.user.id // Only search user's own tasks
				};

				// Use backend search API
				const searchResults = await taskService.searchTasks(searchRequest);
				setFilteredTasks(searchResults);
			} catch (error) {
				console.error('Search failed:', error);
				// Fallback to local filtering if API fails
				let filtered = tasks;
				if (searchTerm) {
					filtered = filtered.filter(
						(task) =>
							task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
							task.description.toLowerCase().includes(searchTerm.toLowerCase())
					);
				}
				if (statusFilter !== "all") {
					filtered = filtered.filter((task) => task.status === statusFilter);
				}
				if (priorityFilter !== "all") {
					filtered = filtered.filter((task) => task.priority === priorityFilter);
				}
				setFilteredTasks(filtered);
			} finally {
				setIsSearching(false);
			}
		};

		performSearch();
	}, [tasks, searchTerm, statusFilter, priorityFilter, authState.user, taskService]);

	const handleStatusChange = async (taskId, status) => {
		console.log('UserDashboard.handleStatusChange - Task:', taskId, 'Status:', status);
		if (authState.user) {
			// Don't update backend for submissions - just reload local data
			if (status === "submitted") {
				console.log('🔄 Submission status change - just reloading local tasks');
				await loadTasks();
				
				// Force UI refresh by updating tasks state
				const freshTasks = taskService.getTasksForUser(authState.user.id);
				console.log('🔄 Setting fresh tasks in state:', freshTasks);
				setTasks(freshTasks);
				
				// CRITICAL: Force filteredTasks to update with completely fresh data
				console.log('🔄 Forcing filteredTasks update with fresh data');
				setFilteredTasks([...freshTasks]); // Spread to force new array reference
				
				// CRITICAL FIX: Prevent the search useEffect from overwriting our fresh data
				// Set a flag to skip backend search for submissions
				console.log('🔥 SKIPPING BACKEND SEARCH - Using fresh local data only');
				return; // Exit early to prevent useEffect from running with stale data
			} else {
				await taskService.updateTaskStatus(taskId, status, authState.user.id);
				console.log('UserDashboard.handleStatusChange - About to reload tasks...');
				
				// Force reload from both backend and local storage
				await taskService.loadTasksFromBackend();
				await loadTasks();
			}
			console.log('UserDashboard.handleStatusChange - Tasks reloaded');
			
			// If there's a selected task, update it with fresh data
			if (selectedTask && selectedTask.id === taskId) {
				const freshTask = tasks.find(t => t.id === taskId);
				if (freshTask) {
					console.log('🔄 Updating selectedTask with fresh data:', freshTask);
					setSelectedTask(freshTask);
				}
			}
		}
	};

	const handleTaskClick = (task) => {
		setSelectedTask(task);
		setIsModalOpen(true);
	};

	const handleAddComment = (taskId, comment) => {
		if (authState.user) {
			taskService.addComment(taskId, authState.user.id, comment);
			loadTasks();
		}
	};

	const clearFilters = () => {
		setSearchTerm("");
		setStatusFilter("all");
		setPriorityFilter("all");
		// Note: The useEffect will automatically trigger a new search with empty filters
	};

	const hasActiveFilters = searchTerm !== "" || statusFilter !== "all" || priorityFilter !== "all";

	const filterTasksByStatus = (status) => {
		// CRITICAL FIX: Always use fresh tasks data instead of potentially stale filteredTasks
		const sourceTasks = hasActiveFilters ? filteredTasks : tasks;
		return sourceTasks.filter((task) => {
			// For individual tasks, use the task's status directly
			if (!task.assignedTo || task.assignedTo.length <= 1) {
				return task.status === status;
			}

			// For team tasks, determine status based on completion progress
			const completion = getTaskCompletionStatus(task);
			if (!completion) return task.status === status;

			switch (status) {
				case "pending":
					return completion.status === "pending";
				case "in-progress":
					return completion.status === "submitted" || completion.status === "pending";
				case "completed":
					return completion.status === "completed";
				default:
					return task.status === status;
			}
		});
	};

	const getTaskCompletionStatus = (task) => {
		if (!task.teamProgress || !task.assignedTo || task.assignedTo.length <= 1) return null;

		const progress = getTeamProgress(task);
		if (!progress) return null;

		const totalMembers = progress.total;
		const completedMembers = progress.completed;
		const submittedMembers = progress.submitted;

		// All approved - green with glow
		if (completedMembers === totalMembers) {
			return { status: "completed", color: "green", glow: true, text: "Complete" };
		}

		// All submitted but not all approved - yellow
		if (submittedMembers === totalMembers) {
			return { status: "submitted", color: "yellow", glow: false, text: "Submitted" };
		}

		// Not all submitted - red
		return { status: "pending", color: "red", glow: false, text: "In Progress" };
	};

	const getCompletionTag = (task) => {
		const completion = getTaskCompletionStatus(task);
		if (!completion) return null;

		return (
			<Badge
				className={`text-xs ${
					completion.color === "green"
						? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 shadow-lg shadow-green-200/50 animate-pulse"
						: completion.color === "yellow"
						? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
						: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
				} ${completion.glow ? "shadow-lg shadow-green-200/50 animate-pulse" : ""}`}
			>
				{completion.text}
			</Badge>
		);
	};

	const getUserName = (userId) => {
		const user = users.find((u) => u.id === userId);
		return user ? user.name : "Unknown User";
	};

	const getOverdueDisplay = (task) => {
		const now = new Date();
		const dueDate = new Date(task.dueDate);
		const isOverdue = dueDate < now && task.status !== "completed";

		if (!isOverdue) return null;

		const diffTime = Math.abs(now - dueDate);
		const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

		return (
			<div className="text-xs text-red-600 font-medium">
				⚠️ Overdue by {diffDays} day{diffDays > 1 ? 's' : ''}
			</div>
		);
	};

	const getTeamProgress = (task) => {
		if (!task.teamProgress || !task.assignedTo || task.assignedTo.length <= 1) return null;
		const totalMembers = task.assignedTo ? task.assignedTo.length : 0;
		const submittedMembers = Object.values(task.teamProgress).filter(p => p.status === "submitted").length;
		const completedMembers = Object.values(task.teamProgress).filter(p => p.status === "completed").length;
		const rejectedMembers = Object.values(task.teamProgress).filter(p => p.status === "rejected").length;

		return {
			total: totalMembers,
			submitted: submittedMembers,
			completed: completedMembers,
			rejected: rejectedMembers,
			pending: totalMembers - submittedMembers - completedMembers - rejectedMembers,
			percentage: Math.round(((submittedMembers + completedMembers) / totalMembers) * 100),
		};
	};

	const getCollaborativeTasks = () => {
		return filteredTasks.filter((task) => task.assignedTo && task.assignedTo.length > 1);
	};

	if (isLoading) {
		console.log('UserDashboard - Showing loading state');
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
			</div>
		);
	}

	if (!authState.user) {
		console.log('UserDashboard - No user found, returning null');
		console.log('Current auth state:', authState);
		console.log('Current user from localStorage:', localStorage.getItem('current_user'));

		// Show debug info instead of blank screen
		return (
			<div className="min-h-screen bg-background flex items-center justify-center">
				<div className="text-center space-y-4">
					<h1 className="text-2xl font-bold">User Dashboard - Debug Mode</h1>
					<div className="space-y-2 text-left bg-card p-4 rounded-lg max-w-md mx-auto">
						<p><strong>Auth State:</strong></p>
						<pre className="text-xs bg-muted p-2 rounded">
							{JSON.stringify(authState, null, 2)}
						</pre>
						<p><strong>LocalStorage User:</strong></p>
						<pre className="text-xs bg-muted p-2 rounded">
							{localStorage.getItem('current_user') || 'null'}
						</pre>
					</div>
					<p className="text-muted-foreground">Please log in first to view the dashboard.</p>
					<Button onClick={() => window.location.href = '/login'}>
						Go to Login
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-background">
			<div className="flex flex-col h-screen">
				{/* Header */}
				<header className="border-b bg-card" style={{height: '4rem'}}>
					<div className="w-full h-full">
						<div className="flex items-center justify-between h-full px-6">
							<div>
								<h1 className="text-2xl font-bold">Task Dashboard</h1>
								<p className="text-sm text-muted-foreground">Welcome back, {authState.user.name}</p>
							</div>
							<div className="flex items-center gap-4">
								<Badge variant="outline" className="capitalize">
									{authState.user.role}
								</Badge>
								<Button
									variant="outline"
									size="sm"
									onClick={loadTasks}
									className="flex items-center gap-2 bg-transparent"
								>
									<RefreshCw className="h-4 w-4" />
									Refresh
								</Button>
								<Button variant="outline" size="sm" onClick={logout} className="flex items-center gap-2 bg-transparent">
									<LogOut className="h-4 w-4" />
									Sign Out
								</Button>
							</div>
						</div>
					</div>
				</header>

				{/* Main Content - Full Width */}
				<main className="flex-1 bg-background overflow-y-auto p-6">
					<div className="max-w-none w-full space-y-8">
						{/* Stats Overview */}
						<StatsOverview stats={stats} />

						{getCollaborativeTasks().length > 0 && (
							<Card>
								<CardHeader>
									<CardTitle className="flex items-center gap-2">
										<Users className="h-5 w-5" />
										Team Collaboration ({getCollaborativeTasks().length})
									</CardTitle>
									<CardDescription>Tasks you're working on with other team members</CardDescription>
								</CardHeader>
								<CardContent>
									<div className="space-y-4">
										{getCollaborativeTasks()
											.slice(0, 3)
											.map((task) => {
												const progress = getTeamProgress(task);
												return (
												<div key={task.id} className="border rounded-lg p-4 space-y-4">
														<div className="flex items-start justify-between">
															<div>
																<h4 className="font-medium">{task.title}</h4>
																<p className="text-sm text-muted-foreground">{task.assignedTo ? task.assignedTo.length : 0} team members</p>
															</div>
															<div className="flex items-center gap-2">
																<Badge className="text-xs">{task.priority}</Badge>
																{task.assignedTo && task.assignedTo.length > 1 && getCompletionTag(task)}
															</div>
														</div>

														{/* Team member list */}
														<div className="space-y-2">
															<span className="text-sm font-medium">Team Members:</span>
															<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
																{task.assignedTo.map((userId) => {
																	const user = users.find((u) => u.id === userId);
																	const userName = user ? user.name : "Unknown User";
																	const userEmail = user ? user.email : "No email";

																	return (
																		<div key={userId} className="flex items-center gap-2 p-2 bg-muted/50 rounded-md">
																			<Avatar className="h-5 w-5 border border-background">
																				<AvatarFallback className="text-xs">{userName.charAt(0).toUpperCase()}</AvatarFallback>
																			</Avatar>
																			<div className="flex-1 min-w-0">
																				<div className="text-sm font-medium truncate">{userName}</div>
																				<div className="text-xs text-muted-foreground truncate">{userEmail}</div>
																			</div>
																		</div>
																	);
																})}
															</div>
														</div>

														{progress && (
															<div className="space-y-2">
																<div className="flex justify-between text-sm">
																	<span>Team Progress</span>
																	<span>{progress.percentage}% complete</span>
																</div>
																<Progress value={progress.percentage} className="h-2" />
																<div className="flex gap-4 text-xs text-muted-foreground">
																	<span>✅ {progress.completed} approved</span>
																	<span>📤 {progress.submitted} submitted</span>
																	<span>⏳ {progress.pending} pending</span>
																	{progress.rejected > 0 && <span>❌ {progress.rejected} rejected</span>}
																</div>
															</div>
														)}

														<div className="flex items-center justify-between">
															<div className="flex -space-x-2">
																{task.assignedTo.slice(0, 4).map((userId, index) => (
																	<Avatar key={userId} className="h-6 w-6 border-2 border-background">
																		<AvatarFallback className="text-xs">
																			{getUserName(userId).charAt(0).toUpperCase()}
																		</AvatarFallback>
																	</Avatar>
																))}
																{task.assignedTo && task.assignedTo.length > 4 && (
																	<div className="h-6 w-6 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs">
																		+{task.assignedTo.length - 4}
																	</div>
																)}
															</div>
															<div className="flex items-center gap-2">
																{task.comments && task.comments.length > 0 && (
																	<div className="flex items-center gap-1 text-xs text-muted-foreground">
																		<MessageSquare className="h-3 w-3" />
																		{task.comments.length}
																	</div>
																)}
																<Button size="sm" variant="outline" onClick={() => handleTaskClick(task)}>
																	View Details
																</Button>
															</div>
														</div>
													</div>
												);
											})}
									</div>
								</CardContent>
							</Card>
						)}

						{/* Tasks Section */}
						<Card>
							<CardHeader>
								<CardTitle>My Tasks</CardTitle>
								<CardDescription>Manage and track your assigned tasks</CardDescription>
							</CardHeader>
							<CardContent>
								<div className="space-y-6">
									{/* Filters */}
									<TaskFilters
										searchTerm={searchTerm}
										onSearchChange={setSearchTerm}
										statusFilter={statusFilter}
										onStatusFilterChange={setStatusFilter}
										priorityFilter={priorityFilter}
										onPriorityFilterChange={setPriorityFilter}
										onClearFilters={clearFilters}
										hasActiveFilters={hasActiveFilters}
									/>

									{/* Tasks Tabs */}
									<Tabs defaultValue="all" className="w-full">
										<TabsList className="grid w-full grid-cols-4">
											<TabsTrigger value="all">
												All ({isSearching ? '...' : filteredTasks.length})
											</TabsTrigger>
											<TabsTrigger value="pending">
												Pending ({isSearching ? '...' : filterTasksByStatus("pending").length})
											</TabsTrigger>
											<TabsTrigger value="in-progress">
												In Progress ({isSearching ? '...' : filterTasksByStatus("in-progress").length})
											</TabsTrigger>
											<TabsTrigger value="completed">
												Completed ({isSearching ? '...' : filterTasksByStatus("completed").length})
											</TabsTrigger>
										</TabsList>

										<TabsContent value="all" className="mt-6">
											<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
												{isSearching ? (
													<div className="col-span-full flex items-center justify-center py-8">
														<div className="flex items-center gap-2">
															<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
															<span className="text-sm text-muted-foreground">Searching...</span>
														</div>
													</div>
												) : filteredTasks.length > 0 ? (
													filteredTasks.map((task) => (
														<div key={task.id} onClick={() => handleTaskClick(task)} className="cursor-pointer">
															<TaskCard task={task} onStatusChange={handleStatusChange} users={users} />
														</div>
													))
												) : (
													<div className="col-span-full text-center py-8 text-muted-foreground">
														{hasActiveFilters ? "No tasks match your filters" : "No tasks assigned yet"}
													</div>
												)}
											</div>
										</TabsContent>

										<TabsContent value="pending" className="mt-6">
											<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
												{isSearching ? (
													<div className="col-span-full flex items-center justify-center py-8">
														<div className="flex items-center gap-2">
															<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
															<span className="text-sm text-muted-foreground">Searching...</span>
														</div>
													</div>
												) : filterTasksByStatus("pending").length > 0 ? (
													filterTasksByStatus("pending").map((task) => (
														<div key={task.id} onClick={() => handleTaskClick(task)} className="cursor-pointer">
															<TaskCard task={task} onStatusChange={handleStatusChange} users={users} />
														</div>
													))
												) : (
													<div className="col-span-full text-center py-8 text-muted-foreground">
														No pending tasks
													</div>
												)}
											</div>
										</TabsContent>

										<TabsContent value="in-progress" className="mt-6">
											<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
												{isSearching ? (
													<div className="col-span-full flex items-center justify-center py-8">
														<div className="flex items-center gap-2">
															<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
															<span className="text-sm text-muted-foreground">Searching...</span>
														</div>
													</div>
												) : filterTasksByStatus("in-progress").length > 0 ? (
													filterTasksByStatus("in-progress").map((task) => (
														<div key={task.id} onClick={() => handleTaskClick(task)} className="cursor-pointer">
															<TaskCard task={task} onStatusChange={handleStatusChange} users={users} />
														</div>
													))
												) : (
													<div className="col-span-full text-center py-8 text-muted-foreground">
														No tasks in progress
													</div>
												)}
											</div>
										</TabsContent>

										<TabsContent value="completed" className="mt-6">
											<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
												{isSearching ? (
													<div className="col-span-full flex items-center justify-center py-8">
														<div className="flex items-center gap-2">
															<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
															<span className="text-sm text-muted-foreground">Searching...</span>
														</div>
													</div>
												) : filterTasksByStatus("completed").length > 0 ? (
													filterTasksByStatus("completed").map((task) => (
														<div key={task.id} onClick={() => handleTaskClick(task)} className="cursor-pointer">
															<TaskCard task={task} onStatusChange={handleStatusChange} users={users} />
														</div>
													))
												) : (
													<div className="col-span-full text-center py-8 text-muted-foreground">
														No completed tasks
													</div>
												)}
											</div>
										</TabsContent>
									</Tabs>
								</div>
							</CardContent>
						</Card>
					</div>
				</main>

				{/* Task Details Modal */}
				<TaskDetailsModal
					task={selectedTask}
					isOpen={isModalOpen}
					onClose={() => setIsModalOpen(false)}
					onStatusChange={handleStatusChange}
					onAddComment={handleAddComment}
					userName={authState.user?.name || 'Unknown User'}
					userId={authState.user?.id}
				/>
			</div>
		</div>
	);
}

export default UserDashboard;
