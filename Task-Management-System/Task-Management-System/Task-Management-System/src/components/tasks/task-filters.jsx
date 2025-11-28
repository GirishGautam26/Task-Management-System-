import React from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Badge } from "../ui/badge";
import { Search, Filter, X } from "lucide-react";

export function TaskFilters({
	searchTerm,
	onSearchChange,
	statusFilter,
	onStatusFilterChange,
	priorityFilter,
	onPriorityFilterChange,
	onClearFilters,
	hasActiveFilters,
}) {
	return (
		<div className="space-y-4">
			<div className="flex items-center gap-2">
				<Filter className="h-4 w-4 text-muted-foreground" />
				<span className="text-sm font-medium">Filters</span>
				{hasActiveFilters && (
					<Badge variant="secondary" className="text-xs">
						Active
					</Badge>
				)}
			</div>

			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				{/* Search */}
				<div className="relative">
					<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
					<Input
						placeholder="Search tasks..."
						value={searchTerm}
						onChange={(e) => onSearchChange(e.target.value)}
						className="pl-10"
					/>
				</div>

				{/* Status Filter */}
				<Select value={statusFilter} onValueChange={onStatusFilterChange}>
					<SelectTrigger>
						<SelectValue placeholder="All Statuses" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="all">All Statuses</SelectItem>
						<SelectItem value="pending">Pending</SelectItem>
						<SelectItem value="in-progress">In Progress</SelectItem>
						<SelectItem value="completed">Completed</SelectItem>
					</SelectContent>
				</Select>

				{/* Priority Filter */}
				<Select value={priorityFilter} onValueChange={onPriorityFilterChange}>
					<SelectTrigger>
						<SelectValue placeholder="All Priorities" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="all">All Priorities</SelectItem>
						<SelectItem value="high">High</SelectItem>
						<SelectItem value="medium">Medium</SelectItem>
						<SelectItem value="low">Low</SelectItem>
					</SelectContent>
				</Select>

				{/* Clear Filters */}
				<Button
					variant="outline"
					onClick={onClearFilters}
					disabled={!hasActiveFilters}
					className="flex items-center gap-2 bg-transparent"
				>
					<X className="h-4 w-4" />
					Clear Filters
				</Button>
			</div>
		</div>
	);
}
