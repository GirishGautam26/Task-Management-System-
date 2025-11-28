import { useState, useEffect } from "react";
import { AuthService } from "../../lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { CheckCircle, XCircle, Clock, Mail, Calendar } from "lucide-react";
import { format } from "date-fns";
import { ToastProvider, ToastViewport, Toast, ToastTitle, ToastDescription, ToastClose } from "../ui/toast";

export function UserManagement() {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [toastOpen, setToastOpen] = useState(false);
    const [toastMsg, setToastMsg] = useState("");

    const authService = AuthService.getInstance();

    const loadUsers = async () => {
        try {
            const response = await fetch('http://localhost:9191/api/users/all', {
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            
            if (response.ok) {
                const users = await response.json();
                setUsers(users);
            } else {
                console.error('Failed to load users');
            }
        } catch (error) {
            console.error('Error loading users:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleStatusChange = async (userId, status) => {
        const currentUser = authService.getCurrentUser();
        if (currentUser?.role?.toString().toUpperCase() === "ADMIN" && userId === currentUser.id && status === "rejected") {
            alert("You cannot revoke your own admin access!");
            return;
        }
        
        try {
            let endpoint, method;
            if (status === "approved") {
                endpoint = `/users/${userId}/approve`;
                method = 'POST';
            } else if (status === "rejected") {
                // Use the reject endpoint which will delete the user
                endpoint = `/users/${userId}/reject`;
                method = 'POST';
            } else {
                endpoint = `/users/${userId}/status?status=${status}`;
                method = 'POST';
            }
            
            const response = await fetch(`http://localhost:9191/api${endpoint}`, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            
            if (response.ok || response.status === 204) {
                setToastMsg(`User ${status === "approved" ? "approved" : "deleted"} successfully!`);
                setToastOpen(true);
                await loadUsers(); // Reload the user list
            } else {
                throw new Error('Failed to update user');
            }
        } catch (error) {
            console.error('Error updating user status:', error);
            alert("Cannot perform this action!");
            // Re-sync from source of truth if failed
            await loadUsers();
        }
    };

    const getStatusIcon = (status) => {
        switch (status?.toString().toLowerCase()) {
            case "active":
            case "approved":
                return <CheckCircle className="h-4 w-4 text-green-600" />;
            case "inactive":
            case "rejected":
                return <XCircle className="h-4 w-4 text-red-600" />;
            case "pending":
                return <Clock className="h-4 w-4 text-yellow-600" />;
            default:
                return null;
        }
    };

    const getStatusColor = (status) => {
        switch (status?.toString().toLowerCase()) {
            case "active":
            case "approved":
                return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
            case "inactive":
            case "rejected":
                return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
            case "pending":
                return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
            default:
                return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
        }
    };

    const pendingUsers = users.filter((user) => user.status?.toString().toLowerCase() === "pending");
    const approvedUsers = users.filter((user) => user.status?.toString().toLowerCase() === "active" || user.status?.toString().toLowerCase() === "approved");
    const rejectedUsers = users.filter((user) => user.status?.toString().toLowerCase() === "inactive" || user.status?.toString().toLowerCase() === "rejected");

    const currentUser = authService.getCurrentUser();

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <ToastProvider>
            <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                            <Mail className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{users.length}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
                            <Clock className="h-4 w-4 text-yellow-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{pendingUsers.length}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Approved</CardTitle>
                            <CheckCircle className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{approvedUsers.length}</div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
                            <XCircle className="h-4 w-4 text-red-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{rejectedUsers.length}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Pending Approvals */}
                {pendingUsers.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5 text-yellow-600" />
                                Pending Approvals ({pendingUsers.length})
                            </CardTitle>
                            <CardDescription>Users waiting for account approval</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {pendingUsers.map((user) => (
                                    <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                                        <div className="space-y-1">
                                            <div className="font-medium">{user.name}</div>
                                            <div className="text-sm text-muted-foreground">{user.email}</div>
                                            <div className="text-xs text-muted-foreground flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                Registered {format(new Date(user.createdAt), "MMM dd, yyyy")}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                size="sm"
                                                onClick={() => handleStatusChange(user.id, "approved")}
                                                className="bg-green-600 hover:bg-green-700"
                                            >
                                                Approve
                                            </Button>
                                            <Button size="sm" variant="destructive" onClick={() => handleStatusChange(user.id, "rejected")}>Reject</Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* All Users Table */}
                <Card>
                    <CardHeader>
                        <CardTitle>All Users</CardTitle>
                        <CardDescription>Manage all user accounts and their status</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Registered</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell className="font-medium">{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="capitalize">{user.role}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                {getStatusIcon(user.status)}
                                                <Badge className={`text-xs ${getStatusColor(user.status)}`}>{user.status}</Badge>
                                            </div>
                                        </TableCell>
                                        <TableCell>{format(new Date(user.createdAt), "MMM dd, yyyy")}</TableCell>
                                        <TableCell>
                                            {user.status?.toString().toLowerCase() === "pending" && (
                                                <div className="flex gap-1">
                                                    <Button size="sm" variant="outline" onClick={() => handleStatusChange(user.id, "approved")}>Approve</Button>
                                                    <Button size="sm" variant="outline" onClick={() => handleStatusChange(user.id, "rejected")}>Reject</Button>
                                                </div>
                                            )}
                                            {(user.status?.toString().toLowerCase() === "active" || user.status?.toString().toLowerCase() === "approved") && user.id !== currentUser?.id && (
                                                <Button size="sm" variant="destructive" onClick={() => handleStatusChange(user.id, "rejected")}>Revoke</Button>
                                            )}
                                            {(user.status?.toString().toLowerCase() === "active" || user.status?.toString().toLowerCase() === "approved") && user.id === currentUser?.id && (
                                                <Badge variant="secondary" className="text-xs">Current Admin</Badge>
                                            )}
                                            {(user.status?.toString().toLowerCase() === "inactive" || user.status?.toString().toLowerCase() === "rejected") && (
                                                <Button size="sm" variant="outline" onClick={() => handleStatusChange(user.id, "approved")}>Approve</Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
                {/* Toasts */}
                <Toast open={toastOpen} onOpenChange={setToastOpen}>
                    <ToastTitle>Success</ToastTitle>
                    <ToastDescription>{toastMsg}</ToastDescription>
                    <ToastClose />
                </Toast>
                <ToastViewport />
            </div>
        </ToastProvider>
    );
}

export default UserManagement;
