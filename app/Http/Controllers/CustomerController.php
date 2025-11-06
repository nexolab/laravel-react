<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request): Response
    {
        $perPage = $request->input('perPage', 10);
        $page = $request->input('page', 1);
        $sortField = $request->input('sort.0.id', 'created_at');
        $sortDirection = $request->input('sort.0.desc') === 'true' ? 'desc' : 'asc';

        // Build query
        $query = Customer::query();

        // Global search
        $search = $request->input('search');
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('company', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%");
            });
        }

        // Apply filters if provided
        $filters = $request->input('filters', []);
        if (! empty($filters)) {
            foreach ($filters as $filter) {
                $id = $filter['id'] ?? null;
                $value = $filter['value'] ?? null;

                if ($id && $value !== null && $value !== '') {
                    if (in_array($id, ['first_name', 'last_name', 'email', 'company', 'city', 'full_name'])) {
                        $query->where($id, 'like', "%{$value}%");
                    } elseif ($id === 'status') {
                        if (is_array($value)) {
                            $query->whereIn($id, $value);
                        } else {
                            $query->where($id, $value);
                        }
                    } elseif ($id === 'created_at') {
                        // Handle date filtering
                        if (is_array($value) && count($value) === 2) {
                            // Convert timestamps (milliseconds) to dates
                            $fromTimestamp = $value[0];
                            $toTimestamp = $value[1];
                            
                            if ($fromTimestamp && $toTimestamp) {
                                // Convert milliseconds to seconds and create dates
                                $fromDate = date('Y-m-d 00:00:00', $fromTimestamp / 1000);
                                $toDate = date('Y-m-d 23:59:59', $toTimestamp / 1000);
                                $query->whereBetween('created_at', [$fromDate, $toDate]);
                            } elseif ($fromTimestamp) {
                                $fromDate = date('Y-m-d 00:00:00', $fromTimestamp / 1000);
                                $query->where('created_at', '>=', $fromDate);
                            } elseif ($toTimestamp) {
                                $toDate = date('Y-m-d 23:59:59', $toTimestamp / 1000);
                                $query->where('created_at', '<=', $toDate);
                            }
                        } elseif (is_numeric($value)) {
                            // Handle single date (timestamp)
                            $date = date('Y-m-d', $value / 1000);
                            $query->whereDate('created_at', $date);
                        }
                    }
                }
            }
        }

        // Apply sorting
        $query->orderBy($sortField, $sortDirection);

        // Paginate
        $customers = $query->paginate($perPage, ['*'], 'page', $page);

        return Inertia::render('customers/index', [
            'customers' => [
                'data' => $customers->items(),
                'current_page' => $customers->currentPage(),
                'per_page' => $customers->perPage(),
                'total' => $customers->total(),
                'last_page' => $customers->lastPage(),
            ],
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('customers/create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|unique:customers,email',
            'phone' => 'nullable|string|max:255',
            'avatar' => 'nullable|image|max:2048',
            'company' => 'nullable|string|max:255',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:255',
            'state' => 'nullable|string|max:255',
            'zip_code' => 'nullable|string|max:255',
            'country' => 'nullable|string|max:255',
            'status' => 'required|in:active,inactive,pending',
            'date_of_birth' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        if ($request->hasFile('avatar')) {
            $validated['avatar'] = $request->file('avatar')->store('avatars', 'public');
        }

        Customer::create($validated);

        return redirect()->route('customers.index')->with('success', 'Customer created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Customer $customer): Response
    {
        return Inertia::render('customers/show', [
            'customer' => $customer,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Customer $customer): Response
    {
        return Inertia::render('customers/edit', [
            'customer' => $customer,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Customer $customer): RedirectResponse
    {
        $validated = $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|unique:customers,email,'.$customer->id,
            'phone' => 'nullable|string|max:255',
            'avatar' => 'nullable|image|max:2048',
            'company' => 'nullable|string|max:255',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:255',
            'state' => 'nullable|string|max:255',
            'zip_code' => 'nullable|string|max:255',
            'country' => 'nullable|string|max:255',
            'status' => 'required|in:active,inactive,pending',
            'date_of_birth' => 'nullable|date',
            'notes' => 'nullable|string',
        ]);

        if ($request->hasFile('avatar')) {
            $validated['avatar'] = $request->file('avatar')->store('avatars', 'public');
        }

        $customer->update($validated);

        return redirect()->route('customers.index')->with('success', 'Customer updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Customer $customer): RedirectResponse
    {
        $customer->delete();

        return redirect()->route('customers.index')->with('success', 'Customer deleted successfully.');
    }

    /**
     * Bulk delete customers.
     */
    public function bulkDestroy(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:customers,id',
        ]);

        Customer::whereIn('id', $validated['ids'])->delete();

        return redirect()->route('customers.index')->with('success', 'Customers deleted successfully.');
    }
}
