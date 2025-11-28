import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { CheckCircle, Clock, AlertCircle, ListTodo, FileCheck } from "lucide-react";

export function StatsOverview({ stats }) {
	const statItems = [
		{
			title: "Total Tasks",
			value: stats.total,
			icon: ListTodo,
			color: "text-blue-600 dark:text-blue-400",
			bgColor: "bg-blue-100 dark:bg-blue-900/20",
		},
		{
			title: "Pending",
			value: stats.pending,
			icon: AlertCircle,
			color: "text-orange-600 dark:text-orange-400",
			bgColor: "bg-orange-100 dark:bg-orange-900/20",
		},
		{
			title: "In Progress",
			value: stats.inProgress,
			icon: Clock,
			color: "text-blue-600 dark:text-blue-400",
			bgColor: "bg-blue-100 dark:bg-blue-900/20",
		},
		{
			title: "Submitted",
			value: stats.submitted || 0,
			icon: FileCheck,
			color: "text-purple-600 dark:text-purple-400",
			bgColor: "bg-purple-100 dark:bg-purple-900/20",
		},
		{
			title: "Completed",
			value: stats.completed,
			icon: CheckCircle,
			color: "text-green-600 dark:text-green-400",
			bgColor: "bg-green-100 dark:bg-green-900/20",
		},
	];

	return (
		<div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
			{statItems.map((item) => {
				const Icon = item.icon;
				return (
					<Card key={item.title}>
						<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
							<CardTitle className="text-sm font-medium text-muted-foreground">{item.title}</CardTitle>
							<div className={`p-2 rounded-full ${item.bgColor}`}>
								<Icon className={`h-4 w-4 ${item.color}`} />
							</div>
						</CardHeader>
						<CardContent>
							<div className="text-2xl font-bold">{item.value}</div>
						</CardContent>
					</Card>
				);
			})}
		</div>
	);
}

export default StatsOverview;
