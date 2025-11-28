import { useState } from "react";
import { LoginForm } from "../components/auth/login-form";
import { RegisterForm } from "../components/auth/register-form";
import { UserDashboard } from "../components/dashboard/user-dashboard";
import { AdminDashboard } from "../components/admin/admin-dashboard";
import { useAuth } from "../hooks/use-auth";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { CheckCircle, Users, ClipboardList, Shield, FileText, MessageSquare } from "lucide-react";

export default function HomePage() {
	const [showLogin, setShowLogin] = useState(false);
	const [showRegister, setShowRegister] = useState(false);
	const { authState } = useAuth();

	if (authState.isAuthenticated && authState.user) {
		if (authState.user.role === "admin") {
			return <AdminDashboard />;
		}
		return <UserDashboard />;
	}

	if (showLogin) {
		return (
			<div className="min-h-screen bg-background flex items-center justify-center p-4">
				<div className="w-full max-w-md">
					<LoginForm
						onSuccess={() => setShowLogin(false)}
						onSwitchToRegister={() => {
							setShowLogin(false);
							setShowRegister(true);
						}}
					/>
					<div className="mt-4 text-center">
						<Button variant="ghost" onClick={() => setShowLogin(false)}>
							← Back to Home
						</Button>
					</div>
				</div>
			</div>
		);
	}

	if (showRegister) {
		return (
			<div className="min-h-screen bg-background flex items-center justify-center p-4">
				<div className="w-full max-w-md">
					<RegisterForm
						onSuccess={() => setShowRegister(false)}
						onSwitchToLogin={() => {
							setShowRegister(false);
							setShowLogin(true);
						}}
					/>
					<div className="mt-4 text-center">
						<Button variant="ghost" onClick={() => setShowRegister(false)}>
							← Back to Home
						</Button>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
			{/* Header */}
			<header className="bg-white shadow-sm border-b">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="flex justify-between items-center py-6">
						<div className="flex items-center">
							<ClipboardList className="h-8 w-8 text-blue-600 mr-3" />
							<h1 className="text-2xl font-bold text-gray-900">TaskFlow</h1>
						</div>
						<div className="flex space-x-4">
							<Button variant="outline" onClick={() => setShowLogin(true)}>
								Sign In
							</Button>
							<Button onClick={() => setShowRegister(true)}>Get Started</Button>
						</div>
					</div>
				</div>
			</header>

			{/* Hero Section */}
			<section className="py-20">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
					<h2 className="text-4xl font-bold text-gray-900 mb-6">Streamline Your Team's Workflow</h2>
					<p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
						A powerful task management system that helps teams collaborate effectively, track progress, and deliver
						results. Perfect for project managers and team leads.
					</p>
					<div className="flex justify-center space-x-4">
						<Button size="lg" onClick={() => setShowRegister(true)}>
							Get Started
						</Button>
						<Button size="lg" variant="outline" onClick={() => setShowLogin(true)}>
							Sign In
						</Button>
					</div>
				</div>
			</section>

			{/* Features Section */}
			<section className="py-16 bg-white">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="text-center mb-12">
						<h3 className="text-3xl font-bold text-gray-900 mb-4">Everything You Need to Manage Tasks</h3>
						<p className="text-lg text-gray-600">Comprehensive tools for modern team collaboration</p>
					</div>

					<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
						<Card>
							<CardHeader>
								<Users className="h-8 w-8 text-blue-600 mb-2" />
								<CardTitle>Team Collaboration</CardTitle>
							</CardHeader>
							<CardContent>
								<CardDescription>
									Assign tasks to multiple team members, track individual progress, and collaborate seamlessly on shared
									projects.
								</CardDescription>
							</CardContent>
						</Card>

						<Card>
							<CardHeader>
								<FileText className="h-8 w-8 text-green-600 mb-2" />
								<CardTitle>File & Text Submissions</CardTitle>
							</CardHeader>
							<CardContent>
								<CardDescription>
									Submit work through file uploads or text submissions. Flexible options to match your workflow needs.
								</CardDescription>
							</CardContent>
						</Card>

						<Card>
							<CardHeader>
								<Shield className="h-8 w-8 text-purple-600 mb-2" />
								<CardTitle>Admin Approval System</CardTitle>
							</CardHeader>
							<CardContent>
								<CardDescription>
									Maintain quality control with admin approval workflows. Review submissions before marking tasks
									complete.
								</CardDescription>
							</CardContent>
						</Card>

						<Card>
							<CardHeader>
								<CheckCircle className="h-8 w-8 text-emerald-600 mb-2" />
								<CardTitle>Progress Tracking</CardTitle>
							</CardHeader>
							<CardContent>
								<CardDescription>
									Real-time visibility into task status, team progress, and project milestones with detailed analytics.
								</CardDescription>
							</CardContent>
						</Card>

						<Card>
							<CardHeader>
								<MessageSquare className="h-8 w-8 text-orange-600 mb-2" />
								<CardTitle>Task Comments</CardTitle>
							</CardHeader>
							<CardContent>
								<CardDescription>
									Built-in commenting system for task discussions, feedback, and team communication.
								</CardDescription>
							</CardContent>
						</Card>

						<Card>
							<CardHeader>
								<ClipboardList className="h-8 w-8 text-blue-600 mb-2" />
								<CardTitle>Priority Management</CardTitle>
							</CardHeader>
							<CardContent>
								<CardDescription>
									Organize tasks by priority levels, set due dates, and ensure critical work gets done first.
								</CardDescription>
							</CardContent>
						</Card>
					</div>
				</div>
			</section>

			{/* Demo Section */}
			<section className="py-16 bg-gray-50">
				<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
					<h3 className="text-3xl font-bold text-gray-900 mb-6">Try It Now</h3>
					<p className="text-lg text-gray-600 mb-8">
						Experience TaskFlow with the admin account or create your own account to get started.
					</p>

					<div className="grid md:grid-cols-2 gap-6">
						<Card>
							<CardHeader>
								<CardTitle>Admin Account</CardTitle>
								<CardDescription>
									Explore all admin features including user management and task oversight
								</CardDescription>
							</CardHeader>
							<CardContent className="space-y-2">
								<p className="text-sm">
									<strong>Email:</strong> admin@example.com
								</p>
								<p className="text-sm">
									<strong>Password:</strong> admin123
								</p>
								<Button className="w-full mt-4" onClick={() => setShowLogin(true)}>
									Sign In as Admin
								</Button>
							</CardContent>
						</Card>

						<Card>
							<CardHeader>
								<CardTitle>Create Your Account</CardTitle>
								<CardDescription>Start with a fresh account and invite your team members</CardDescription>
							</CardHeader>
							<CardContent>
								<p className="text-sm text-gray-600 mb-4">
									Sign up and get instant access to all features. Completely free to use.
								</p>
								<Button className="w-full" onClick={() => setShowRegister(true)}>
									Create Account
								</Button>
							</CardContent>
						</Card>
					</div>
				</div>
			</section>

			{/* Footer */}
			<footer className="bg-gray-900 text-white py-8">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
					<div className="flex items-center justify-center mb-4">
						<ClipboardList className="h-6 w-6 mr-2" />
						<span className="text-lg font-semibold">TaskFlow</span>
					</div>
					<p className="text-gray-400">
						© 2025 TaskFlow. Built for modern teams who value efficiency and collaboration.
					</p>
				</div>
			</footer>
		</div>
	);
}
