import { router } from '@inertiajs/react';
import {
    type ColumnDef,
    type ColumnFiltersState,
    getCoreRowModel,
    getFacetedMinMaxValues,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    type PaginationState,
    type RowSelectionState,
    type SortingState,
    type TableOptions,
    type TableState,
    useReactTable,
    type VisibilityState,
} from '@tanstack/react-table';
import { useCallback, useEffect, useRef, useState } from 'react';

// Track Inertia navigation state globally
let isInertiaNavigating = false;

// Listen to Inertia events to track navigation state
if (typeof window !== 'undefined') {
    router.on('start', () => {
        isInertiaNavigating = true;
    });

    router.on('finish', () => {
        // Reset after a short delay to allow state updates
        setTimeout(() => {
            isInertiaNavigating = false;
        }, 100);
    });
}

interface UseInertiaTableProps<TData>
    extends Omit<
        TableOptions<TData>,
        | 'state'
        | 'pageCount'
        | 'getCoreRowModel'
        | 'manualFiltering'
        | 'manualPagination'
        | 'manualSorting'
    > {
    data: TData[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    columns: ColumnDef<TData, any>[];
    pageCount: number;
    currentPage?: number;
    perPage?: number;
    initialState?: Omit<Partial<TableState>, 'sorting'> & {
        sorting?: SortingState;
    };
    scroll?: boolean;
    shallow?: boolean;
    debounceMs?: number;
}

export function useInertiaTable<TData>({
    data,
    columns,
    pageCount,
    currentPage = 1,
    perPage = 10,
    initialState,
    scroll = false,
    shallow = true,
    debounceMs = 300,
    ...tableProps
}: UseInertiaTableProps<TData>) {
    // Parse URL params to sync state
    const getUrlParams = useCallback(() => {
        if (typeof window === 'undefined') return { sort: [], filters: [] };

        const params = new URLSearchParams(window.location.search);
        const sort: SortingState = [];
        const filters: ColumnFiltersState = [];

        // Parse sorting
        let sortIndex = 0;
        while (params.has(`sort[${sortIndex}][id]`)) {
            const id = params.get(`sort[${sortIndex}][id]`);
            const desc = params.get(`sort[${sortIndex}][desc]`) === 'true';
            if (id) {
                sort.push({ id, desc });
            }
            sortIndex++;
        }

        // Parse filters
        let filterIndex = 0;
        while (params.has(`filters[${filterIndex}][id]`)) {
            const id = params.get(`filters[${filterIndex}][id]`);

            // Check if it's an array value (date range, multi-select, etc.)
            const hasArrayValue = params.has(
                `filters[${filterIndex}][value][0]`,
            );

            let value: string | string[] | number[];
            if (hasArrayValue) {
                // Parse array values
                const arrayValues: (string | number)[] = [];
                let arrayIndex = 0;
                while (
                    params.has(`filters[${filterIndex}][value][${arrayIndex}]`)
                ) {
                    const val = params.get(
                        `filters[${filterIndex}][value][${arrayIndex}]`,
                    );
                    if (val !== null) {
                        // Try to parse as number (for timestamps)
                        const numVal = Number(val);
                        arrayValues.push(isNaN(numVal) ? val : numVal);
                    }
                    arrayIndex++;
                }
                value = arrayValues;
            } else {
                // Single value
                value = params.get(`filters[${filterIndex}][value]`) ?? '';
            }

            if (id && value !== null) {
                filters.push({ id, value });
            }
            filterIndex++;
        }

        return { sort, filters };
    }, []);

    // State management - sync from URL on mount
    const urlState = getUrlParams();
    const [rowSelection, setRowSelection] = useState<RowSelectionState>(
        initialState?.rowSelection ?? {},
    );
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
        initialState?.columnVisibility ?? {},
    );
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(
        urlState.filters.length > 0
            ? urlState.filters
            : (initialState?.columnFilters ?? []),
    );
    const [sorting, setSorting] = useState<SortingState>(
        urlState.sort.length > 0
            ? urlState.sort
            : (initialState?.sorting ?? []),
    );
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: currentPage - 1,
        pageSize: perPage,
    });

    // Track to prevent infinite loops
    const isNavigatingRef = useRef(false);
    const lastPageRef = useRef(currentPage);
    const lastPerPageRef = useRef(perPage);
    const lastDataLengthRef = useRef(data.length);
    const lastSortingRef = useRef(JSON.stringify(sorting));
    const lastFiltersRef = useRef(JSON.stringify(columnFilters));

    // Sync state from URL when server props change (new Inertia response)
    useEffect(() => {
        // Always sync pagination from props
        const newPagination = {
            pageIndex: currentPage - 1,
            pageSize: perPage,
        };

        if (
            newPagination.pageIndex !== pagination.pageIndex ||
            newPagination.pageSize !== pagination.pageSize
        ) {
            setPagination(newPagination);
        }

        // Update refs
        lastPageRef.current = currentPage;
        lastPerPageRef.current = perPage;
        lastDataLengthRef.current = data.length;
    }, [
        currentPage,
        perPage,
        data.length,
        pagination.pageIndex,
        pagination.pageSize,
    ]);

    // Sync sorting and filters from URL when it changes
    useEffect(() => {
        const newUrlState = getUrlParams();

        // Update sorting from URL
        const newSortStr = JSON.stringify(newUrlState.sort);
        if (newSortStr !== lastSortingRef.current) {
            lastSortingRef.current = newSortStr;
            if (newUrlState.sort.length > 0) {
                setSorting(newUrlState.sort);
            } else if (sorting.length > 0) {
                setSorting([]);
            }
        }

        // Update filters from URL
        const newFiltersStr = JSON.stringify(newUrlState.filters);
        if (newFiltersStr !== lastFiltersRef.current) {
            lastFiltersRef.current = newFiltersStr;
            if (newUrlState.filters.length > 0) {
                setColumnFilters(newUrlState.filters);
            } else if (columnFilters.length > 0) {
                setColumnFilters([]);
            }
        }
    }, [getUrlParams, sorting.length, columnFilters.length]);

    // Update refs when state changes (for comparison)
    useEffect(() => {
        lastSortingRef.current = JSON.stringify(sorting);
    }, [sorting]);

    useEffect(() => {
        lastFiltersRef.current = JSON.stringify(columnFilters);
    }, [columnFilters]);

    // Navigation function
    const navigate = useCallback(
        (params: URLSearchParams) => {
            if (isNavigatingRef.current || isInertiaNavigating) return;

            const url = `${window.location.pathname}?${params.toString()}`;
            const currentUrl =
                window.location.pathname + window.location.search;

            // Don't navigate if URL is the same
            if (url === currentUrl) {
                return;
            }

            isNavigatingRef.current = true;

            router.get(
                url,
                {},
                {
                    preserveState: false,
                    preserveScroll: scroll,
                    replace: shallow,
                    onSuccess: () => {
                        // Reset flag when navigation completes
                        setTimeout(() => {
                            isNavigatingRef.current = false;
                        }, 100);
                    },
                },
            );
        },
        [scroll, shallow],
    );

    // Handle pagination changes - only when user changes it
    useEffect(() => {
        if (isNavigatingRef.current || isInertiaNavigating) return;

        const newPage = pagination.pageIndex + 1;
        const newPerPage = pagination.pageSize;

        // Only navigate if values changed
        if (newPage !== currentPage || newPerPage !== perPage) {
            const params = new URLSearchParams(window.location.search);
            params.set('page', newPage.toString());
            params.set('perPage', newPerPage.toString());

            // Preserve sorting
            if (sorting.length > 0) {
                sorting.forEach((sort, index) => {
                    params.set(`sort[${index}][id]`, sort.id);
                    params.set(`sort[${index}][desc]`, sort.desc.toString());
                });
            }

            // Preserve filters
            if (columnFilters.length > 0) {
                columnFilters.forEach((filter, index) => {
                    params.set(`filters[${index}][id]`, filter.id);

                    // Handle array values (date ranges, multi-select, etc.)
                    if (Array.isArray(filter.value)) {
                        filter.value.forEach((val, valIndex) => {
                            params.set(
                                `filters[${index}][value][${valIndex}]`,
                                String(val),
                            );
                        });
                    } else {
                        params.set(
                            `filters[${index}][value]`,
                            String(filter.value),
                        );
                    }
                });
            }

            // Preserve search
            const search = params.get('search');
            if (search) {
                params.set('search', search);
            }

            navigate(params);
        }
    }, [
        pagination.pageIndex,
        pagination.pageSize,
        currentPage,
        perPage,
        navigate,
        sorting,
        columnFilters,
    ]);

    // Handle sorting changes with debounce - only when user changes it
    useEffect(() => {
        if (isNavigatingRef.current || isInertiaNavigating) return;
        if (sorting.length === 0) return;

        const timer = setTimeout(() => {
            if (isNavigatingRef.current || isInertiaNavigating) return;

            const params = new URLSearchParams(window.location.search);

            // Clear old sort params
            Array.from(params.keys()).forEach((key) => {
                if (key.startsWith('sort[')) {
                    params.delete(key);
                }
            });

            // Add new sort params
            sorting.forEach((sort, index) => {
                params.set(`sort[${index}][id]`, sort.id);
                params.set(`sort[${index}][desc]`, sort.desc.toString());
            });

            params.set('page', '1');

            // Preserve filters
            if (columnFilters.length > 0) {
                columnFilters.forEach((filter, index) => {
                    params.set(`filters[${index}][id]`, filter.id);

                    // Handle array values (date ranges, multi-select, etc.)
                    if (Array.isArray(filter.value)) {
                        filter.value.forEach((val, valIndex) => {
                            params.set(
                                `filters[${index}][value][${valIndex}]`,
                                String(val),
                            );
                        });
                    } else {
                        params.set(
                            `filters[${index}][value]`,
                            String(filter.value),
                        );
                    }
                });
            }

            // Preserve search
            const search = params.get('search');
            if (search) {
                params.set('search', search);
            }

            navigate(params);
        }, debounceMs);

        return () => clearTimeout(timer);
    }, [sorting, debounceMs, navigate, columnFilters]);

    // Handle filter changes with debounce - only when user changes it
    useEffect(() => {
        if (isNavigatingRef.current || isInertiaNavigating) return;
        if (
            columnFilters.length === 0 &&
            !window.location.search.includes('filters')
        ) {
            return;
        }

        const timer = setTimeout(() => {
            if (isNavigatingRef.current || isInertiaNavigating) return;

            const params = new URLSearchParams(window.location.search);

            // Clear old filter params
            Array.from(params.keys()).forEach((key) => {
                if (key.startsWith('filters[')) {
                    params.delete(key);
                }
            });

            // Add new filter params
            if (columnFilters.length > 0) {
                columnFilters.forEach((filter, index) => {
                    params.set(`filters[${index}][id]`, filter.id);

                    // Handle array values (date ranges, multi-select, etc.)
                    if (Array.isArray(filter.value)) {
                        filter.value.forEach((val, valIndex) => {
                            params.set(
                                `filters[${index}][value][${valIndex}]`,
                                String(val),
                            );
                        });
                    } else {
                        params.set(
                            `filters[${index}][value]`,
                            String(filter.value),
                        );
                    }
                });
            }

            params.set('page', '1');

            // Preserve sorting
            if (sorting.length > 0) {
                sorting.forEach((sort, index) => {
                    params.set(`sort[${index}][id]`, sort.id);
                    params.set(`sort[${index}][desc]`, sort.desc.toString());
                });
            }

            // Preserve search
            const search = params.get('search');
            if (search) {
                params.set('search', search);
            }

            navigate(params);
        }, debounceMs);

        return () => clearTimeout(timer);
    }, [columnFilters, debounceMs, navigate, sorting]);

    // Global filter state
    const [globalFilter, setGlobalFilter] = useState('');

    // Create table instance
    const table = useReactTable({
        data,
        columns,
        pageCount,
        ...tableProps,
        state: {
            pagination,
            sorting,
            columnVisibility,
            rowSelection,
            columnFilters,
            globalFilter,
        },
        defaultColumn: {
            ...tableProps.defaultColumn,
            enableColumnFilter: false,
        },
        enableRowSelection: true,
        onRowSelectionChange: setRowSelection,
        onPaginationChange: setPagination,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onColumnVisibilityChange: setColumnVisibility,
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        getFacetedMinMaxValues: getFacetedMinMaxValues(),
        manualPagination: true,
        manualSorting: true,
        manualFiltering: true,
        globalFilterFn: 'includesString',
    });

    return table;
}
