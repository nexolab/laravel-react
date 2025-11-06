<?php

namespace App\Http\Controllers;

use App\Models\Task;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TaskController extends Controller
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
        $query = Task::query()->with('assignedUser:id,name,email');

        // Global search
        $search = $request->input('search');
        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('task_id', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhereHas('assignedUser', function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%");
                    });
            });
        }

        // Apply filters if provided
        $filters = $request->input('filters', []);
        if (! empty($filters)) {
            foreach ($filters as $filter) {
                $id = $filter['id'] ?? null;
                $value = $filter['value'] ?? null;

                if ($id && $value !== null && $value !== '') {
                    if (in_array($id, ['task_id', 'title', 'description'])) {
                        $query->where($id, 'like', "%{$value}%");
                    } elseif (in_array($id, ['label', 'status', 'priority'])) {
                        if (is_array($value)) {
                            $query->whereIn($id, $value);
                        } else {
                            $query->where($id, $value);
                        }
                    } elseif ($id === 'estimated_hours') {
                        // Handle numeric range
                        if (is_array($value) && count($value) === 2) {
                            $query->whereBetween('estimated_hours', $value);
                        } else {
                            $query->where('estimated_hours', $value);
                        }
                    } elseif ($id === 'due_date' || $id === 'created_at') {
                        // Handle date filtering
                        if (is_array($value) && count($value) === 2) {
                            // Convert timestamps (milliseconds) to dates
                            $fromTimestamp = $value[0];
                            $toTimestamp = $value[1];

                            if ($fromTimestamp && $toTimestamp) {
                                // Convert milliseconds to seconds and create dates
                                $fromDate = date('Y-m-d 00:00:00', $fromTimestamp / 1000);
                                $toDate = date('Y-m-d 23:59:59', $toTimestamp / 1000);
                                $query->whereBetween($id, [$fromDate, $toDate]);
                            } elseif ($fromTimestamp) {
                                $fromDate = date('Y-m-d 00:00:00', $fromTimestamp / 1000);
                                $query->where($id, '>=', $fromDate);
                            } elseif ($toTimestamp) {
                                $toDate = date('Y-m-d 23:59:59', $toTimestamp / 1000);
                                $query->where($id, '<=', $toDate);
                            }
                        } elseif (is_numeric($value)) {
                            // Handle single date (timestamp)
                            $date = date('Y-m-d', $value / 1000);
                            $query->whereDate($id, $date);
                        }
                    } elseif ($id === 'assigned_to') {
                        if (is_array($value)) {
                            $query->whereIn('assigned_to', $value);
                        } else {
                            $query->where('assigned_to', $value);
                        }
                    }
                }
            }
        }

        // Apply sorting
        $query->orderBy($sortField, $sortDirection);

        // Paginate
        $tasks = $query->paginate($perPage, ['*'], 'page', $page);

        return Inertia::render('tasks/index', [
            'tasks' => [
                'data' => $tasks->items(),
                'current_page' => $tasks->currentPage(),
                'per_page' => $tasks->perPage(),
                'total' => $tasks->total(),
                'last_page' => $tasks->lastPage(),
            ],
            'users' => User::select('id', 'name', 'email')->get(),
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create(): Response
    {
        return Inertia::render('tasks/create', [
            'users' => User::select('id', 'name', 'email')->get(),
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'task_id' => 'required|string|unique:tasks,task_id|max:255',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'label' => 'required|in:enhancement,documentation,feature,bug',
            'status' => 'required|in:canceled,in-progress,done,todo',
            'priority' => 'required|in:high,low,medium',
            'estimated_hours' => 'nullable|numeric|min:0',
            'assigned_to' => 'nullable|exists:users,id',
            'due_date' => 'nullable|date',
        ]);

        Task::create($validated);

        return redirect()->route('tasks.index')->with('success', 'Task created successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(Task $task): Response
    {
        $task->load('assignedUser:id,name,email');

        return Inertia::render('tasks/show', [
            'task' => $task,
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Task $task): Response
    {
        $task->load('assignedUser:id,name,email');

        return Inertia::render('tasks/edit', [
            'task' => $task,
            'users' => User::select('id', 'name', 'email')->get(),
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Task $task): RedirectResponse
    {
        $validated = $request->validate([
            'task_id' => 'required|string|max:255|unique:tasks,task_id,'.$task->id,
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'label' => 'required|in:enhancement,documentation,feature,bug',
            'status' => 'required|in:canceled,in-progress,done,todo',
            'priority' => 'required|in:high,low,medium',
            'estimated_hours' => 'nullable|numeric|min:0',
            'assigned_to' => 'nullable|exists:users,id',
            'due_date' => 'nullable|date',
        ]);

        $task->update($validated);

        return redirect()->route('tasks.index')->with('success', 'Task updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Task $task): RedirectResponse
    {
        $task->delete();

        return redirect()->route('tasks.index')->with('success', 'Task deleted successfully.');
    }

    /**
     * Bulk delete tasks.
     */
    public function bulkDestroy(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:tasks,id',
        ]);

        Task::whereIn('id', $validated['ids'])->delete();

        return redirect()->route('tasks.index')->with('success', 'Tasks deleted successfully.');
    }
}

