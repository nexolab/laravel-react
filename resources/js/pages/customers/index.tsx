import { DataTable } from '@/components/data-table/data-table';
import { DataTableDateFilter } from '@/components/data-table/data-table-date-filter';
import { DataTableFacetedFilter } from '@/components/data-table/data-table-faceted-filter';
import { DataTableSortList } from '@/components/data-table/data-table-sort-list';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { DataTableViewOptions } from '@/components/data-table/data-table-view-options';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDebouncedCallback } from '@/hooks/use-debounced-callback';
import { useInertiaTable } from '@/hooks/use-inertia-table';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem, Customer, PaginatedData } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { customerColumns } from './columns';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
    {
        title: 'Customers',
        href: '/customers',
    },
];

interface CustomersIndexProps {
    customers: PaginatedData<Customer>;
}

export default function CustomersIndex({ customers }: CustomersIndexProps) {
    // Get search from URL - sync on mount and when URL changes
    const getSearchFromUrl = () => {
        if (typeof window === 'undefined') return '';
        const params = new URLSearchParams(window.location.search);
        return params.get('search') || '';
    };

    const [searchValue, setSearchValue] = useState(getSearchFromUrl());

    // Sync search value when URL changes (Inertia updates)
    useEffect(() => {
        setSearchValue(getSearchFromUrl());
    }, [customers.current_page, customers.per_page, customers.total]);

    const table = useInertiaTable({
        data: customers.data,
        columns: customerColumns,
        pageCount: customers.last_page,
        currentPage: customers.current_page,
        perPage: customers.per_page,
        initialState: {
            columnVisibility: {
                phone: false,
            },
        },
        enableAdvancedFilter: false,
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
    const statusColumn = table.getColumn('status');
    const nameColumn = table.getColumn('full_name');
    const cityColumn = table.getColumn('city');
    const createdColumn = table.getColumn('created_at');

    // Status filter options
    const statusOptions = useMemo(
        () => [
            { label: 'Active', value: 'active' },
            { label: 'Inactive', value: 'inactive' },
            { label: 'Pending', value: 'pending' },
        ],
        [],
    );

    const handleBulkDelete = () => {
        const selectedRows = table.getFilteredSelectedRowModel().rows;
        const selectedIds = selectedRows.map((row) => row.original.id);

        if (
            confirm(
                `Are you sure you want to delete ${selectedIds.length} customer(s)?`,
            )
        ) {
            router.post(
                '/customers/bulk-destroy',
                { ids: selectedIds },
                {
                    onSuccess: () => {
                        table.resetRowSelection();
                    },
                },
            );
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Customers" />

            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Customers
                        </h1>
                        <p className="text-muted-foreground">
                            Manage your customer database
                        </p>
                    </div>
                    <Button
                        onClick={() => router.visit('/customers/create')}
                        size="sm"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Customer
                    </Button>
                </div>

                <DataTable table={table}>
                    <div className="flex flex-col gap-4">
                        {/* Toolbar with search and filters */}
                        <div className="flex flex-col gap-3">
                            {/* Search and Filter Buttons Row */}
                            <div className="flex flex-wrap items-center gap-2">
                                {/* Global Search */}
                                <div className="relative min-w-[200px] flex-1">
                                    <Search className="absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                                    <Input
                                        placeholder="Search customers..."
                                        value={searchValue}
                                        onChange={(e) =>
                                            handleSearch(e.target.value)
                                        }
                                        className="h-9 pl-8"
                                    />
                                </div>

                                {/* Filter Buttons */}
                                {statusColumn && (
                                    <DataTableFacetedFilter
                                        column={statusColumn}
                                        title="Status"
                                        options={statusOptions}
                                        multiple
                                    />
                                )}

                                {/* City filter - handled by toolbar */}

                                {/* Created At filter */}
                                {createdColumn && (
                                    <DataTableDateFilter
                                        column={createdColumn}
                                        title="Created At"
                                    />
                                )}

                                {/* Sort Button */}
                                <DataTableSortList table={table} />

                                {/* View Options */}
                                <DataTableViewOptions table={table} />
                            </div>

                            {/* Full Toolbar for column-specific filters */}
                            <DataTableToolbar table={table}>
                                {table.getFilteredSelectedRowModel().rows
                                    .length > 0 && (
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={handleBulkDelete}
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
                            </DataTableToolbar>
                        </div>
                    </div>
                </DataTable>
            </div>
        </AppLayout>
    );
}
