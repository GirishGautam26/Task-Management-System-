import { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Alert, AlertDescription } from "../ui/alert";
import { useAuth } from "../../hooks/use-auth";

export function LoginForm({ onSuccess, onSwitchToRegister }) {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const { login, authState } = useAuth();

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		if (!email || !password) {
			setError("Please fill in all fields");
			return;
		}
		try {
			const success = await login(email, password);
			if (success) {
				onSuccess?.();
			}
		} catch (error) {
			setError(error.message || "Login failed");
		}
	};

	return (
		<Card className="w-full max-w-md mx-auto">
			<CardHeader className="text-center">
				<CardTitle className="text-2xl font-bold">Sign In</CardTitle>
				<CardDescription>Enter your credentials to access the task management system</CardDescription>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="email">Email</Label>
						<Input
							id="email"
							type="email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							placeholder="Enter your email"
							required
						/>
					</div>

					<div className="space-y-2">
						<Label htmlFor="password">Password</Label>
						<Input
							id="password"
							type="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							placeholder="Enter your password"
							required
						/>
					</div>

					{error && (
						<Alert variant="destructive">
							<AlertDescription>{error}</AlertDescription>
						</Alert>
					)}

					<Button type="submit" className="w-full" disabled={authState.isLoading}>
						{authState.isLoading ? "Signing in..." : "Sign In"}
					</Button>
				</form>

				<div className="mt-4 text-center">
					<p className="text-sm text-muted-foreground">
						Don't have an account?{" "}
						<button type="button" onClick={onSwitchToRegister} className="text-primary hover:underline">
							Register here
						</button>
					</p>
				</div>

				<div className="mt-4 p-3 bg-muted rounded-md">
					<p className="text-xs text-muted-foreground">
						<strong>Note:</strong> You must register first and wait for admin approval before logging in.
					</p>
				</div>
			</CardContent>
		</Card>
	);
}

export default LoginForm;
