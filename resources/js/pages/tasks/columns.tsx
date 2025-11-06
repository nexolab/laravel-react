import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { Task } from '@/types';
import { router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    AlertCircle,
    ArrowDown,
    ArrowUp,
    Bug,
    CheckCircle2,
    FileText,
    Lightbulb,
    Minus,
    MoreHorizontal,
    Pencil,
    Sparkles,
    Trash2,
    XCircle,
} from 'lucide-react';

export const taskColumns: ColumnDef<Task>[] = [
    {
        id: 'select',
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && 'indeterminate')
                }
                onCheckedChange={(value) =>
                    table.toggleAllPageRowsSelected(!!value)
                }
                aria-label="Select all"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },
    {
        accessorKey: 'task_id',
        id: 'task_id',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Task ID" />
        ),
        cell: ({ row }) => {
            return (
                <span className="font-mono text-xs font-medium">
                    {row.getValue('task_id')}
                </span>
            );
        },
        enableColumnFilter: true,
        meta: {
            label: 'Task ID',
            variant: 'text',
            placeholder: 'Search by ID...',
        },
        enableSorting: true,
    },
    {
        accessorKey: 'title',
        id: 'title',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Title" />
        ),
        cell: ({ row }) => {
            const task = row.original;

            return (
                <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium">{task.title}</span>
                    {task.description && (
                        <span className="line-clamp-1 text-xs text-muted-foreground">
                            {task.description}
                        </span>
                    )}
                </div>
            );
        },
        enableColumnFilter: true,
        meta: {
            label: 'Title',
            variant: 'text',
            placeholder: 'Search by title...',
        },
        enableSorting: true,
    },
    {
        accessorKey: 'label',
        id: 'label',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Label" />
        ),
        cell: ({ row }) => {
            const label = row.getValue('label') as Task['label'];
            const labelConfig = {
                enhancement: {
                    icon: Sparkles,
                    label: 'Enhancement',
                    className: 'text-purple-600',
                    badgeClass:
                        'bg-purple-100 text-purple-700 border-purple-200',
                },
                documentation: {
                    icon: FileText,
                    label: 'Documentation',
                    className: 'text-blue-600',
                    badgeClass: 'bg-blue-100 text-blue-700 border-blue-200',
                },
                feature: {
                    icon: Lightbulb,
                    label: 'Feature',
                    className: 'text-green-600',
                    badgeClass: 'bg-green-100 text-green-700 border-green-200',
                },
                bug: {
                    icon: Bug,
                    label: 'Bug',
                    className: 'text-red-600',
                    badgeClass: 'bg-red-100 text-red-700 border-red-200',
                },
            };

            const config = labelConfig[label];
            const Icon = config.icon;

            return (
                <Badge
                    variant="outline"
                    className={`${config.badgeClass} text-xs`}
                >
                    <Icon className={`mr-1 h-3 w-3 ${config.className}`} />
                    {config.label}
                </Badge>
            );
        },
        filterFn: (row, id, value) => {
            return value.includes(row.getValue(id));
        },
        enableColumnFilter: true,
        meta: {
            label: 'Label',
            variant: 'multiSelect',
            options: [
                { label: 'Enhancement', value: 'enhancement' },
                { label: 'Documentation', value: 'documentation' },
                { label: 'Feature', value: 'feature' },
                { label: 'Bug', value: 'bug' },
            ],
        },
        enableSorting: true,
    },
    {
        accessorKey: 'status',
        id: 'status',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Status" />
        ),
        cell: ({ row }) => {
            const status = row.getValue('status') as Task['status'];
            const statusConfig = {
                todo: {
                    icon: Minus,
                    label: 'To Do',
                    className: 'text-gray-600',
                    badgeClass: 'bg-gray-100 text-gray-700 border-gray-200',
                },
                'in-progress': {
                    icon: AlertCircle,
                    label: 'In Progress',
                    className: 'text-blue-600',
                    badgeClass: 'bg-blue-100 text-blue-700 border-blue-200',
                },
                done: {
                    icon: CheckCircle2,
                    label: 'Done',
                    className: 'text-green-600',
                    badgeClass: 'bg-green-100 text-green-700 border-green-200',
                },
                canceled: {
                    icon: XCircle,
                    label: 'Canceled',
                    className: 'text-red-600',
                    badgeClass: 'bg-red-100 text-red-700 border-red-200',
                },
            };

            const config = statusConfig[status];
            const Icon = config.icon;

            return (
                <Badge
                    variant="outline"
                    className={`${config.badgeClass} text-xs`}
                >
                    <Icon className={`mr-1 h-3 w-3 ${config.className}`} />
                    {config.label}
                </Badge>
            );
        },
        filterFn: (row, id, value) => {
            return value.includes(row.getValue(id));
        },
        enableColumnFilter: true,
        meta: {
            label: 'Status',
            variant: 'multiSelect',
            options: [
                { label: 'To Do', value: 'todo' },
                { label: 'In Progress', value: 'in-progress' },
                { label: 'Done', value: 'done' },
                { label: 'Canceled', value: 'canceled' },
            ],
        },
        enableSorting: true,
    },
    {
        accessorKey: 'priority',
        id: 'priority',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Priority" />
        ),
        cell: ({ row }) => {
            const priority = row.getValue('priority') as Task['priority'];
            const priorityConfig = {
                high: {
                    icon: ArrowUp,
                    label: 'High',
                    className: 'text-red-600',
                    badgeClass: 'bg-red-100 text-red-700 border-red-200',
                },
                medium: {
                    icon: Minus,
                    label: 'Medium',
                    className: 'text-orange-600',
                    badgeClass:
                        'bg-orange-100 text-orange-700 border-orange-200',
                },
                low: {
                    icon: ArrowDown,
                    label: 'Low',
                    className: 'text-green-600',
                    badgeClass: 'bg-green-100 text-green-700 border-green-200',
                },
            };

            const config = priorityConfig[priority];
            const Icon = config.icon;

            return (
                <Badge
                    variant="outline"
                    className={`${config.badgeClass} text-xs`}
                >
                    <Icon className={`mr-1 h-3 w-3 ${config.className}`} />
                    {config.label}
                </Badge>
            );
        },
        filterFn: (row, id, value) => {
            return value.includes(row.getValue(id));
        },
        enableColumnFilter: true,
        meta: {
            label: 'Priority',
            variant: 'multiSelect',
            options: [
                { label: 'High', value: 'high' },
                { label: 'Medium', value: 'medium' },
                { label: 'Low', value: 'low' },
            ],
        },
        enableSorting: true,
    },
    {
        accessorKey: 'assigned_user',
        id: 'assigned_user',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Assigned To" />
        ),
        cell: ({ row }) => {
            const task = row.original;
            const user = task.assigned_user;

            if (!user) {
                return (
                    <span className="text-xs text-muted-foreground">
                        Unassigned
                    </span>
                );
            }

            const initials = user.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase();

            return (
                <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                        <AvatarImage
                            src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&size=24`}
                            alt={user.name}
                        />
                        <AvatarFallback className="text-xs">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <span className="text-xs">{user.name}</span>
                </div>
            );
        },
        enableSorting: false,
    },
    {
        accessorKey: 'estimated_hours',
        id: 'estimated_hours',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Est. Hours" />
        ),
        cell: ({ row }) => {
            const hours = row.getValue('estimated_hours') as number;
            return <span className="text-sm">{hours}h</span>;
        },
        enableColumnFilter: true,
        meta: {
            label: 'Estimated Hours',
            variant: 'number',
            placeholder: 'Filter by hours...',
        },
        enableSorting: true,
    },
    {
        accessorKey: 'due_date',
        id: 'due_date',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Due Date" />
        ),
        cell: ({ row }) => {
            const dueDate = row.getValue('due_date') as string | null;
            if (!dueDate) {
                return (
                    <span className="text-xs text-muted-foreground">—</span>
                );
            }
            const date = new Date(dueDate);
            const isOverdue = date < new Date() && row.original.status !== 'done';
            return (
                <span
                    className={`text-xs ${isOverdue ? 'text-red-600 font-medium' : ''}`}
                >
                    {date.toLocaleDateString()}
                </span>
            );
        },
        enableColumnFilter: true,
        meta: {
            label: 'Due Date',
            variant: 'dateRange',
        },
        enableSorting: true,
    },
    {
        accessorKey: 'created_at',
        id: 'created_at',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Created At" />
        ),
        cell: ({ row }) => {
            const date = new Date(row.getValue('created_at'));
            return <span className="text-xs">{date.toLocaleDateString()}</span>;
        },
        enableColumnFilter: true,
        meta: {
            label: 'Created At',
            variant: 'dateRange',
        },
        enableSorting: true,
    },
    {
        id: 'actions',
        cell: ({ row }) => {
            const task = row.original;

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem
                            onClick={() =>
                                navigator.clipboard.writeText(task.task_id)
                            }
                        >
                            Copy task ID
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() =>
                                router.visit(`/tasks/${task.id}/edit`)
                            }
                        >
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => {
                                if (
                                    confirm(
                                        'Are you sure you want to delete this task?',
                                    )
                                ) {
                                    router.delete(`/tasks/${task.id}`);
                                }
                            }}
                            className="text-destructive focus:text-destructive"
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            );
        },
    },
];

