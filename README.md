# Laravel 12 + React + Inertia.js Starter Kit

A modern, full-stack web application starter kit built with **Laravel 12**, **React**, and **Inertia.js**. Features advanced CRUD operations with powerful datatable components, complete with filtering, sorting, pagination, and bulk operations.

## 🚀 Tech Stack

- **[Laravel 12](https://laravel.com/)** - Latest PHP framework with cutting-edge features
- **[React 18](https://react.dev/)** - Modern UI library with TypeScript
- **[Inertia.js](https://inertiajs.com/)** - The Modern Monolith (SPA without the API complexity)
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe JavaScript
- **[Tailwind CSS](https://tailwindcss.com/)** - Utility-first CSS framework
- **[Shadcn/ui](https://ui.shadcn.com/)** - Beautiful, accessible component library
- **[TanStack Table](https://tanstack.com/table)** - Headless UI for powerful tables
- **[Laravel Fortify](https://laravel.com/docs/fortify)** - Authentication backend
- **[Laravel Wayfinder](https://github.com/laravel/wayfinder)** - Type-safe route helpers for TypeScript
- **[Vite](https://vitejs.dev/)** - Next-generation frontend tooling

## ✨ Features

### 🔐 Authentication
- Login & Registration
- Email Verification
- Password Reset
- Two-Factor Authentication (2FA)
- Session Management

### 📊 Advanced CRUD Datatables
- **Global Search** - Search across multiple columns
- **Column Filtering** - Individual filters per column
- **Advanced Filters**
  - Text search
  - Multi-select (status, priority, labels)
  - Date range picker
  - Numeric filters
- **Sorting** - Client and server-side sorting
- **Pagination** - Efficient data loading
- **Column Visibility** - Show/hide columns
- **Row Selection** - Bulk operations support
- **Bulk Delete** - Delete multiple records at once
- **Responsive Design** - Mobile-friendly tables

### 📦 Pre-built CRUD Modules
1. **Tasks Management**
   - Complete task lifecycle (To Do → In Progress → Done)
   - Priority levels (High, Medium, Low)
   - Labels (Feature, Bug, Enhancement, Documentation)
   - User assignment
   - Due dates with overdue tracking
   - Estimated hours
   - Soft deletes

2. **Customer Management**
   - Complete customer records
   - Status tracking (Active, Inactive, Pending)
   - Contact information
   - Address management
   - Avatar support

### 📈 Dashboard
- Real-time statistics
- Task overview (Total, Status breakdown, Priority, Overdue)
- Customer overview (Total, Status breakdown)
- Quick navigation to modules
- Beautiful card-based layout

## 🛠️ Installation

### Prerequisites
- PHP 8.2 or higher
- Composer 2.x
- Node.js 18.x or higher
- npm or pnpm
- SQLite/MySQL/PostgreSQL

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/nexolab/laravel-react.git
cd laravel-react
```

2. **Install PHP dependencies**
```bash
composer install
```

3. **Install Node dependencies**
```bash
npm install
# or
pnpm install
```

4. **Environment setup**
```bash
cp .env.example .env
php artisan key:generate
```

5. **Configure your database**
Edit `.env` file with your database credentials:
```env
DB_CONNECTION=sqlite
# or for MySQL
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=laravel_react
DB_USERNAME=root
DB_PASSWORD=
```

6. **Run migrations**
```bash
php artisan migrate
```

7. **Seed the database** (Optional - creates sample data)
```bash
php artisan db:seed
```

8. **Start development servers**

Terminal 1 - Laravel:
```bash
php artisan serve
```

Terminal 2 - Vite:
```bash
npm run dev
```

9. **Access the application**
Open [http://localhost:8000](http://localhost:8000)

**Default credentials:**
- Email: `admin@test.com`
- Password: `password`

## 📁 Project Structure

```
├── app/
│   ├── Http/
│   │   └── Controllers/
│   │       ├── CustomerController.php    # Customer CRUD
│   │       └── TaskController.php        # Task CRUD
│   └── Models/
│       ├── Customer.php
│       ├── Task.php
│       └── User.php
├── database/
│   ├── factories/
│   │   ├── CustomerFactory.php
│   │   ├── TaskFactory.php
│   │   └── UserFactory.php
│   └── migrations/
├── resources/
│   ├── css/
│   │   └── app.css
│   └── js/
│       ├── components/
│       │   ├── data-table/              # Reusable datatable components
│       │   ├── ui/                      # Shadcn UI components
│       │   └── app-sidebar.tsx
│       ├── layouts/
│       │   └── app-layout.tsx
│       ├── pages/
│       │   ├── tasks/
│       │   │   ├── index.tsx            # Task list with datatable
│       │   │   ├── columns.tsx          # Column definitions
│       │   │   ├── create.tsx           # Create task
│       │   │   └── edit.tsx             # Edit task
│       │   ├── customers/
│       │   │   ├── index.tsx
│       │   │   ├── columns.tsx
│       │   │   ├── create.tsx
│       │   │   └── edit.tsx
│       │   └── Dashboard.tsx
│       ├── types/
│       │   └── index.d.ts               # TypeScript definitions
│       └── app.tsx
├── routes/
│   └── web.php
└── package.json
```

## 🎯 Key Patterns

### Inertia.js Controller Pattern
```php
// Laravel Controller
public function index(Request $request): Response
{
    return Inertia::render('tasks/index', [
        'tasks' => Task::with('assignedUser')
            ->filter($request)
            ->paginate($request->input('perPage', 10)),
    ]);
}
```

### React Page Component with Inertia
```tsx
import { Head } from '@inertiajs/react';

export default function TasksIndex({ tasks }) {
    return (
        <>
            <Head title="Tasks" />
            <DataTable data={tasks.data} columns={columns} />
        </>
    );
}
```

### Type-safe Routing with Wayfinder
```tsx
// TypeScript - Auto-generated route helpers
import { index, create, edit } from '@/routes/tasks';

router.visit(index().url);
router.visit(create().url);
router.visit(edit(task).url);
```

## 🔧 Available Commands

### Development
```bash
npm run dev              # Start Vite dev server
php artisan serve        # Start Laravel server
```

### Production Build
```bash
npm run build           # Build assets for production
```

### Database
```bash
php artisan migrate              # Run migrations
php artisan migrate:fresh        # Fresh database
php artisan db:seed             # Seed database
php artisan migrate:fresh --seed # Fresh + seed
```

### Code Quality
```bash
composer lint           # Run PHP linter
npm run lint           # Run ESLint
npm run type-check     # TypeScript type checking
```

### Generate Routes
```bash
php artisan wayfinder:generate   # Generate TypeScript route helpers
```

## 🎨 Customization

### Adding a New CRUD Module

1. **Create Migration**
```bash
php artisan make:migration create_items_table
```

2. **Create Model & Factory**
```bash
php artisan make:model Item -f
```

3. **Create Controller**
```bash
php artisan make:controller ItemController --resource
```

4. **Add Routes** in `routes/web.php`:
```php
Route::resource('items', ItemController::class);
```

5. **Create React Pages**:
   - `resources/js/pages/items/index.tsx`
   - `resources/js/pages/items/columns.tsx`
   - `resources/js/pages/items/create.tsx`
   - `resources/js/pages/items/edit.tsx`

6. **Generate Route Helpers**:
```bash
php artisan wayfinder:generate
```

### Customizing the Datatable

The datatable components are highly customizable. See the existing implementations in `resources/js/pages/tasks/index.tsx` and `resources/js/pages/customers/index.tsx` for examples.

## 📚 Documentation

- [Laravel Documentation](https://laravel.com/docs)
- [Inertia.js Documentation](https://inertiajs.com)
- [React Documentation](https://react.dev)
- [TanStack Table Documentation](https://tanstack.com/table/latest)
- [Shadcn UI Documentation](https://ui.shadcn.com)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open-sourced software licensed under the MIT license.

## 🙏 Credits

Built with ❤️ using amazing open-source tools and frameworks.

---

**Happy Coding!** 🚀
