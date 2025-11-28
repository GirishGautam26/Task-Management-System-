import React, { useState, useRef } from "react";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Progress } from "../ui/progress";
import { Upload, X, CheckCircle, AlertCircle } from "lucide-react";
import { cn } from "../../lib/utils";

export function FileUpload({
	onFilesUploaded,
	maxFiles = 5,
	maxFileSize = 10,
	acceptedTypes = ["image/*", "application/pdf", ".doc", ".docx", ".txt"],
	className,
}) {
	const [files, setFiles] = useState([]);
	const [isDragOver, setIsDragOver] = useState(false);
	const fileInputRef = useRef(null);

	const handleFileSelect = (selectedFiles) => {
		if (!selectedFiles) return;

		const newFiles = [];
		const fileNames = [];

		Array.from(selectedFiles).forEach((file) => {
			// Check file size
			if (file.size > maxFileSize * 1024 * 1024) {
				newFiles.push({
					name: file.name,
					size: file.size,
					type: file.type,
					status: "error",
					progress: 0,
					error: `File size exceeds ${maxFileSize}MB limit`,
				});
				return;
			}

			// Check file type
			const isValidType = acceptedTypes.some((type) => {
				if (type.includes("*")) {
					return file.type.startsWith(type.replace("*", ""));
				}
				return file.type === type || file.name.toLowerCase().endsWith(type);
			});

			if (!isValidType) {
				newFiles.push({
					name: file.name,
					size: file.size,
					type: file.type,
					status: "error",
					progress: 0,
					error: "File type not supported",
				});
				return;
			}

			// Simulate file upload
			const uploadFile = {
				name: file.name,
				size: file.size,
				type: file.type,
				status: "uploading",
				progress: 0,
			};

			newFiles.push(uploadFile);
			fileNames.push(file.name);

			// Simulate upload progress
			const interval = setInterval(() => {
				setFiles((prev) => {
					const updated = prev.map((f) => {
						if (f.name === file.name && f.status === "uploading") {
							const newProgress = Math.min(f.progress + Math.random() * 30, 100);
							if (newProgress >= 100) {
								clearInterval(interval);
								return { ...f, progress: 100, status: "success" };
							}
							return { ...f, progress: newProgress };
						}
						return f;
					});
					return updated;
				});
			}, 200);
		});

		// Check total file limit
		if (files.length + newFiles.length > maxFiles) {
			alert(`Maximum ${maxFiles} files allowed`);
			return;
		}

		setFiles((prev) => [...prev, ...newFiles]);

		// Call callback with successful file names
		setTimeout(() => {
			const successfulFiles = fileNames.filter((name) => {
				const file = newFiles.find((f) => f.name === name);
				return file && file.status !== "error";
			});
			if (successfulFiles.length > 0) {
				if (onFilesUploaded) onFilesUploaded(successfulFiles);
			}
		}, 2000);
	};

	const handleDragOver = (e) => {
		e.preventDefault();
		setIsDragOver(true);
	};

	const handleDragLeave = (e) => {
		e.preventDefault();
		setIsDragOver(false);
	};

	const handleDrop = (e) => {
		e.preventDefault();
		setIsDragOver(false);
		handleFileSelect(e.dataTransfer.files);
	};

	const removeFile = (fileName) => {
		setFiles((prev) => prev.filter((f) => f.name !== fileName));
	};

	const formatFileSize = (bytes) => {
		if (bytes === 0) return "0 Bytes";
		const k = 1024;
		const sizes = ["Bytes", "KB", "MB", "GB"];
		const i = Math.floor(Math.log(bytes) / Math.log(k));
		return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
	};

	const getFileIcon = (type) => {
		if (type.startsWith("image/")) return "🖼️";
		if (type === "application/pdf") return "📄";
		if (type.includes("word") || type.includes("document")) return "📝";
		return "📎";
	};

	return (
		<div className={cn("space-y-4", className)}>
			{/* Upload Area */}
			<Card
				className={cn(
					"border-2 border-dashed transition-colors cursor-pointer",
					isDragOver ? "border-primary bg-primary/5" : "border-muted-foreground/25"
				)}
				onDragOver={handleDragOver}
				onDragLeave={handleDragLeave}
				onDrop={handleDrop}
				onClick={() => fileInputRef.current?.click()}
			>
				<CardContent className="flex flex-col items-center justify-center py-8">
					<Upload className={cn("h-10 w-10 mb-4", isDragOver ? "text-primary" : "text-muted-foreground")} />
					<div className="text-center space-y-2">
						<p className="text-lg font-medium">Drop files here or click to browse</p>
						<p className="text-sm text-muted-foreground">
							Maximum {maxFiles} files, up to {maxFileSize}MB each
						</p>
						<p className="text-xs text-muted-foreground">Supported: {acceptedTypes.join(", ")}</p>
					</div>
				</CardContent>
			</Card>

			<input
				ref={fileInputRef}
				type="file"
				multiple
				accept={acceptedTypes.join(",")}
				onChange={(e) => handleFileSelect(e.target.files)}
				className="hidden"
			/>

			{/* File List */}
			{files.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Uploaded Files ({files.length})</CardTitle>
						<CardDescription>Track your file upload progress</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-3">
							{files.map((file, index) => (
								<div key={`${file.name}-${index}`} className="flex items-center gap-3 p-3 border rounded-lg">
									<div className="text-2xl">{getFileIcon(file.type)}</div>

									<div className="flex-1 min-w-0">
										<div className="flex items-center justify-between mb-1">
											<p className="text-sm font-medium truncate">{file.name}</p>
											<div className="flex items-center gap-2">
												{file.status === "success" && <CheckCircle className="h-4 w-4 text-green-600" />}
												{file.status === "error" && <AlertCircle className="h-4 w-4 text-red-600" />}
												<Button
													size="sm"
													variant="ghost"
													onClick={(e) => {
														e.stopPropagation();
														removeFile(file.name);
													}}
													className="h-6 w-6 p-0"
												>
													<X className="h-3 w-3" />
												</Button>
											</div>
										</div>

										<div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
											<span>{formatFileSize(file.size)}</span>
											<Badge
												variant={
													file.status === "success"
														? "default"
														: file.status === "error"
														? "destructive"
														: "secondary"
												}
												className="text-xs"
											>
												{file.status === "uploading" ? "Uploading..." : file.status}
											</Badge>
										</div>

										{file.status === "uploading" && <Progress value={file.progress} className="h-2" />}

										{file.error && <p className="text-xs text-red-600 mt-1">{file.error}</p>}
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
