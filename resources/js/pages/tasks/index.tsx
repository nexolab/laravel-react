import { DataTable } from '@/components/data-table/data-table';
import { DataTableDateFilter } from '@/components/data-table/data-table-date-filter';
import { DataTableFacetedFilter } from '@/components/data-table/data-table-faceted-filter';
import { DataTableFilterMenu } from '@/components/data-table/data-table-filter-menu';
import { DataTableSortList } from '@/components/data-table/data-table-sort-list';
import { DataTableViewOptions } from '@/components/data-table/data-table-view-options';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import { useInertiaTable } from '@/hooks/use-inertia-table';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem, PaginatedData, Task, User } from '@/types';
import { Head, router } from '@inertiajs/react';
import { ListFilter, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { taskColumns } from './columns';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
    {
        title: 'Tasks',
        href: '/tasks',
    },
];

interface TasksIndexProps {
    tasks: PaginatedData<Task>;
    users: User[];
}

export default function TasksIndex({ tasks, users }: TasksIndexProps) {
    // Get search from URL - sync on mount and when URL changes
    const getSearchFromUrl = () => {
        if (typeof window === 'undefined') return '';
        const params = new URLSearchParams(window.location.search);
        return params.get('search') || '';
    };

    const [searchValue, setSearchValue] = useState(getSearchFromUrl);

    // Sync search value when URL changes (Inertia updates)
    useEffect(() => {
        const searchFromUrl = getSearchFromUrl();
        if (searchFromUrl !== searchValue) {
            setSearchValue(searchFromUrl);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tasks.current_page, tasks.per_page, tasks.total]);

    const table = useInertiaTable({
        data: tasks.data,
        columns: taskColumns,
        pageCount: tasks.last_page,
        currentPage: tasks.current_page,
        perPage: tasks.per_page,
        getRowId: (row) => String(row.id),
        enableRowSelection: true,
        debounceMs: 300,
    });

    // Handle global search with debounce
    const performSearch = useDebouncedCallback((value: string) => {
        const params = new URLSearchParams(window.location.search);
        if (value) {
            params.set('search', value);
        } else {
            params.delete('search');
        }
        params.set('page', '1'); // Reset to first page

        router.get(
            `${window.location.pathname}?${params.toString()}`,
            {},
            {
                preserveState: false,
                preserveScroll: true,
            },
        );
    }, 300);

    const handleSearch = (value: string) => {
        setSearchValue(value);
        performSearch(value);
    };

    // Get filterable columns
    const labelColumn = table.getColumn('label');
    const statusColumn = table.getColumn('status');
    const priorityColumn = table.getColumn('priority');
    const dueDateColumn = table.getColumn('due_date');
    const createdColumn = table.getColumn('created_at');

    // Filter options
    const labelOptions = useMemo(
        () => [
            { label: 'Enhancement', value: 'enhancement' },
            { label: 'Documentation', value: 'documentation' },
            { label: 'Feature', value: 'feature' },
            { label: 'Bug', value: 'bug' },
        ],
        [],
    );

    const statusOptions = useMemo(
        () => [
            { label: 'To Do', value: 'todo' },
            { label: 'In Progress', value: 'in-progress' },
            { label: 'Done', value: 'done' },
            { label: 'Canceled', value: 'canceled' },
        ],
        [],
    );

    const priorityOptions = useMemo(
        () => [
            { label: 'High', value: 'high' },
            { label: 'Medium', value: 'medium' },
            { label: 'Low', value: 'low' },
        ],
        [],
    );

    const handleBulkDelete = () => {
        const selectedRows = table.getFilteredSelectedRowModel().rows;
        const selectedIds = selectedRows.map((row) => row.original.id);

        if (selectedIds.length === 0) {
            alert('Please select at least one task to delete.');
            return;
        }

        if (
            confirm(
                `Are you sure you want to delete ${selectedIds.length} task(s)? This action cannot be undone.`,
            )
        ) {
            router.post(
                '/tasks/bulk-destroy',
                { ids: selectedIds },
                {
                    preserveScroll: true,
                    preserveState: false,
                    onSuccess: () => {
                        // Row selection will reset automatically with fresh data
                    },
                    onError: (errors) => {
                        console.error('Failed to delete tasks:', errors);
                        alert('Failed to delete some tasks. Please try again.');
                    },
                },
            );
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Tasks" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <DataTable table={table}>
                    <div className="flex flex-col gap-4">
                        {/* Top Section: Title, Search, and Filters */}
                        <div className="flex flex-col gap-3">
                            {/* Title and Search Row */}
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                <div className="relative max-w-sm min-w-[200px] flex-1">
                                    <Search className="absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        placeholder="Search tasks..."
                                        value={searchValue}
                                        onChange={(e) =>
                                            handleSearch(e.target.value)
                                        }
                                        className="h-9 pl-8"
                                    />
                                </div>
                                <Button
                                    size="sm"
                                    onClick={() => router.visit('/tasks/create')}
                                    className="h-9"
                                >
                                    <Plus className="mr-2 h-4 w-4" />
                                    Create Task
                                </Button>
                            </div>

                            {/* Filter Buttons Row */}
                            <div className="flex flex-wrap items-center gap-2">
                                {/* Advanced Filters */}
                                <DataTableFilterMenu table={table}>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-9"
                                    >
                                        <ListFilter className="mr-2 h-4 w-4" />
                                        Advanced filters
                                    </Button>
                                </DataTableFilterMenu>

                                {/* Label filter */}
                                {labelColumn && (
                                    <DataTableFacetedFilter
                                        column={labelColumn}
                                        title="Label"
                                        options={labelOptions}
                                        multiple
                                    />
                                )}

                                {/* Status filter */}
                                {statusColumn && (
                                    <DataTableFacetedFilter
                                        column={statusColumn}
                                        title="Status"
                                        options={statusOptions}
                                        multiple
                                    />
                                )}

                                {/* Priority filter */}
                                {priorityColumn && (
                                    <DataTableFacetedFilter
                                        column={priorityColumn}
                                        title="Priority"
                                        options={priorityOptions}
                                        multiple
                                    />
                                )}

                                {/* Due Date filter */}
                                {dueDateColumn && (
                                    <DataTableDateFilter
                                        column={dueDateColumn}
                                        title="Due Date"
                                        multiple
                                    />
                                )}

                                {/* Created At filter */}
                                {createdColumn && (
                                    <DataTableDateFilter
                                        column={createdColumn}
                                        title="Created At"
                                        multiple
                                    />
                                )}

                                {/* Sort Button */}
                                <DataTableSortList table={table} />

                                {/* View Options */}
                                <DataTableViewOptions table={table} />

                                {/* Bulk Delete Button - Shows when rows selected */}
                                {table.getFilteredSelectedRowModel().rows
                                    .length > 0 && (
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={handleBulkDelete}
                                        className="ml-auto"
                                    >
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Delete (
                                        {
                                            table.getFilteredSelectedRowModel()
                                                .rows.length
                                        }
                                        )
                                    </Button>
                                )}
                            </div>
                        </div>
                    </div>
                </DataTable>
            </div>
        </AppLayout>
    );
}

