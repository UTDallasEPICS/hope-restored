## Hope-Restored (Community Information & Inventory Tracking)

## Conceptual Overview:
The Hope Restored Missions Inventory Tracking System is designed to provide the organization with a centralized digital platform for managing inventory operations and client services. The system streamlines the process of adding, updating, and removing inventory items while maintaining accurate records across multiple categories, genders, and sizes.
In addition to inventory management, the platform tracks client history to help Hope Restored Missions better understand and meet the needs of the individuals they serve. This data also supports outreach and reporting efforts when requesting donations or partnerships from larger organizations.
The system further simplifies report generation by providing daily, weekly, and monthly inventory analytics. These reports allow the organization to monitor operational progress, inventory trends, and community impact more efficiently.
The primary users of the platform are the staff members and volunteers at Hope Restored Missions who manage day-to-day inventory and client operations.


## Functional Requirements
# Authentication System
The authentication system includes:
- login.vue
- Users.vue
- Home.vue
These pages allow users to:
- Sign in securely
- Create accounts through an administrator-managed system
- Access protected application functionality through role-based authentication

# Inventory Management
The inventory management page (inventory.vue) allows administrators to:
- View current inventory levels
- Add new inventory items
- Manage inventory by:
	- Category
	- Gender
	- Size

# Checkout System
The checkout page (checkout.vue) supports:
- Removing inventory items from stock
- Validating available inventory quantities
- Updating inventory records automatically after checkout

# Reporting System
The reports page (reports.vue) allows users to:
- Generate daily, weekly, and monthly reports
- View summary and detailed inventory analytics
- Track inventory activity over time

# Activity Logging
The activity page (activity.vue) provides:
- System activity logs
- Search functionality
- Filtering options for recorded system actions

## User Workflows
The system has three user roles: admin, staff, and scanner. All users sign in the same way: enter your email, then enter the one-time code that is emailed to you. There is no public sign-up; admins create accounts.

# Admin
Admins can access every page. They can:
- Create and delete accounts, with a confirmation popup before deleting
- Generate printable QR codes by item type and gender
- Review the activity log of who changed inventory and when.
- Do everything staff can do

# Staff
Staff can access Home, Reports, Inventory, Checkout, and scanned QR item pages. They can:
- Add donated items: choose a category, enter quantities by gender and size, and confirm
- Check out items to a client : choose a category, enter quantities to remove, and confirm
- View daily, weekly, and monthly reports 
- Add items by scanning a QR code

# Scanner
Scanner accounts can only access Home and scanned QR item pages. They can:
- Scan an item's QR code with a phone
- Check that the item shown is correct (category, gender, size), enter the quantity, and confirm
- If signed out, log in and be returned to the scanned item


## Third-Party Integrations
Better Auth: Handles user login and authentication
Nodemailer (SMTP / Gmail): Sends emails as verification
ParadeDB / PostgreSQL (Docker service): Supports database search and analytics services through docker
Chart.js: Displays graphs and analytics charts in the dashboard
qrcode: Generates QR codes for inventory items and reports

## Tech Stack
Frontend: Vue 3 + Nuxt 4 (Builds UI and admin dashboard)
Backend: Nuxt Server API Routes (Handles server side logic and API requests)
Database: SQLite with Prisma ORM (Stores application data)
Meta Framework: Nuxt 4 (Combines frontend and backend into a full-stack application)

## Other Tools
Docker Compose: Runs project services in containers
Prisma Migrations: Manages database schema updates
Seed Scripts: Populates the database with starter or test data

## Deployment Notes
Deployment is currently being handled by the UTD EPICS department, and the organization is going to host the website on their own infrastructure.


## Migration Scripts
Migrations are applied automatically by the CI/CD pipeline (Prisma Lambda) before each deploy; locally use `pnpm db:migrate:dev` / `pnpm db:seed`.
Relevant Files:
`prisma/migrations/`
`prisma/seed.ts`
`admin/utils/client_files/`
`admin/static/client_files/`

## Folder Structures

```

root/
│
├── admin/
│   ├── components/            # Vue.js components
│   ├── lib/
│   ├── middleware/ 	       # Page access control
│   ├── pages/                 # Pages for navigation
│   ├── server/
│   │   ├── api/               # Server-side API handling
│   │   ├── middleware/        # API middleware 
│   │   ├── utils/             # Backend helper functions
│   ├── roles/                 # Staff roles
│   ├── utils/                 # General utility functions
│
├── .env.example               # Example .env file
├── .gitignore                 # Tells git which files/directories not to commit
├── package.json               # NPM dependencies and scripts
├── prisma/                    # Prisma schema, migrations, and seed script
├── prisma.config.ts           # Prisma CLI configuration (schema path, seed command, DATABASE_URL)
└── README.md                  # Project documentation
```

---

# Project Setup

Here is how to set up the project:

1. Copy `.env.example` to `.env` at both the project root and in admin, and fill in the values.

2. Install all workspace dependencies from the project root:

```bash
pnpm install
```

3. Create/update the local database:

```bash
pnpm db:migrate:dev
```

4. Generate the Prisma Client:

```bash
pnpm generate
```
---

# Project Operation

Run the following command to start the development server and admin application:

```bash
pnpm --admin dev
```

or from inside `admin/`:

```bash
pnpm dev
```

---

# Other Dev Scripts

### Note
To use these, you must be in the root directory.

(See the `scripts` section of `package.json` in the root directory for a more comprehensive list.)

## View Prisma Studio

```bash
# Tip: You can use Prisma Studio to view and edit data in the database
pnpm exec prisma studio
```

## Reset Prisma Migrations

```bash
pnpm exec prisma migrate reset
```
