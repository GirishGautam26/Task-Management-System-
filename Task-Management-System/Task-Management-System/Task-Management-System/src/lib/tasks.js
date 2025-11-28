// Task management utilities

const API_BASE_URL = 'http://localhost:9191/api';

async function apiCall(endpoint, options = {}) {
  const token = localStorage.getItem('auth_token');
  const url = `${API_BASE_URL}${endpoint}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API call failed: ${response.statusText}`);
  }

  return response.json();
}

class TaskService {
	static instance;
	tasks = [];

	constructor() {
		const savedTasks = localStorage.getItem("task_management_tasks");
		this.tasks = savedTasks ? JSON.parse(savedTasks) : [];
		console.log('🔥 TaskService.constructor - Initial tasks loaded:', this.tasks.length, 'tasks');
		console.log('🔥 TaskService.constructor - Task IDs:', this.tasks.map(t => t.id));
		
		// FORCE: Ensure any tasks with submissions have submitted status
		const backupData = localStorage.getItem("task_submissions_backup");
		if (backupData) {
			const backup = JSON.parse(backupData);
			this.tasks = this.tasks.map(task => {
				const backupTask = backup[task.id];
				if (backupTask && backupTask.userSubmissions) {
					task.status = "submitted";
					task.userSubmissions = backupTask.userSubmissions;
					task.teamProgress = backupTask.teamProgress;
					console.log('🔥 CONSTRUCTOR FORCE: Set task to submitted on init:', task.id);
				}
				return task;
			});
		}
	}

	static getInstance() {
		if (!TaskService.instance) {
			TaskService.instance = new TaskService();
			console.log('🆕 TaskService.getInstance - Created new instance');
		} else {
			console.log('🔄 TaskService.getInstance - Returning existing instance');
		}
		return TaskService.instance;
	}

	saveTasks() {
		console.log('💾 TaskService.saveTasks - Saving', this.tasks.length, 'tasks');
		console.log('💾 TaskService.saveTasks - Current tasks:', this.tasks.map(t => ({ id: t.id, status: t.status, hasSubmissions: !!t.userSubmissions })));
		
		// FIRST: Always preserve backup data
		const backupData = localStorage.getItem("task_submissions_backup");
		if (backupData) {
			const backup = JSON.parse(backupData);
			
			// Force backup data onto tasks before saving
			this.tasks = this.tasks.map(task => {
				const backupTask = backup[task.id];
				if (backupTask && backupTask.userSubmissions) {
					return {
						...task,
						userSubmissions: backupTask.userSubmissions,
						teamProgress: backupTask.teamProgress,
						status: backupTask.status || task.status
					};
				}
				return task;
			});
		}
		
		localStorage.setItem("task_management_tasks", JSON.stringify(this.tasks));
		console.log('✅ TaskService.saveTasks - Saved to localStorage');
		
		// DEBUG: Verify it was saved
		const saved = localStorage.getItem("task_management_tasks");
		console.log('🔍 Verification - Saved data:', saved ? JSON.parse(saved).length : 0, 'tasks');
		
		// Also save just the submissions and status data as backup
		const submissionsBackup = {};
		this.tasks.forEach(task => {
			if (task.userSubmissions || task.status === "submitted") {
				submissionsBackup[task.id] = {
					userSubmissions: task.userSubmissions,
					teamProgress: task.teamProgress,
					status: task.status
				};
			}
		});
		localStorage.setItem("task_submissions_backup", JSON.stringify(submissionsBackup));
		console.log('💾 Saved submissions backup:', submissionsBackup);
	}

	async loadTasksFromBackend() {
		try {
			console.log('TaskService.loadTasksFromBackend - Fetching tasks from backend...');
			
			// FIRST: Load backup data to preserve submissions
			const backupData = localStorage.getItem("task_submissions_backup");
			const backup = backupData ? JSON.parse(backupData) : {};
			console.log('� BACKUP LOADED:', backup);
			
			const response = await fetch(`${API_BASE_URL}/tasks`, {
				headers: {
					'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
				}
			});

			if (response.ok) {
				const backendTasks = await response.json();
				console.log('TaskService.loadTasksFromBackend - Backend tasks loaded:', backendTasks);
				
				// Handle different response formats
				const tasksArray = Array.isArray(backendTasks) ? backendTasks : (backendTasks.value || []);
				
				console.log('TaskService.loadTasksFromBackend - Tasks array:', tasksArray);
				
				// OVERWRITE: Force backup data onto backend tasks
				this.tasks = tasksArray.map(task => {
					const backupTask = backup[task.id];
					if (backupTask && backupTask.userSubmissions) {
						console.log('🔥 OVERWRITING task with backup data:', task.id);
						return {
							...task,
							userSubmissions: backupTask.userSubmissions,
							teamProgress: backupTask.teamProgress,
							status: backupTask.status || task.status // preserve computed status (approved/completed)
						};
					}
					return task;
				});
				
				// FINAL SAVE: Ensure backup data is preserved
				this.saveTasks();
				console.log('🔥 TASKS FINAL STATE:', this.tasks);
				return this.tasks;
			} else {
				console.log('TaskService.loadTasksFromBackend - Backend response not ok:', response.status, response.statusText);
			}
		} catch (error) {
			console.error('Failed to load tasks from backend:', error);
		}
		
		// Fallback to localStorage if backend fails
		console.log('TaskService.loadTasksFromBackend - Falling back to localStorage tasks:', this.tasks);
		return this.tasks;
	}

	getTasksForUser(userId) {
		console.log('TaskService.getTasksForUser - Looking for tasks for userId:', userId);
		console.log('TaskService.getTasksForUser - Total tasks in array:', this.tasks.length);
		console.log('TaskService.getTasksForUser - Task IDs available:', this.tasks.map(t => t.id));
		
		// FIRST: Always reload from localStorage to get latest data
		const savedTasks = localStorage.getItem("task_management_tasks");
		if (savedTasks) {
			this.tasks = JSON.parse(savedTasks);
			console.log('🔄 Reloaded tasks from localStorage:', this.tasks.length);
		}

		// NORMALIZE: Ensure assignedTo exists and contains string IDs
		this.tasks = this.tasks.map(task => {
			let assignedTo = Array.isArray(task.assignedTo) ? task.assignedTo : [];
			if (assignedTo.length === 0 && Array.isArray(task.assignedUsers)) {
				assignedTo = task.assignedUsers.map(u => String(u.id));
			}
			if (Array.isArray(assignedTo)) {
				assignedTo = assignedTo.map(id => String(id));
			}
			return { ...task, assignedTo };
		});
		
		const userTasks = this.tasks.filter((task) => {
			// Handle both string and number comparisons
			const isAssigned = task.assignedTo && task.assignedTo.some(id => 
				String(id) === String(userId)
			);
			if (isAssigned) {
				console.log('TaskService.getTasksForUser - Found assigned task:', task.title, 'assignedTo:', task.assignedTo);
				
				// FINAL CHECK: Force status from backup if submission exists
				const backupData = localStorage.getItem("task_submissions_backup");
				if (backupData) {
					const backup = JSON.parse(backupData);
					const backupTask = backup[task.id];
					if (backupTask && backupTask.userSubmissions) {
						task.userSubmissions = backupTask.userSubmissions;
						task.teamProgress = backupTask.teamProgress;
						task.status = "submitted";
						console.log('🔥 FINAL FORCE: Set task to submitted in getTasksForUser:', task.id);
					}
				}
			}
			return isAssigned;
		});
		console.log('TaskService.getTasksForUser - Found', userTasks.length, 'tasks for user');
		return userTasks;
	}

	getAllTasks() {
		return this.tasks;
	}

	getTaskById(taskId) {
		console.log(' Getting task by ID:', taskId);
		let task = this.tasks.find(t => t.id === taskId);
		
		if (task) {
			// FINAL CHECK: Always restore from backup if submission exists
			const backupData = localStorage.getItem("task_submissions_backup");
			if (backupData) {
				const backup = JSON.parse(backupData);
				const backupTask = backup[taskId];
				if (backupTask && backupTask.userSubmissions) {
					task.userSubmissions = backupTask.userSubmissions;
					task.teamProgress = backupTask.teamProgress;
					task.status = "submitted";
					console.log(' FINAL RESTORE: Forced task to submitted from backup:', taskId);
				}
			}
		}
		
		return task;
	}

	updateTaskStatus(taskId, status, userId) {
		const taskIndex = this.tasks.findIndex((task) => task.id === taskId);
		if (taskIndex !== -1) {
			this.tasks[taskIndex].status = status;
			this.tasks[taskIndex].updatedAt = new Date().toISOString();

			if (userId && this.tasks[taskIndex].teamProgress) {
				this.tasks[taskIndex].teamProgress[userId] = {
					status,
					lastUpdated: new Date().toISOString(),
				};
			}

			this.saveTasks();
		}
	}

	updateTask(taskId, updatedFields) {
		const taskIndex = this.tasks.findIndex((task) => task.id === taskId);
		if (taskIndex !== -1) {
			this.tasks[taskIndex] = {
				...this.tasks[taskIndex],
				...updatedFields,
				updatedAt: new Date().toISOString()
			};
			this.saveTasks();
			return this.tasks[taskIndex];
		}
		return null;
	}

	createTask(taskData) {
		const newTask = {
			...taskData,
			id: Date.now().toString(),
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		};
		this.tasks.push(newTask);
		this.saveTasks();
		return newTask;
	}

	getTaskStats(userId) {
		const tasks = userId ? this.getTasksForUser(userId) : this.tasks;
		return {
			total: tasks.length,
			pending: tasks.filter((t) => t.status === "pending").length,
			inProgress: tasks.filter((t) => t.status === "in-progress").length,
			submitted: tasks.filter((t) => t.status === "submitted").length,
			completed: tasks.filter((t) => t.status === "completed").length,
		};
	}

	addComment(taskId, userId, message) {
		const taskIndex = this.tasks.findIndex((task) => task.id === taskId);
		if (taskIndex !== -1) {
			if (!this.tasks[taskIndex].comments) {
				this.tasks[taskIndex].comments = [];
			}
			this.tasks[taskIndex].comments.push({
				id: Date.now().toString(),
				userId,
				message,
				timestamp: new Date().toISOString(),
			});
			this.saveTasks();
		}
	}

	assignUsersToTask(taskId, userIds) {
		const taskIndex = this.tasks.findIndex((task) => task.id === taskId);
		if (taskIndex !== -1) {
			this.tasks[taskIndex].assignedTo = userIds;
			this.tasks[taskIndex].updatedAt = new Date().toISOString();

			if (!this.tasks[taskIndex].teamProgress) {
				this.tasks[taskIndex].teamProgress = {};
			}

			userIds.forEach((userId) => {
				if (!this.tasks[taskIndex].teamProgress[userId]) {
					this.tasks[taskIndex].teamProgress[userId] = {
						status: "pending",
						lastUpdated: new Date().toISOString(),
					};
				}
			});

			this.saveTasks();
		}
	}

	async addUserSubmission(taskId, userId, files, text) {
		console.log('🚀 TaskService.addUserSubmission - Starting submission');
		console.log('📋 TaskId:', taskId, 'UserId:', userId);
		console.log('📁 Files:', files);
		console.log('📝 Text:', text);
		console.log('🔍 TaskService instance tasks count:', this.tasks.length);
		
		// FIRST: Try to find the task
		const taskIndex = this.tasks.findIndex((task) => String(task.id) === String(taskId));
		console.log('🔍 TaskIndex found:', taskIndex);
		
		// IF TASK NOT FOUND, LOAD FROM BACKEND FIRST
		if (taskIndex === -1) {
			console.log('🔄 Task not found locally, loading from backend...');
			await this.loadTasksFromBackend();
			
			// Try again after loading
			const newTaskIndex = this.tasks.findIndex((task) => String(task.id) === String(taskId));
			console.log('🔍 TaskIndex after backend load:', newTaskIndex);
			
			if (newTaskIndex === -1) {
				console.error('❌ Task still not found after backend load:', taskId);
				console.error('❌ Available task IDs:', this.tasks.map(t => t.id));
				return;
			}
		}
		
		// DEBUG: Show all available tasks
		console.log('🔍 Available tasks:', this.tasks.map(t => ({ id: t.id, title: t.title })));
		
		const finalTaskIndex = this.tasks.findIndex((task) => String(task.id) === String(taskId));
		console.log('🔍 Looking for task ID:', taskId, 'type:', typeof taskId);
		console.log('🔍 Task IDs in array:', this.tasks.map(t => ({ id: t.id, type: typeof t.id })));
		
		if (finalTaskIndex !== -1) {
			console.log('✅ Task found, current submissions:', this.tasks[finalTaskIndex].userSubmissions);
			
			if (!this.tasks[finalTaskIndex].userSubmissions) {
				this.tasks[finalTaskIndex].userSubmissions = {};
				console.log('📝 Created userSubmissions object');
			}

			// Allow multiple submissions - don't overwrite existing ones
			this.tasks[finalTaskIndex].userSubmissions[userId] = {
				files,
				text,
				submittedAt: new Date().toISOString(),
				status: "submitted", // Change to "submitted" instead of "pending"
			};

			console.log('💾 Submission added locally:', this.tasks[finalTaskIndex].userSubmissions[userId]);

			// Update individual user progress in teamProgress
			if (!this.tasks[finalTaskIndex].teamProgress) {
				this.tasks[finalTaskIndex].teamProgress = {};
				console.log('📝 Created teamProgress object');
			}
			if (!this.tasks[finalTaskIndex].teamProgress[userId]) {
				this.tasks[finalTaskIndex].teamProgress[userId] = {};
				console.log('📝 Created teamProgress for user:', userId);
			}
			
			this.tasks[finalTaskIndex].teamProgress[userId].status = "submitted";
			this.tasks[finalTaskIndex].teamProgress[userId].lastUpdated = new Date().toISOString();
			console.log('📊 Updated teamProgress for user:', this.tasks[finalTaskIndex].teamProgress[userId]);

			// Update the overall task status to "submitted" when someone submits
			this.tasks[finalTaskIndex].status = "submitted";
			console.log('📈 Updated task status to:', this.tasks[finalTaskIndex].status);

			this.tasks[finalTaskIndex].updatedAt = new Date().toISOString();
			this.saveTasks();
			console.log('💾 Task saved to localStorage');
			console.log('🔍 Final task state:', this.tasks[finalTaskIndex]);
			
			// IMMEDIATELY update the current task in the array to prevent overwriting
			const currentTask = this.tasks.find(t => t.id === taskId);
			if (currentTask) {
				console.log('🔄 Updated current task in array:', currentTask);
			}
			
			// Also update backend status so admins see the submission
			console.log('🌐 Updating backend task status to submitted for admin visibility');
			try {
				await this.updateTaskSubmissionOnBackend(taskId, userId, files, text);
				console.log('✅ Backend updated with submitted status');
			} catch (e) {
				console.warn('⚠️ Backend update failed, local state preserved:', e);
			}
			
			// FINAL FORCE: Ensure status is preserved in the main tasks array
			const taskInArray = this.tasks.find(t => t.id === taskId);
			if (taskInArray) {
				taskInArray.status = "submitted";
				console.log('🔥 FINAL FORCE: Set task status to submitted in main array:', taskId);
				this.saveTasks();
			}
		} else {
			console.error('❌ TaskService.addUserSubmission - Task not found:', taskId);
			console.error('❌ Available task IDs:', this.tasks.map(t => t.id));
		}
	}

	async updateTaskSubmissionOnBackend(taskId, userId, files, text, statusOverrideUpper = "SUBMITTED") {
		try {
			console.log('TaskService.updateTaskSubmissionOnBackend - Updating task status on backend:', taskId);
			console.log('TaskService.updateTaskSubmissionOnBackend - Status to set:', statusOverrideUpper);
			console.log('TaskService.updateTaskSubmissionOnBackend - Full payload:', {
				status: statusOverrideUpper
			});
			
			// Just update the task status to "submitted" - the backend doesn't need to store files
			const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
				},
				body: JSON.stringify({
					status: statusOverrideUpper // Use uppercase to match backend enums
				})
			});

			console.log('TaskService.updateTaskSubmissionOnBackend - Response status:', response.status);
			console.log('TaskService.updateTaskSubmissionOnBackend - Response ok:', response.ok);
			
			if (response.ok) {
				const responseData = await response.json();
				console.log('TaskService.updateTaskSubmissionOnBackend - Backend response data:', responseData);
				console.log('TaskService.updateTaskSubmissionOnBackend - Backend status updated successfully');
			} else {
				const errorText = await response.text();
				console.log('TaskService.updateTaskSubmissionOnBackend - Backend update failed with status:', response.status);
				console.log('TaskService.updateTaskSubmissionOnBackend - Error response:', errorText);
				console.log('TaskService.updateTaskSubmissionOnBackend - Backend update failed, but local state works');
			}
		} catch (error) {
			console.log('TaskService.updateTaskSubmissionOnBackend - Backend error, but local state works:', error);
		}
	}

	async updateTaskOnBackend(taskId, taskData) {
		try {
			console.log('TaskService.updateTaskOnBackend - Updating task on backend:', taskId, taskData);
			const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
				method: 'PUT',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
				},
				body: JSON.stringify({
					title: taskData.title,
					description: taskData.description,
					priority: taskData.priority,
					dueDate: taskData.dueDate,
					status: taskData.status,
					userSubmissions: taskData.userSubmissions,
					teamProgress: taskData.teamProgress
				})
			});

			if (!response.ok) {
				console.error('Failed to update task on backend:', response.statusText, response.status);
			} else {
				console.log('TaskService.updateTaskOnBackend - Task updated successfully on backend');
			}
		} catch (error) {
			console.error('Error updating task on backend:', error);
		}
	}

	async approveUserSubmission(taskId, userId, approved) {
        // Find task robustly across id types
        let idx = this.tasks.findIndex((task) => String(task.id) === String(taskId));
        if (idx === -1) {
            // Try loading from backend if not found locally
            await this.loadTasksFromBackend();
            idx = this.tasks.findIndex((task) => String(task.id) === String(taskId));
            if (idx === -1) {
                console.warn('⚠️ approveUserSubmission: Task not found locally even after backend load, updating backend only');
                try {
                    await this.updateTaskSubmissionOnBackend(taskId, userId, undefined, undefined, approved ? "COMPLETED" : "IN_PROGRESS");
                } catch (e) {
                    console.warn('⚠️ Backend-only approval update failed:', e);
                }
                return;
            }
        }

		const t = this.tasks[idx];
		const uid = String(userId);

		// Ensure structures exist
		if (!t.userSubmissions) t.userSubmissions = {};
		if (!t.teamProgress) t.teamProgress = {};
		if (!t.userSubmissions[uid]) t.userSubmissions[uid] = { files: [], status: "submitted" };
		if (!t.teamProgress[uid]) t.teamProgress[uid] = {};

		// Update individual submission status
		t.userSubmissions[uid].status = approved ? "approved" : "rejected";
		t.userSubmissions[uid].reviewedAt = new Date().toISOString();

		// Update team progress for this user
		t.teamProgress[uid].status = approved ? "completed" : "rejected";
		t.teamProgress[uid].lastUpdated = new Date().toISOString();

		// Determine overall task status
		const allSubs = Object.values(t.userSubmissions);
		const allApproved = allSubs.length > 0 && allSubs.every(sub => sub.status === "approved");
		const anySubmittedOrPending = allSubs.some(sub => sub.status === "pending" || sub.status === "submitted");
		const anyRejected = allSubs.some(sub => sub.status === "rejected");

		let overall = t.status;
		if (allApproved) overall = "completed";
		else if (anySubmittedOrPending) overall = "submitted";
		else if (anyRejected) overall = "in-progress";
		t.status = overall;
		t.updatedAt = new Date().toISOString();

		// Persist locally (also writes backup)
		this.saveTasks();

		// Update backend status for admin visibility across devices
		try {
			const statusUpper = overall.toUpperCase();
			await this.updateTaskSubmissionOnBackend(taskId, userId, undefined, undefined, statusUpper);
		} catch (e) {
			console.warn('⚠️ Failed to update backend after approval; local state preserved', e);
		}
		
		// CRITICAL FIX: Also update the backup directly to ensure it has the correct status
		// But only for tasks that actually have backup data (not newly created tasks)
		try {
			const backupData = localStorage.getItem('task_submissions_backup');
			const backup = backupData ? JSON.parse(backupData) : {};
			if (backup[taskId] && backup[taskId].userSubmissions) {
				// Only update backup if this task has actual submission data in backup
				backup[taskId].status = overall; // Update backup status to match
				localStorage.setItem('task_submissions_backup', JSON.stringify(backup));
				console.log('✅ Updated backup status to:', overall, 'for task:', taskId);
			} else {
				console.log('ℹ️ No backup data for task:', taskId, 'skipping backup update');
			}
		} catch (e) {
			console.warn('⚠️ Failed to update backup status:', e);
		}
	}

	removeUserSubmission(taskId, userId) {
		const taskIndex = this.tasks.findIndex((task) => task.id === taskId);
		if (taskIndex !== -1 && this.tasks[taskIndex].userSubmissions?.[userId]) {
			delete this.tasks[taskIndex].userSubmissions[userId];

			// Reset user progress to pending
			if (this.tasks[taskIndex].teamProgress?.[userId]) {
				this.tasks[taskIndex].teamProgress[userId].status = "pending";
				this.tasks[taskIndex].teamProgress[userId].lastUpdated = new Date().toISOString();
			}

			// Update overall task status
			const remainingSubmissions = Object.values(this.tasks[taskIndex].userSubmissions || {});
			if (remainingSubmissions.length === 0) {
				this.tasks[taskIndex].status = "in-progress";
			}

			this.tasks[taskIndex].updatedAt = new Date().toISOString();
			this.saveTasks();
		}
	}

	getTeamProgress(taskId) {
		const task = this.tasks.find((t) => t.id === taskId);
		if (!task || !task.teamProgress) return null;

		const totalMembers = Object.keys(task.teamProgress).length;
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
	}

	reassignTask(taskId, newUserIds) {
		const taskIndex = this.tasks.findIndex((task) => task.id === taskId);
		if (taskIndex !== -1) {
			this.tasks[taskIndex].assignedTo = newUserIds;
			this.tasks[taskIndex].updatedAt = new Date().toISOString();

			// Initialize team progress for new users
			if (!this.tasks[taskIndex].teamProgress) {
				this.tasks[taskIndex].teamProgress = {};
			}

			newUserIds.forEach((userId) => {
				if (!this.tasks[taskIndex].teamProgress[userId]) {
					this.tasks[taskIndex].teamProgress[userId] = {
						status: "pending",
						lastUpdated: new Date().toISOString(),
					};
				}
			});

			this.saveTasks();
		}
	}

	deleteTask(taskId) {
		const taskIndex = this.tasks.findIndex((task) => task.id === taskId);
		if (taskIndex !== -1) {
			this.tasks.splice(taskIndex, 1);
			this.saveTasks();
			return true;
		}
		return false;
	}

	// Backend API integration methods
	async searchTasks(searchRequest) {
		try {
			const result = await apiCall('/tasks/search', {
				method: 'POST',
				body: JSON.stringify(searchRequest),
			});

			// Normalize and merge with local backup to preserve submissions and status
			const rawTasks = Array.isArray(result) ? result : (result?.value || result?.data || []);
			const backupData = localStorage.getItem("task_submissions_backup");
			const backup = backupData ? JSON.parse(backupData) : {};

			const normalized = rawTasks.map((task) => {
				// Normalize assignedTo to an array of string IDs
				let assignedTo = Array.isArray(task.assignedTo) ? task.assignedTo.map(id => String(id)) : undefined;
				if ((!assignedTo || assignedTo.length === 0) && Array.isArray(task.assignedUsers)) {
					assignedTo = task.assignedUsers.map(u => String(u.id));
				}

				const merged = {
					...task,
					assignedTo: assignedTo || task.assignedTo
				};

				// Overlay backup (submissions + status) if available
				const backupTask = backup[task.id];
				if (backupTask && (backupTask.userSubmissions || backupTask.status)) {
					return {
						...merged,
						userSubmissions: backupTask.userSubmissions || merged.userSubmissions,
						teamProgress: backupTask.teamProgress || merged.teamProgress,
						status: backupTask.status || merged.status
					};
				}
				return merged;
			});

			return normalized;
		} catch (error) {
			console.error('Search failed:', error);
			// Fallback to local search if API fails
			return this.searchTasksLocal(searchRequest);
		}
	}

	// Local search fallback
	searchTasksLocal(searchRequest) {
		let filteredTasks = this.tasks;

		if (searchRequest.keyword) {
			const keyword = searchRequest.keyword.toLowerCase();
			filteredTasks = filteredTasks.filter(task =>
				task.title.toLowerCase().includes(keyword) ||
				(task.description && task.description.toLowerCase().includes(keyword))
			);
		}

		if (searchRequest.status) {
			filteredTasks = filteredTasks.filter(task => task.status === searchRequest.status);
		}

		if (searchRequest.priority) {
			filteredTasks = filteredTasks.filter(task => task.priority === searchRequest.priority);
		}

		if (searchRequest.assignedUserId) {
			const targetId = String(searchRequest.assignedUserId);
			filteredTasks = filteredTasks.filter(task =>
				task.assignedTo && task.assignedTo.some(id => String(id) === targetId)
			);
		}

		return filteredTasks;
	}

	getFileDownloadUrl(fileName) {
		// In a real app, this would return a proper download URL
		// For now, we'll simulate it with a blob URL
		return `/files/${fileName}`;
	}
}

export { TaskService };
