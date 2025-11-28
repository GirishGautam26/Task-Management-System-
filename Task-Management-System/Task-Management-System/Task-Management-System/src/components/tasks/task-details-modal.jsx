import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Label } from "../ui/label";
import { FileUpload } from "../files/file-upload";
import { Calendar, Clock, User, FileText, MessageSquare, Download, Upload, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { TaskService } from "../../lib/tasks";

export function TaskDetailsModal({
	task,
	isOpen,
	onClose,
	onStatusChange,
	onAddComment,
	userName = "Unknown User",
	userId,
}) {
	const [comment, setComment] = useState("");
	const [isAddingComment, setIsAddingComment] = useState(false);
	const [submissionText, setSubmissionText] = useState("");
	const [submissionFiles, setSubmissionFiles] = useState([]);
	const [showSubmissionForm, setShowSubmissionForm] = useState(false);
	const [submissionSuccess, setSubmissionSuccess] = useState(false);

	// Force refresh task data from TaskService
	const [currentTask, setCurrentTask] = useState(task);

	const taskService = TaskService.getInstance();

	useEffect(() => {
		if (task) {
			console.log('🔄 TaskDetailsModal - Task updated:', task);
			setCurrentTask(task);
		}
	}, [task]);

	const actualUserSubmission = userId && currentTask?.userSubmissions?.[userId];

	if (!task || !isOpen) return null;

	console.log('TaskDetailsModal - Task data:', task);
	console.log('TaskDetailsModal - Task files:', task.files);
	console.log('TaskDetailsModal - Task attachments:', task.attachments);

	// TEMPORARY TEST: Force show files for debugging
	const debugFiles = task.files || task.attachments || [];
	console.log('Debug - Combined files:', debugFiles);

	// TEMPORARY FALLBACK: Check localStorage for files if backend doesn't have them
	const localStorageFiles = task.id ? JSON.parse(localStorage.getItem(`task_files_${task.id}`) || '{}') : {};
	console.log('LocalStorage files:', localStorageFiles);
	const submissionFilesFromUser = actualUserSubmission?.files || [];
	const allFiles = [
		...(task.files || []),
		...(task.attachments || []),
		...(localStorageFiles.files || []),
		...submissionFilesFromUser,
	];
	console.log('All files including fallback:', allFiles);

	const getPriorityColor = (priority) => {
		switch (priority) {
			case "high":
				return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
			case "medium":
				return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
			case "low":
				return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
			default:
				return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
		}
	};

	const getStatusColor = (status) => {
		switch (status) {
			case "completed":
				return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
			case "submitted":
				return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
			case "in-progress":
				return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
			case "pending":
				return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
			case "overdue":
				return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
			default:
				return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
		}
	};

	const getNextStatus = (currentStatus) => {
		switch (currentStatus) {
			case "pending":
				return "in-progress";
			case "in-progress":
				return null;
			default:
				return null;
		}
	};

	const nextStatus = getNextStatus(task.status);
	// Set due date to end of day (23:59:59) for proper overdue calculation
	const dueDate = new Date(task.dueDate);
	dueDate.setHours(23, 59, 59, 999);
	const isOverdue = dueDate < new Date() && task.status !== "completed";

	const handleAddComment = () => {
		if (comment.trim() && onAddComment) {
			onAddComment(task.id, comment.trim());
			setComment("");
			setIsAddingComment(false);
		}
	};

	const handleFileDownload = (fileName) => {
		const downloadUrl = taskService.getFileDownloadUrl(fileName);
		const link = document.createElement("a");
		link.href = downloadUrl;
		link.download = fileName;
		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};

	const handleSubmissionFilesUploaded = (files) => {
		setSubmissionFiles((prev) => [...prev, ...files]);
	};

	const handleSubmitWork = async () => {
		// DEBUG: Log current state instead of alert
		console.log(`Debug Info:\n- userId: ${userId}\n- userId type: ${typeof userId}\n- Files count: ${submissionFiles.length}\n- Text: "${submissionText.trim()}"\n- Task ID: ${task.id}`);
		
		console.log('🔍 Submit check - userId:', userId);
		console.log('🔍 Submit check - userId type:', typeof userId);
		console.log('🔍 Submit check - submissionFiles.length:', submissionFiles.length);
		console.log('🔍 Submit check - submissionText.trim():', submissionText.trim());
		console.log('🔍 Submit check - task.id:', task.id);
		
		if (!userId) {
			console.error('❌ No userId found - user not authenticated');
			// alert('❌ Error: No user ID found. Please make sure you are logged in.'); // Removed unnecessary alert
			return;
		}
		
		if (submissionFiles.length === 0 && !submissionText.trim()) {
			console.error('❌ No files or text to submit');
			// alert('❌ Error: Please add files or text to submit.'); // Removed unnecessary alert
			return;
		}
		
		try {
			console.log('🚀 Submitting work for task:', task.id, 'user:', userId);
			console.log('📁 Files:', submissionFiles);
			console.log('📝 Text:', submissionText);
			
			await taskService.addUserSubmission(task.id, userId, submissionFiles, submissionText.trim() || undefined);
			
			console.log('✅ Submission successful!');
			// alert('✅ Submission successful! Your work has been submitted.'); // Removed unnecessary alert
			setSubmissionFiles([]);
			setSubmissionText("");
			setShowSubmissionForm(false);
			setSubmissionSuccess(true);
			
			// Force refresh the task data immediately
			console.log('🔄 Force refreshing task data...');
			const updatedTask = taskService.tasks.find(t => t.id === task.id);
			console.log('📋 Updated task from service:', updatedTask);
			// Ensure modal reflects the updated submission immediately
			if (updatedTask) {
				setCurrentTask(updatedTask);
			}
			
			// Show success feedback and refresh the task data
			if (onStatusChange) {
				console.log('🔄 Calling onStatusChange with task.id:', task.id, 'status: submitted');
				// Trigger a refresh of the parent component with the new status
				onStatusChange(task.id, "submitted");
			} else {
				console.log('❌ onStatusChange is not available');
			}
			
			// Hide success message after 2 seconds and close modal
			setTimeout(() => {
				setSubmissionSuccess(false);
				// DEBUG: Check localStorage before closing
				console.log('🔍 DEBUG - localStorage before close:', localStorage.getItem('task_management_tasks'));
				console.log('🔍 DEBUG - backup before close:', localStorage.getItem('task_submissions_backup'));
				// Force parent to refresh the task data
				if (onStatusChange) {
					onStatusChange(task.id, "submitted");
				}
				onClose(); // Close the modal after successful submission
			}, 1500);
		} catch (error) {
			console.error('Failed to submit work:', error);
			// alert(`❌ Submission failed: ${error.message}`); // Removed unnecessary alert
		}
	};

	const userSubmission = userId && task.userSubmissions?.[userId];

	try {
		return (
			<Dialog open={isOpen} onOpenChange={onClose}>
				<DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle className="text-xl">{task.title}</DialogTitle>
						<DialogDescription>Task details and progress tracking</DialogDescription>
					</DialogHeader>

				<div className="space-y-6">
					{/* Status and Priority */}
					<div className="flex items-center gap-4">
						<div className="flex items-center gap-2">
							<span className="text-sm font-medium">Status:</span>
							<Badge className={`text-xs ${getStatusColor(task.status)}`}>{task.status.replace("-", " ")}</Badge>
						</div>
						<div className="flex items-center gap-2">
							<span className="text-sm font-medium">Priority:</span>
							<Badge className={`text-xs ${getPriorityColor(task.priority)}`}>{task.priority}</Badge>
						</div>
					</div>

					{/* Description */}
					{task.description && (
						<div className="space-y-2">
							<Label className="text-sm font-medium flex items-center gap-2">
								<FileText className="h-4 w-4" />
								Description
							</Label>
							<div className="p-3 bg-muted rounded-md">
								<p className="text-sm leading-relaxed">{task.description}</p>
							</div>
						</div>
					)}

					{/* Task Info */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-3">
							<div className="flex items-center gap-2 text-sm">
								<User className="h-4 w-4 text-muted-foreground" />
								<span className="font-medium">Assigned to:</span>
								<span>{userName}</span>
							</div>
							<div className="flex items-center gap-2 text-sm">
								<Calendar className="h-4 w-4 text-muted-foreground" />
								<span className="font-medium">Due date:</span>
								<span className={isOverdue ? "text-destructive font-medium" : ""}>
									{format(new Date(task.dueDate), "MMM dd, yyyy")}
								</span>
							</div>
						</div>
						<div className="space-y-3">
							<div className="flex items-center gap-2 text-sm">
								<Clock className="h-4 w-4 text-muted-foreground" />
								<span className="font-medium">Created:</span>
								<span>{format(new Date(task.createdAt), "MMM dd, yyyy")}</span>
							</div>
							<div className="flex items-center gap-2 text-sm">
								<Clock className="h-4 w-4 text-muted-foreground" />
								<span className="font-medium">Updated:</span>
								<span>{format(new Date(task.updatedAt), "MMM dd, yyyy")}</span>
							</div>
						</div>
					</div>

					{/* Always show Files section for clarity */}
					<div className="space-y-2">
						<Label className="text-sm font-medium flex items-center gap-2">
							<FileText className="h-4 w-4" />
							Attached Files ({allFiles.length})
						</Label>
						{allFiles.length > 0 ? (
							<div className="flex flex-wrap gap-2">
								{allFiles.map((file, index) => (
									<Button
										key={`file-${index}`}
										variant="outline"
										size="sm"
										onClick={() => handleFileDownload(file)}
										className="text-xs flex items-center gap-1"
									>
										<Download className="h-3 w-3" />
										{file}
									</Button>
								))}
							</div>
						) : (
							<div className="text-sm text-muted-foreground p-3 bg-muted/50 rounded-md border border-dashed border-muted-foreground/25">
								No files attached to this task
							</div>
						)}
					</div>

					<div className="space-y-3">
						<div className="flex items-center justify-between">
							<Label className="text-sm font-medium flex items-center gap-2">
								<Upload className="h-4 w-4" />
								Your Submission
							</Label>
							{!actualUserSubmission && (
								<Button size="sm" variant="outline" onClick={() => setShowSubmissionForm(!showSubmissionForm)}>
									Submit Work
								</Button>
							)}
						</div>

						{actualUserSubmission && (
							<div className="p-3 bg-muted rounded-md space-y-2">
								<div className="text-sm font-medium text-green-600">
									✓ Work Submitted on {format(new Date(actualUserSubmission.submittedAt), "MMM dd, yyyy")}
								</div>
								<div className="text-xs text-muted-foreground">Waiting for admin approval</div>
								{actualUserSubmission.text && <div className="text-sm">{actualUserSubmission.text}</div>}
								{actualUserSubmission.files.length > 0 && (
									<div className="flex flex-wrap gap-2">
										{actualUserSubmission.files.map((file, index) => (
											<Badge key={index} variant="outline" className="text-xs">
												{file}
											</Badge>
										))}
									</div>
								)}
							</div>
						)}

						{submissionSuccess && (
							<div className="p-3 bg-green-50 border border-green-200 rounded-md space-y-2">
								<div className="flex items-center gap-2 text-sm font-medium text-green-700">
									<CheckCircle className="h-4 w-4" />
									Work submitted successfully!
								</div>
								<div className="text-xs text-green-600">Your submission has been saved and is waiting for admin approval.</div>
							</div>
						)}

						{showSubmissionForm && !actualUserSubmission && (
							<div className="space-y-4 p-4 border rounded-lg">
								<div className="space-y-2">
									<Label htmlFor="submissionText">Submission Text (Optional)</Label>
									<Textarea
										id="submissionText"
										value={submissionText}
										onChange={(e) => setSubmissionText(e.target.value)}
										placeholder="Describe your work or add notes..."
										rows={3}
									/>
								</div>

								<div className="space-y-2">
									<Label>Upload Files</Label>
									<FileUpload onFilesUploaded={handleSubmissionFilesUploaded} maxFiles={5} maxFileSize={10} />
								</div>

								{submissionFiles.length > 0 && (
									<div className="space-y-2">
										<Label className="text-sm font-medium">Files to Submit ({submissionFiles.length})</Label>
										<div className="flex flex-wrap gap-2">
											{submissionFiles.map((fileName, index) => (
												<Badge key={index} variant="outline" className="text-xs">
													{fileName}
												</Badge>
											))}
										</div>
									</div>
								)}

								<div className="flex gap-2">
									<Button
										size="sm"
										onClick={handleSubmitWork}
										disabled={submissionFiles.length === 0 && !submissionText.trim()}
									>
										Submit Work
									</Button>
									<Button size="sm" variant="outline" onClick={() => setShowSubmissionForm(false)}>
										Cancel
									</Button>
								</div>
							</div>
						)}
					</div>

					{/* Comments Section */}
					<div className="space-y-3">
						<div className="flex items-center justify-between">
							<Label className="text-sm font-medium flex items-center gap-2">
								<MessageSquare className="h-4 w-4" />
								Comments
							</Label>
							<Button size="sm" variant="outline" onClick={() => setIsAddingComment(!isAddingComment)}>
								Add Comment
							</Button>
						</div>

						{isAddingComment && (
							<div className="space-y-2">
								<Textarea
									value={comment}
									onChange={(e) => setComment(e.target.value)}
									placeholder="Add a comment..."
									rows={3}
								/>
								<div className="flex gap-2">
									<Button size="sm" onClick={handleAddComment}>
										Add Comment
									</Button>
									<Button size="sm" variant="outline" onClick={() => setIsAddingComment(false)}>
										Cancel
									</Button>
								</div>
							</div>
						)}

						<div className="text-sm text-muted-foreground">
							<p>Comments feature will be enhanced in future updates.</p>
						</div>
					</div>

					{/* Action Buttons */}
					<div className="flex gap-2 pt-4 border-t">
						{nextStatus && onStatusChange && (
							<Button onClick={() => onStatusChange(task.id, nextStatus)}>
								Mark as {nextStatus.replace("-", " ")}
							</Button>
						)}
						<Button variant="outline" onClick={onClose}>
							Close
						</Button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
		);
	} catch (error) {
		console.error('TaskDetailsModal error:', error);
		return (
			<Dialog open={isOpen} onOpenChange={onClose}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Error</DialogTitle>
					</DialogHeader>
					<p>There was an error loading this task. Please try again.</p>
					<Button onClick={onClose}>Close</Button>
				</DialogContent>
			</Dialog>
		);
	}
}
