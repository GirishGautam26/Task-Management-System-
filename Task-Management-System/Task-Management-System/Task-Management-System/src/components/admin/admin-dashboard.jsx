import { useAuth } from "../../hooks/use-auth";
import { UserManagement } from "./user-management";
import TaskAssignment from "./task-assignment-fixed";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Badge } from "../ui/badge";
import { LogOut, Users, ClipboardList, Settings, Trash2, RefreshCw } from "lucide-react";
import { AuthService } from "../../lib/auth";
import { TaskService } from "../../lib/tasks";
import { useState } from "react";

export function AdminDashboard() {
	console.log('AdminDashboard component is being rendered');

	const { authState, logout } = useAuth();
	const [isClearing, setIsClearing] = useState(false);

	// Debug logging
	console.log('AdminDashboard render - authState:', authState);
	console.log('AdminDashboard render - authState.user:', authState.user);
	console.log('AdminDashboard render - authState.isAuthenticated:', authState.isAuthenticated);
	console.log('AdminDashboard render - authState.isLoading:', authState.isLoading);

	const authService = AuthService.getInstance();
	const taskService = TaskService.getInstance();

	// Additional debug
	console.log('AdminDashboard render - authService.getCurrentUser():', authService.getCurrentUser());

	const handleClearAllData = async () => {
		if (
			window.confirm(
				"Are you sure you want to clear all data? This will remove all users (except admin) and tasks. This action cannot be undone."
			)
		) {
			setIsClearing(true);
			authService.clearAllData();
			taskService.clearAllTasks();
			setTimeout(() => {
				setIsClearing(false);
				window.location.reload();
			}, 1000);
		}
	};

	const handleRemoveDuplicates = () => {
		if (window.confirm("Remove duplicate users? This will keep only the first occurrence of each email.")) {
			authService.removeDuplicateUsers();
			window.location.reload();
		}
	};

	if (!authState.user || authState.user.role?.toString().toUpperCase() !== "ADMIN") {
		console.log('AdminDashboard - Access denied check:', {
			authStateUser: authState.user,
			userRole: authState.user?.role,
			isAuthenticated: authState.isAuthenticated,
			isLoading: authState.isLoading
		});

		return (
			<div className="min-h-screen bg-background flex items-center justify-center">
				<Card className="w-full max-w-md">
					<CardHeader>
						<CardTitle>Access Denied</CardTitle>
						<CardDescription>You don't have permission to access the admin panel.</CardDescription>
					</CardHeader>
					<CardContent>
						<Button onClick={logout} className="w-full">
							Return to Login
						</Button>
					</CardContent>
				</Card>
			</div>
		);
	}

	// If we reach here, user is authenticated as admin
	console.log('AdminDashboard - User authenticated as admin, rendering dashboard');

	return (
		<div className="min-h-screen bg-background">
			<div className="flex flex-col h-screen">
				{/* Header */}
				<header className="border-b bg-card w-full" style={{height: '4rem'}}>
					<div className="w-full h-full">
						<div className="flex items-center justify-between h-full px-4">
							<div>
								<h1 className="text-2xl font-bold">Admin Panel</h1>
								<p className="text-sm text-muted-foreground">Welcome back, {authState.user.name}</p>
							</div>
							<div className="flex items-center gap-4">
								<Badge
									variant="outline"
									className="capitalize bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
								>
									{authState.user.role}
								</Badge>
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
					<div className="max-w-none w-full">
						<Tabs defaultValue="users" className="w-full">
							<TabsList className="grid w-full grid-cols-3">
								<TabsTrigger value="users" className="flex items-center gap-2">
									<Users className="h-4 w-4" />
									User Management
								</TabsTrigger>
								<TabsTrigger value="tasks" className="flex items-center gap-2">
									<ClipboardList className="h-4 w-4" />
									Task Assignment
								</TabsTrigger>
								<TabsTrigger value="data" className="flex items-center gap-2">
									<Settings className="h-4 w-4" />
									Data Management
								</TabsTrigger>
							</TabsList>

							<TabsContent value="users" className="mt-6">
								<UserManagement />
							</TabsContent>

							<TabsContent value="tasks" className="mt-6">
								<TaskAssignment />
							</TabsContent>

							<TabsContent value="data" className="mt-6">
								<div className="space-y-6">
									<div>
										<h2 className="text-2xl font-bold">Data Management</h2>
										<p className="text-muted-foreground">Manage system data and resolve issues</p>
									</div>

									<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
										<Card>
											<CardHeader>
												<CardTitle className="flex items-center gap-2">
													<RefreshCw className="h-5 w-5" />
													Remove Duplicates
												</CardTitle>
												<CardDescription>Remove duplicate user accounts with the same email address</CardDescription>
											</CardHeader>
											<CardContent>
												<Button onClick={handleRemoveDuplicates} variant="outline" className="w-full bg-transparent">
													Remove Duplicate Users
												</Button>
											</CardContent>
										</Card>

										<Card>
											<CardHeader>
												<CardTitle className="flex items-center gap-2 text-destructive">
													<Trash2 className="h-5 w-5" />
													Clear All Data
												</CardTitle>
												<CardDescription>
													Remove all users (except admin) and tasks. This action cannot be undone.
												</CardDescription>
											</CardHeader>
											<CardContent>
												<Button onClick={handleClearAllData} variant="destructive" className="w-full" disabled={isClearing}>
													{isClearing ? "Clearing..." : "Clear All Data"}
												</Button>
											</CardContent>
										</Card>
									</div>
								</div>
							</TabsContent>
						</Tabs>
					</div>
				</main>
			</div>
		</div>
	);
}

export default AdminDashboard;
