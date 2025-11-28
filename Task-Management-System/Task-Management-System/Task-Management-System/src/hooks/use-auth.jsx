import { useState, useEffect, createContext, useContext } from "react";
import { AuthService } from "../lib/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
	const [authState, setAuthState] = useState({
		user: null,
		isAuthenticated: false,
		isLoading: true,
	});

	const authService = AuthService.getInstance();

	useEffect(() => {
		// Check for existing user session
		const currentUser = authService.getCurrentUser();
		setAuthState({
			user: currentUser,
			isAuthenticated: !!currentUser,
			isLoading: false,
		});
	}, []);

	const login = async (email, password) => {
		setAuthState((prev) => ({ ...prev, isLoading: true }));
		try {
			const user = await authService.login(email, password);
			if (user) {
				setAuthState({
					user,
					isAuthenticated: true,
					isLoading: false,
				});
				return true;
			}
			setAuthState((prev) => ({ ...prev, isLoading: false }));
			return false;
		} catch (error) {
			setAuthState((prev) => ({ ...prev, isLoading: false }));
			return false;
		}
	};

	const register = async (email, password, name) => {
		setAuthState((prev) => ({ ...prev, isLoading: true }));
		try {
			const result = await authService.register(email, password, name);
			setAuthState((prev) => ({ ...prev, isLoading: false }));
			return result;
		} catch (error) {
			setAuthState((prev) => ({ ...prev, isLoading: false }));
			throw error;
		}
	};

	const logout = () => {
		authService.logout();
		setAuthState({
			user: null,
			isAuthenticated: false,
			isLoading: false,
		});
	};

	return (
		<AuthContext.Provider value={{ authState, login, register, logout }}>
			{children}
		</AuthContext.Provider>
	);
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
}
