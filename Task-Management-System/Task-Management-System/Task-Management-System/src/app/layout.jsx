import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { AuthProvider } from "../hooks/use-auth";
import { Suspense } from "react";
import "./globals.css";

export default function RootLayout({ children }) {
	return (
		<html lang="en">
			<body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
				<Suspense fallback={<div>Loading...</div>}>
					<AuthProvider>{children}</AuthProvider>
				</Suspense>
			</body>
		</html>
	);
}
