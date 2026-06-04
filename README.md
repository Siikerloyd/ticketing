# TicketFlow - 3-Role Ticketing System

A full-stack ticketing system with three roles: **User** (Client), **Admin** (Manager/Dispatcher), and **Technician** (Support Agent).

## Tech Stack

- **Next.js 16** (App Router) + **React 19**
- **MongoDB** + **Mongoose**
- **JWT** (jose) for authentication
- **Tailwind CSS 4** for styling

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.local.example .env.local
   ```
   Edit `.env.local` and set:
   - `MONGODB_URI` - Your MongoDB connection string (default: `mongodb://localhost:27017/ticketing`)
   - `JWT_SECRET` - A secret key for JWT signing (change in production!)

3. **Seed Admin & Technician users** (optional, for testing)
   ```bash
   npm run seed
   ```
   Creates:
   - **Admin**: admin@example.com / admin123
   - **Technician**: tech@example.com / tech123

4. **Run the app**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

## User Flows

### Normal User (Client)
- Register / Login
- Create tickets
- View own tickets
- Add comments
- Close tickets (optional)

### Admin (Manager)
- Login
- View all tickets
- Search/filter by status, priority, category
- Assign tickets to technicians
- Change status and priority
- View ticket history (logs)
- Dashboard statistics

### Technician (Support Agent)
- Login
- View assigned tickets only
- Update status (In Progress, Resolved)
- Add comments / solution reports

## Project Structure

```
src/
├── app/
│   ├── api/           # API routes (auth, tickets, comments, etc.)
│   ├── admin/         # Admin pages
│   ├── dashboard/     # User dashboard
│   ├── tech/          # Technician dashboard
│   ├── tickets/       # Ticket pages (create, details)
│   ├── login/
│   └── register/
├── components/
├── contexts/
├── lib/
└── models/
```

## Database Schema

- **User**: fullName, email, passwordHash, role (USER|ADMIN|TECHNICIAN)
- **Ticket**: title, description, status, priority, category, createdBy, assignedTo, assignedBy
- **Comment**: ticketId, userId, message
- **Attachment**: ticketId, uploadedBy, fileName, fileUrl (optional)
- **TicketLog**: ticketId, action, oldValue, newValue, changedBy (for history)
