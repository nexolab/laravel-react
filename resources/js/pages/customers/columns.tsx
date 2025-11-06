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
import type { Customer } from '@/types';
import { router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    CheckCircle2,
    Clock,
    MoreHorizontal,
    Pencil,
    Trash2,
    UserX,
} from 'lucide-react';

export const customerColumns: ColumnDef<Customer>[] = [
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
        accessorKey: 'full_name',
        id: 'full_name',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Customer" />
        ),
        cell: ({ row }) => {
            const customer = row.original;
            const initials = `${customer.first_name[0]}${customer.last_name[0]}`;

            return (
                <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                        <AvatarImage
                            src={customer.avatar_url}
                            alt={customer.full_name}
                        />
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                        <span className="text-sm font-medium">
                            {customer.full_name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                            {customer.email}
                        </span>
                    </div>
                </div>
            );
        },
        enableColumnFilter: true,
        meta: {
            label: 'Customer Name',
            variant: 'text',
            placeholder: 'Search by name...',
        },
        enableSorting: true,
    },
    {
        accessorKey: 'email',
        id: 'email',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Email" />
        ),
        cell: ({ row }) => {
            return <span className="text-sm">{row.getValue('email')}</span>;
        },
        enableColumnFilter: true,
        meta: {
            label: 'Email',
            variant: 'text',
            placeholder: 'Search by email...',
        },
        enableSorting: true,
    },
    {
        accessorKey: 'company',
        id: 'company',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Company" />
        ),
        cell: ({ row }) => {
            const company = row.getValue('company') as string | null;
            return (
                <span className="text-sm">
                    {company || (
                        <span className="text-muted-foreground">—</span>
                    )}
                </span>
            );
        },
        enableColumnFilter: true,
        meta: {
            label: 'Company',
            variant: 'text',
            placeholder: 'Search by company...',
        },
        enableSorting: true,
    },
    {
        accessorKey: 'city',
        id: 'city',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="City" />
        ),
        cell: ({ row }) => {
            const city = row.getValue('city') as string | null;
            return (
                <span className="text-sm">
                    {city || <span className="text-muted-foreground">—</span>}
                </span>
            );
        },
        enableColumnFilter: true,
        meta: {
            label: 'City',
            variant: 'text',
            placeholder: 'Search by city...',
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
            const status = row.getValue('status') as Customer['status'];
            const statusConfig = {
                active: {
                    icon: CheckCircle2,
                    label: 'Active',
                    className: 'text-green-600',
                    badgeClass: 'bg-green-100 text-green-700 border-green-200',
                },
                inactive: {
                    icon: UserX,
                    label: 'Inactive',
                    className: 'text-gray-600',
                    badgeClass: 'bg-gray-100 text-gray-700 border-gray-200',
                },
                pending: {
                    icon: Clock,
                    label: 'Pending',
                    className: 'text-orange-600',
                    badgeClass:
                        'bg-orange-100 text-orange-700 border-orange-200',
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
                { label: 'Active', value: 'active' },
                { label: 'Inactive', value: 'inactive' },
                { label: 'Pending', value: 'pending' },
            ],
        },
        enableSorting: true,
    },
    {
        accessorKey: 'country',
        id: 'country',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Country" />
        ),
        cell: ({ row }) => {
            return <span className="text-sm">{row.getValue('country')}</span>;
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
            return <span className="text-sm">{date.toLocaleDateString()}</span>;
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
            const customer = row.original;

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
                                navigator.clipboard.writeText(customer.email)
                            }
                        >
                            Copy email
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() =>
                                router.visit(`/customers/${customer.id}/edit`)
                            }
                        >
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => {
                                if (
                                    confirm(
                                        'Are you sure you want to delete this customer?',
                                    )
                                ) {
                                    router.delete(`/customers/${customer.id}`);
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
