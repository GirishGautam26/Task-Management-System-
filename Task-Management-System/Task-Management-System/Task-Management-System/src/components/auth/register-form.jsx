import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Alert, AlertDescription } from "../ui/alert";
import { useAuth } from "../../hooks/use-auth";

export function RegisterForm({ onSuccess, onSwitchToLogin }) {
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		password: "",
		confirmPassword: "",
	});
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");
	const { register, authState } = useAuth();

	const handleChange = (e) => {
		setFormData((prev) => ({
			...prev,
			[e.target.name]: e.target.value,
		}));
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		setSuccess("");
		if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
			setError("Please fill in all fields");
			return;
		}
		if (formData.password !== formData.confirmPassword) {
			setError("Passwords do not match");
			return;
		}
		if (formData.password.length < 6) {
			setError("Password must be at least 6 characters long");
			return;
		}
		try {
			const result = await register(formData.email, formData.password, formData.name);
			if (typeof result === "string") {
				setError(result);
				return;
			}
			setSuccess("Registration successful! Your account is pending admin approval.");
			setFormData({ name: "", email: "", password: "", confirmPassword: "" });
			setTimeout(() => {
				onSuccess?.();
			}, 2000);
		} catch (error) {
			console.error('Registration error details:', error);
			setError("Registration failed. Please try again.");
		}
	};

	return (
		<Card className="w-full max-w-md mx-auto">
			<CardHeader className="text-center">
				<CardTitle className="text-2xl font-bold">Register</CardTitle>
				<CardDescription>Create a new account to access the task management system</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="name">Full Name</Label>
						<Input
							id="name"
							name="name"
							type="text"
							value={formData.name}
							onChange={handleChange}
							placeholder="Enter your full name"
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="email">Email</Label>
						<Input
							id="email"
							name="email"
							type="email"
							value={formData.email}
							onChange={handleChange}
							placeholder="Enter your email"
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="password">Password</Label>
						<Input
							id="password"
							name="password"
							type="password"
							value={formData.password}
							onChange={handleChange}
							placeholder="Enter your password"
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="confirmPassword">Confirm Password</Label>
						<Input
							id="confirmPassword"
							name="confirmPassword"
							type="password"
							value={formData.confirmPassword}
							onChange={handleChange}
							placeholder="Confirm your password"
							required
						/>
					</div>

					{error && (
						<Alert variant="destructive">
							<AlertDescription>{error}</AlertDescription>
						</Alert>
					)}

					{success && (
						<Alert>
							<AlertDescription>{success}</AlertDescription>
						</Alert>
					)}

					<Button type="submit" className="w-full" disabled={authState.isLoading}>
						{authState.isLoading ? "Creating Account..." : "Create Account"}
					</Button>
				</form>

				<div className="mt-4 p-3 bg-muted rounded-md">
					<p className="text-xs text-muted-foreground">
						<strong>Note:</strong> After registration, your account will need admin approval before you can log in.
					</p>
				</div>

				<div className="mt-4 text-center">
					<p className="text-sm text-muted-foreground">
						Already have an account?{" "}
						<button type="button" onClick={onSwitchToLogin} className="text-primary hover:underline">
							Sign in here
						</button>
					</p>
				</div>
			</CardContent>
		</Card>
	);
}

export default RegisterForm;
