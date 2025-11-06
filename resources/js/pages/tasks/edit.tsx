import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem, Task, User } from '@/types';
import { Head, useForm } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
    {
        title: 'Tasks',
        href: '/tasks',
    },
    {
        title: 'Edit',
        href: '#',
    },
];

interface EditTaskProps {
    task: Task;
    users: User[];
}

export default function EditTask({ task, users }: EditTaskProps) {
    const { data, setData, put, processing, errors } = useForm({
        task_id: task.task_id || '',
        title: task.title || '',
        description: task.description || '',
        label: task.label || ('feature' as 'enhancement' | 'documentation' | 'feature' | 'bug'),
        status: task.status || ('todo' as 'canceled' | 'in-progress' | 'done' | 'todo'),
        priority: task.priority || ('medium' as 'high' | 'low' | 'medium'),
        estimated_hours: task.estimated_hours || 0,
        assigned_to: task.assigned_to || ('' as string | number),
        due_date: task.due_date || '',
    });

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        put(`/tasks/${task.id}`);
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit Task - ${task.task_id}`} />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Edit Task
                        </h1>
                        <p className="text-muted-foreground">
                            Update the task details below
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.history.back()}
                    >
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back
                    </Button>
                </div>

                <form onSubmit={handleSubmit}>
                    <Card>
                        <CardHeader>
                            <CardTitle>Task Information</CardTitle>
                            <CardDescription>
                                Update the task details below.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="task_id">Task ID *</Label>
                                    <Input
                                        id="task_id"
                                        placeholder="e.g., TASK-1234"
                                        value={data.task_id}
                                        onChange={(e) =>
                                            setData('task_id', e.target.value)
                                        }
                                        required
                                    />
                                    {errors.task_id && (
                                        <p className="text-sm text-destructive">
                                            {errors.task_id}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="title">Title *</Label>
                                    <Input
                                        id="title"
                                        value={data.title}
                                        onChange={(e) =>
                                            setData('title', e.target.value)
                                        }
                                        required
                                    />
                                    {errors.title && (
                                        <p className="text-sm text-destructive">
                                            {errors.title}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    placeholder="Describe the task..."
                                    value={data.description}
                                    onChange={(e) =>
                                        setData('description', e.target.value)
                                    }
                                    rows={4}
                                />
                                {errors.description && (
                                    <p className="text-sm text-destructive">
                                        {errors.description}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="space-y-2">
                                    <Label htmlFor="label">Label *</Label>
                                    <Select
                                        value={data.label}
                                        onValueChange={(value) =>
                                            setData(
                                                'label',
                                                value as
                                                    | 'enhancement'
                                                    | 'documentation'
                                                    | 'feature'
                                                    | 'bug',
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select label" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="feature">
                                                Feature
                                            </SelectItem>
                                            <SelectItem value="enhancement">
                                                Enhancement
                                            </SelectItem>
                                            <SelectItem value="bug">
                                                Bug
                                            </SelectItem>
                                            <SelectItem value="documentation">
                                                Documentation
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.label && (
                                        <p className="text-sm text-destructive">
                                            {errors.label}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="status">Status *</Label>
                                    <Select
                                        value={data.status}
                                        onValueChange={(value) =>
                                            setData(
                                                'status',
                                                value as
                                                    | 'canceled'
                                                    | 'in-progress'
                                                    | 'done'
                                                    | 'todo',
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="todo">
                                                To Do
                                            </SelectItem>
                                            <SelectItem value="in-progress">
                                                In Progress
                                            </SelectItem>
                                            <SelectItem value="done">
                                                Done
                                            </SelectItem>
                                            <SelectItem value="canceled">
                                                Canceled
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.status && (
                                        <p className="text-sm text-destructive">
                                            {errors.status}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="priority">Priority *</Label>
                                    <Select
                                        value={data.priority}
                                        onValueChange={(value) =>
                                            setData(
                                                'priority',
                                                value as
                                                    | 'high'
                                                    | 'low'
                                                    | 'medium',
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select priority" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="low">
                                                Low
                                            </SelectItem>
                                            <SelectItem value="medium">
                                                Medium
                                            </SelectItem>
                                            <SelectItem value="high">
                                                High
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {errors.priority && (
                                        <p className="text-sm text-destructive">
                                            {errors.priority}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="space-y-2">
                                    <Label htmlFor="estimated_hours">
                                        Estimated Hours
                                    </Label>
                                    <Input
                                        id="estimated_hours"
                                        type="number"
                                        min="0"
                                        step="0.5"
                                        value={data.estimated_hours}
                                        onChange={(e) =>
                                            setData(
                                                'estimated_hours',
                                                parseFloat(e.target.value) || 0,
                                            )
                                        }
                                    />
                                    {errors.estimated_hours && (
                                        <p className="text-sm text-destructive">
                                            {errors.estimated_hours}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="assigned_to">
                                        Assign To
                                    </Label>
                                    <Select
                                        value={
                                            data.assigned_to
                                                ? String(data.assigned_to)
                                                : ''
                                        }
                                        onValueChange={(value) =>
                                            setData(
                                                'assigned_to',
                                                value ? parseInt(value) : '',
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select user" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="">
                                                Unassigned
                                            </SelectItem>
                                            {users.map((user) => (
                                                <SelectItem
                                                    key={user.id}
                                                    value={String(user.id)}
                                                >
                                                    {user.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.assigned_to && (
                                        <p className="text-sm text-destructive">
                                            {errors.assigned_to}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="due_date">Due Date</Label>
                                    <Input
                                        id="due_date"
                                        type="date"
                                        value={data.due_date}
                                        onChange={(e) =>
                                            setData('due_date', e.target.value)
                                        }
                                    />
                                    {errors.due_date && (
                                        <p className="text-sm text-destructive">
                                            {errors.due_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => window.history.back()}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing ? 'Updating...' : 'Update Task'}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </AppLayout>
    );
}

