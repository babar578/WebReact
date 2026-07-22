# WebReact — bmSmartX Admin Portal

A production-ready React starter template that integrates with the **bmSmartX** .NET API (`linkeinfix_BMXAPI`). Built for learning and as a reference pattern for future CRUD modules.

## Tech Stack

| Layer | Technology |
|-------|------------|
| UI | React 19 + Vite |
| Routing | React Router v7 |
| HTTP | Axios |
| State | React Context (auth) + custom hooks |

## Quick Start

### 1. Start the API

```bash
cd "E:\BXM Project API AND WEB\API\linkeinfix_BMXAPI\bmSmartX.GUI"
dotnet run
```

API runs at **http://localhost:5157** (Swagger: `/swagger`).

### 2. Start the React app

```bash
cd "E:\BXM Project API AND WEB\Web React\WebReact"
npm install
npm run dev
```

App runs at **http://localhost:5173**.

### 3. Login

Use valid credentials from your `itcorner_BmSamtixDev` database. Login calls:

```
POST /api/tSC_U/GetTSC_ULoginAsync
Body: { "UName": "...", "UPwd": "..." }
```

---

## Project Structure

```
src/
├── api/              # Axios instance + interceptors
├── services/         # API business calls (auth, user, menu, FY)
├── models/           # Data shapes + normalize helpers (FinancialYear, MenuItem)
├── hooks/            # Reusable data hooks (useUsers, useMenu, useFinancialYears)
├── layouts/          # AuthLayout, DashboardLayout (sidebar + navbar)
├── pages/            # Route-level pages (Login, Dashboard, Users)
├── components/       # Reusable UI (forms, tables, navigation)
├── routes/           # AppRoutes, ProtectedRoute
├── context/          # AuthContext — global login + menu state
├── utils/            # storage, formatters
├── constants/        # API endpoints, route paths, MENU_URL_MAP
└── assets/           # Global CSS
```

### Folder Responsibilities

| Folder | Purpose |
|--------|---------|
| `api/` | Single Axios client; attaches JWT; handles 401 |
| `services/` | One service per backend controller/module |
| `hooks/` | Async state + side effects for pages |
| `pages/` | Thin containers — compose hooks + components |
| `components/` | Presentational, reusable UI |
| `constants/api.js` | All backend endpoint paths in one place |
| `context/` | Cross-cutting app state (authentication) |

---

## Authentication Flow

```
LoginPage
   │
   ▼
authService.login()  ──►  POST /api/tSC_U/GetTSC_ULoginAsync
   │
   ▼
Response: Mdl_tSC_USession (UserJWTToken = "Bearer <jwt>")
   │
   ▼
AuthContext stores token + user in localStorage
   │
   ▼
axiosInstance interceptor adds Authorization header
   │
   ▼
ProtectedRoute allows access to /dashboard, /users, ...
```

### Alternative login endpoint

`POST /api/Common/GetUserLoginAsync` validates credentials but **does not return a JWT**. This template uses `GetTSC_ULoginAsync` because it issues `UserJWTToken` for future secured endpoints.

### Token storage

- `localStorage.webreact_auth_token` — JWT string
- `localStorage.webreact_auth_user` — user profile JSON

> Note: JWT middleware is currently commented out in the API `Program.cs`. The token is stored and sent for when you enable `[Authorize]` on controllers.

---

## API Integration Flow

```
Page  →  Hook (optional)  →  Service  →  apiClient  →  bmSmartX API
```

Example — User List:

1. `UserListPage` calls `useUsers()`
2. `useUsers` calls `userService.getAll()`
3. `userService` calls `GET /api/tSC_U/GetTSC_UAsync`
4. Response (`Mdl_tSC_U[]`) renders in `UserTable`

### Backend endpoints used

| Action | Method | Endpoint | Request Model |
|--------|--------|----------|---------------|
| Login | POST | `/api/tSC_U/GetTSC_ULoginAsync` | `{ UName, UPwd }` |
| List users | GET | `/api/tSC_U/GetTSC_UAsync` | — |
| Get user | POST | `/api/tSC_U/GetTSC_UByCodeAsync` | `{ pUsername }` |
| Create | POST | `/api/tSC_U/SaveUpdateTSC_UAsync` | `{ pIsForSave: true, pMdl_tSC_U }` |
| Update | POST | `/api/tSC_U/SaveUpdateTSC_UAsync` | `{ pIsForSave: false, pMdl_tSC_U }` |
| Change password | POST | `/api/tSC_U/UpdateTSC_UPasswordAsync` | `Mdl_UsrUpdatePswdCriteria` |

### Delete behavior

There is **no DELETE** stored procedure for users (`Esp_tSC_U` enum). Delete in the UI performs a **soft delete** by setting `IsActive: false` via the update endpoint.

---

## User Model (Mdl_tSC_U)

Fields sent to `SaveUpdateTSC_UAsync`:

| Field | Type | Validation |
|-------|------|------------|
| UName | string | Required, max 20 |
| UPwd | string | Required on create |
| UFName | string | Required |
| UDesignation | string | Required |
| UGender | string | Required |
| UTitle | string | Required |
| UEmail | string | Valid email |
| UTypeCode | int | Required |
| IsActive, IsSA, IsFetchMS, IsLocked | bool | — |

---

## How to Add a New Module (Template Pattern)

Follow the **User Management** module as a blueprint:

### Step 1 — Add endpoints

```js
// src/constants/api.js
export const API_ENDPOINTS = {
  MY_MODULE: {
    LIST: '/MyController/GetAllAsync',
    SAVE: '/MyController/SaveAsync',
  },
}
```

### Step 2 — Create a service

```js
// src/services/myModuleService.js
import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'

export const myModuleService = {
  async getAll() {
    const { data } = await apiClient.get(API_ENDPOINTS.MY_MODULE.LIST)
    return data
  },
}
```

### Step 3 — Create a hook (optional)

```js
// src/hooks/useMyModule.js
export function useMyModule() { /* fetch + loading + error */ }
```

### Step 4 — Build pages + components

```
src/pages/myModule/
src/components/myModule/
```

### Step 5 — Register routes

```jsx
// src/routes/AppRoutes.jsx
<Route path="/my-module" element={<MyModuleListPage />} />
```

### Step 6 — Map menu URL (if using dynamic navigation)

```js
// src/constants/routes.js
export const MENU_URL_MAP = {
  '/Your/Legacy/MvcPath': '/my-module',
}
```

The sidebar loads from `GET /api/tSC_MRU/GettSC_MRUAsync` — no manual sidebar edits needed once the DB menu row and `MENU_URL_MAP` entry exist.

---

## Dynamic Navigation Architecture

Navigation is **fully database-driven** — no hardcoded sidebar links.

### Menu API flow

```
Login success
   │
   ▼
menuService.getMenus(username)
   │
   ▼
GET /api/tSC_MRU/GettSC_MRUAsync   (flat list for all users)
   │
   ▼
filterMenusForUser()   → uName + isEnable + isVisible
   │
   ▼
buildMenuTree()        → parent/child hierarchy
   │
   ▼
AuthContext + localStorage (webreact_menu_tree)
   │
   ▼
Sidebar renders MenuItemLink / SubMenu components
```

### Parent-child menu generation

| Field | Meaning |
|-------|---------|
| `mnp = ""` | Top-level parent (e.g. Dashboard, Configuration) |
| `mnp = "Configuration"` | Child of parent whose `mn` is "Configuration" |
| `ms`, `mss` | Sort order (primary / secondary) |
| `murl` | Legacy MVC path → mapped to React route |
| `mn` | Display label in sidebar |
| `md` | Description / page subtitle |

### User-based authorization

The API returns all menu rows. The client filters:

```js
item.uName === loggedInUsername && item.isEnable && item.isVisible
```

Each user only sees menus assigned to them in `tSC_MRU`.

### Routing

| murl | React path | Page |
|------|------------|------|
| `/Index` | `/dashboard` | DashboardPage |
| `/Setups/SetupUser` | `/users` | UserListPage |
| `/Setups/SetupCurrencies` | `/setups/currency` | CurrencyList |
| `/Setups/SetupDepts` | `/setups/departments` | DepartmentList |
| `/setups/employees` | EmployeeList |
| Unmapped | `/module/...` | ModulePlaceholderPage |

Add new mappings in `src/constants/routes.js` → `MENU_URL_MAP`.

### Key files

```
src/
├── models/MenuItem.js           # normalize, filter, buildMenuTree
├── services/menuService.js      # getMenus()
├── hooks/useMenu.js             # read menu from AuthContext
└── components/navigation/
    ├── Sidebar.jsx              # dynamic menu container
    ├── MenuItem.jsx             # leaf NavLink
    └── SubMenu.jsx              # expandable parent
```

### How to add a future menu module

1. Add menu row in database (`tSC_MRU`) for the user/role.
2. Build React page + register route in `AppRoutes.jsx`.
3. Add `murl` → React path entry in `MENU_URL_MAP`.
4. Sidebar updates automatically on next login (or call `refreshMenus()`).

---

## Currency Module

The **Currency Setup** module is the reference implementation for all future setup modules (Departments, Units, Groups, Stores, Employees, etc.). Copy this pattern when adding new CRUD screens.

### Folder structure

```
src/
├── models/CurrencyModel.js       # emptyCurrency, normalizeCurrency, toApiPayload
├── services/currencyService.js   # getCurrencies, getCurrencyByCode, saveCurrency, deleteCurrency
├── hooks/useCurrencies.js        # useCurrencies (list), useCurrency (single)
└── modules/currency/
    ├── CurrencyList.jsx          # Grid with search, sort, pagination
    ├── CurrencyForm.jsx          # Add / Edit page
    ├── CurrencyFormFields.jsx    # Form fields + validateCurrencyForm
    └── CurrencyDetails.jsx       # Read-only detail view
```

### Menu integration

| Menu label | DB `murl` | React path |
|------------|-----------|------------|
| Currency | `/Setups/SetupCurrencies` | `/setups/currency` |

Mapping lives in `src/constants/routes.js` → `MENU_URL_MAP`. The dynamic sidebar loads from `GET /api/tSC_MRU/GettSC_MRUAsync` — no manual sidebar edits required.

### List flow

1. User clicks **Currency** in the sidebar → navigates to `/setups/currency`
2. `CurrencyList` → `useCurrencies()` → `currencyService.getCurrencies()`
3. `GET /api/tST_Curs/GettST_CurAsync` returns the grid
4. Client-side search, column sort, and pagination
5. List filters persist in `sessionStorage` when navigating to edit/view and back

### Add flow

1. **Add Currency** → `/setups/currency/new`
2. Form starts with `CurCode: 0`
3. Validate → `currencyService.create()` → `POST SaveUpdatetST_CurAsync` with `pIsForSave: true`
4. Audit fields `UName` / `MachID` injected from logged-in user
5. Success → redirect to list

### Edit flow

1. **Edit** action → `/setups/currency/edit/:id`
2. `POST GettST_CurByCodeAsync` with `{ pCurCode, pIsForSave: true, pXmlData: "", pMdltST_Cur: null }`
3. Currency Code field is read-only
4. Validate → `currencyService.update()` → `POST SaveUpdatetST_CurAsync` with `pIsForSave: false`
5. Audit fields `UNameLM` / `MachIDLM` injected from logged-in user

### Delete flow

1. **Delete** action → confirmation modal: *"Are you sure you want to delete this currency?"*
2. `DELETE DeletetSC_CurAsync` with full criteria:
   `{ pIsForSave: true, pCurCode, pXmlData: "", pMdltST_Cur: { curCode, curName, … } }` (camelCase model)
3. Axios sends DELETE body via `{ data: criteria }`
4. Grid refreshes on success

### View flow

1. **View** action → `/setups/currency/view/:id`
2. Same load API as edit; displays read-only detail card
3. **Edit Currency** button navigates to edit route

### API mapping

| Action | Method | Endpoint | Request |
|--------|--------|----------|---------|
| List | GET | `/api/tST_Curs/GettST_CurAsync` | — |
| Get by code | POST | `/api/tST_Curs/GettST_CurByCodeAsync` | `{ pIsForSave, pCurCode, pXmlData, pMdltST_Cur }` |
| Create | POST | `/api/tST_Curs/SaveUpdatetST_CurAsync` | `{ pIsForSave: true, pMdltST_Cur }` |
| Update | POST | `/api/tST_Curs/SaveUpdatetST_CurAsync` | `{ pIsForSave: false, pMdltST_Cur }` |
| Delete | DELETE | `/api/tST_Curs/DeletetSC_CurAsync` | `{ pIsForSave: true, pCurCode, pXmlData, pMdltST_Cur }` |

### Visible form fields

| Field | Validation |
|-------|------------|
| Currency Code | Read-only on edit |
| Currency Name | Required |
| Currency Abbreviation | Required, max 10 characters |
| Exchange Rate | Required, numeric, > 0 |
| Exchange Rate Date | Required |
| Is Active / Is Locked | Checkbox |

Audit fields (`UName`, `MachID`, `ETime`, `UNameLM`, `MachIDLM`, `ETimeLM`, `UID`) are hidden in the UI and handled by the service layer / backend.

### Routes

| Path | Component |
|------|-----------|
| `/setups/currency` | CurrencyList |
| `/setups/currency/new` | CurrencyForm (create) |
| `/setups/currency/edit/:id` | CurrencyForm (edit) |
| `/setups/currency/view/:id` | CurrencyDetails |

---

## Department Module

The **Department Setup** module follows the same architecture as Currency — use it as the second reference when building Employees, Units, Groups, Stores, etc.

### Folder structure

```
src/
├── models/DepartmentModel.js       # emptyDepartment, normalizeDepartment, toApiPayload
├── services/departmentService.js   # getDepartments, getDepartmentByCode, saveDepartment, deleteDepartment
├── hooks/useDepartments.js         # useDepartments (list), useDepartment (single)
└── modules/departments/
    ├── DepartmentList.jsx          # Grid with search, sort, pagination
    ├── DepartmentForm.jsx          # Add / Edit page
    ├── DepartmentFormFields.jsx    # Form fields + validateDepartmentForm
    └── DepartmentDetails.jsx       # Read-only view (disabled form controls)
```

### Menu integration

| Menu label | DB `murl` (typical) | React path |
|------------|---------------------|------------|
| Department | `/Setups/SetupDepts` | `/setups/departments` |

Also mapped: `/Setups/SetupDepartment`, `/Setups/SetupDepartments` → `/setups/departments`

### API mapping

| Action | Method | Endpoint | Request |
|--------|--------|----------|---------|
| List | GET | `/api/tST_Depts/GettST_DeptAsync` | — |
| Get by code | POST | `/api/tST_Depts/GettST_DeptByCodeAsync` | `{ pIsForSave, pDeptCode, pXmlData, pMdltST_Depts }` |
| Create | POST | `/api/tST_Depts/SaveUpdatetST_DeptAsync` | `{ pIsForSave: true, pMdltST_Depts }` |
| Update | POST | `/api/tST_Depts/SaveUpdatetST_DeptAsync` | `{ pIsForSave: false, pMdltST_Depts }` |
| Delete | POST | `/api/tST_Depts/DeletetST_DeptAsync` | `{ pIsForSave: true, pDeptCode, pMdltST_Depts }` |

### CRUD flow

1. **List** — `DepartmentList` → `useDepartments()` → `GET GettST_DeptAsync`
2. **Add** — `/setups/departments/new`, `DeptCode: 0`, `saveDepartment` with `pIsForSave: true`
3. **Edit** — `POST GettST_DeptByCodeAsync` → form → `pIsForSave: false`
4. **View** — read-only `DepartmentFormFields` on `/setups/departments/view/:id`
5. **Delete** — confirmation modal (Yes/No) → `POST DeletetST_DeptAsync` → grid refresh

### Service layer

`departmentService.js` mirrors `currencyService.js`:

- `getDepartments()` — list grid
- `getDepartmentByCode(deptCode)` — single record (list fallback on API error)
- `saveDepartment(data, { isForSave, auditUser })` — create/update
- `deleteDepartment(deptCode, row, auditUser)` — hard delete via POST

### Validation rules (client-side)

| Field | Rules |
|-------|-------|
| Department Code | Read-only (0 on add) |
| Department Name | Required, min 2, max 100 characters |
| Is Active / Is Locked | Checkbox |

### Route configuration

| Path | Component |
|------|-----------|
| `/setups/departments` | DepartmentList |
| `/setups/departments/new` | DepartmentForm (create) |
| `/setups/departments/edit/:id` | DepartmentForm (edit) |
| `/setups/departments/view/:id` | DepartmentDetails |

---

## Employee Module

The **Employee Setup** module follows the Currency and Department architecture — use it as the standard pattern for future master-data modules (Units, Groups, Stores, etc.).

### Folder structure

```
src/
├── models/EmployeeModel.js         # emptyEmployee, normalizeEmployee, toApiPayload
├── services/employeeService.js     # getEmployees, getEmployeeByCode, saveEmployee, deleteEmployee
├── services/lookupService.js       # getActiveDepartments() — reusable department dropdown
├── hooks/useEmployees.js           # useEmployees (list), useEmployee (single)
└── modules/employees/
    ├── EmployeeList.jsx            # Grid with search, sort, pagination
    ├── EmployeeForm.jsx            # Add / Edit page
    ├── EmployeeFormFields.jsx      # Sectioned form + validateEmployeeForm
    └── EmployeeDetails.jsx         # Read-only view
```

### Menu integration

| Menu label | DB `murl` (typical) | React path |
|------------|---------------------|------------|
| Employee | `/Setups/SetupEmps` | `/setups/employees` |

Also mapped: `/Setups/SetupEmp`, `/Setups/SetupEmployee`, `/Setups/SetupEmployees`, `/Setups/Employee`

### API mapping

| Action | Method | Endpoint | Request |
|--------|--------|----------|---------|
| List | GET | `/api/tST_Emps/GettST_EmpAsync` | — |
| Get by code | POST | `/api/tST_Emps/GettST_EmpByCodeAsync` | `{ pIsForSave, pEmpCode, pXmlData, pMdltST_Emps }` |
| Create | POST | `/api/tST_Emps/SaveUpdatetST_EmpAsync` | `{ pIsForSave: true, pMdltST_Emps }` |
| Update | POST | `/api/tST_Emps/SaveUpdatetST_EmpAsync` | `{ pIsForSave: false, pMdltST_Emps }` |
| Delete | POST | `/api/tST_Emps/DeletetST_EmpAsync` | `{ pIsForSave: true, pEmpCode, pMdltST_Emps }` |

### CRUD flow

1. **List** — `EmployeeList` → `useEmployees()` → `GET GettST_EmpAsync`
2. **Add** — `/setups/employees/new`, `EmpCode: 0`, `saveEmployee` with `pIsForSave: true`
3. **Edit** — `POST GettST_EmpByCodeAsync` → form → `pIsForSave: false`
4. **View** — read-only `EmployeeFormFields` on `/setups/employees/view/:id`
5. **Delete** — confirmation modal (Yes/No) → `POST DeletetST_EmpAsync` → grid refresh

### Department dropdown flow

1. `EmployeeForm` calls `lookupService.getActiveDepartments()` on mount
2. `lookupService` wraps `departmentService.getDepartments()` and filters `isActive === true`
3. Dropdown value = `DeptCode`, display text = `DeptName`
4. Grid resolves `DeptName` from API row or department lookup map

### Service layer

`employeeService.js` mirrors `departmentService.js`:

- `getEmployees()` — list grid
- `getEmployeeByCode(empCode)` — single record (list fallback on API error)
- `saveEmployee(data, { isForSave, auditUser })` — create/update
- `create()` / `update()` — convenience wrappers
- `deleteEmployee(empCode, row, auditUser)` — hard delete via POST

Audit fields (`UName`, `MachID`, `UNameLM`, `MachIDLM`) are hidden in the UI and injected from the logged-in user on save.

### Validation rules (client-side)

| Field | Rules |
|-------|-------|
| Employee No | Required |
| Employee Name | Required, min 2 characters |
| Department | Required |
| Mobile Number | Required |
| Email | Valid email format (when provided) |
| CNIC Number | Required |
| Salary | Required, numeric, > 0 |
| Joining Date | Required |

### Route configuration

| Path | Component |
|------|-----------|
| `/setups/employees` | EmployeeList |
| `/setups/employees/new` | EmployeeForm (create) |
| `/setups/employees/edit/:id` | EmployeeForm (edit) |
| `/setups/employees/view/:id` | EmployeeDetails |

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `/api` | API base (Vite proxy in dev) |

For production without proxy, set:

```
VITE_API_BASE_URL=http://your-api-host:5157/api
```

Ensure CORS is enabled on the API for your frontend origin.

---

## Best Practices Used

- **Separation of concerns** — pages, hooks, services, API layer
- **Single Axios instance** — centralized auth headers and error handling
- **Route constants** — no magic strings in navigation
- **Protected routes** — auth guard via `ProtectedRoute`
- **Reusable form/table components** — DRY across modules
- **Comments** — explain *what*, *why*, and *how it connects to the API*
- **Soft delete** — respects backend capabilities instead of fake endpoints

---

## Scripts

```bash
npm run dev      # Development server (port 5173)
npm run build    # Production build
npm run preview  # Preview production build
```

---

## Related Projects

- **API:** `E:\BXM Project API AND WEB\API\linkeinfix_BMXAPI`
- **Frontend:** `E:\BXM Project API AND WEB\Web React\WebReact`
