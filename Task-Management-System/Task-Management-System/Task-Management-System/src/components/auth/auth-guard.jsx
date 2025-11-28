import { useAuth } from "../../hooks/use-auth";

export function AuthGuard({ children, fallback, requireRole }) {
	const { authState } = useAuth();

	if (authState.isLoading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
			</div>
		);
	}

	if (!authState.isAuthenticated || !authState.user) {
		return fallback || <div>Please log in to access this page.</div>;
	}

	if (requireRole && authState.user.role !== requireRole) {
		return <div>You don't have permission to access this page.</div>;
	}

	return <>{children}</>;
}
