# TicketFlow • Modern Support Operations Platform

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16.1.6-black?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.2.3-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas_&_Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

A full-stack, enterprise-style ticketing and incident management system featuring a 3-role workflow (**Worker**, **Admin**, **Technician**), privacy-targeted communication channels, technician skill matching, complete audit trails, and a high-performance dark theme inspired by modern developer platforms like Linear and Vercel.

---

## Preview & Screenshots


<p align="center">
  <img src="docs/screenshots/admin-dashboard.png" alt="Admin Operations Dashboard" width="100%" />
</p>

<details open>
  <summary><b>Click to expand more views</b></summary>
  <br/>

  | Worker Tickets Dashboard | Technician Workbench |
  | :---: | :---: |
  | <img src="docs/screenshots/worker-dashboard.png" alt="Worker Dashboard" width="400" /> | <img src="docs/screenshots/tech-workbench.png" alt="Technician View" width="400" /> |

  | Ticket Details & Discussion | Skills & Specialty Matrix |
  | :---: | :---: |
  | <img src="docs/screenshots/ticket-details.png" alt="Ticket Details" width="400" /> | <img src="docs/screenshots/tech-skills.png" alt="Technician Skills" width="400" /> |

</details>

---

## Key Features

- **3-Tier Organizational Hierarchy:**
  - 👷 **Worker (Requester):** Submit detailed tickets with attachments, track live progress, and discuss issues directly with technicians.
  - 🛡️ **Admin (Operations Dispatcher):** Global triage dashboard with real-time KPI metrics (`Open`, `Assigned`, `In Progress`, `Resolved`, `Closed`), advanced filtering, and technician assignment.
  - 🔧 **Technician (Resolver):** Dedicated workbench queue, status progression controls, and mandatory resolution reporting upon completion.
- **Privacy-Targeted Comments (`sendTo`):** Direct notes to specific audiences (`Worker`, `Technician`, or `Admin`) to separate client messages from internal technical chatter.
- **Skills Matrix & Smart Dispatch:** Technicians configure their domain expertise (e.g., *Network, Security, Linux, Hardware*), which surfaces directly in the Admin's assignment picker.
- **Immutable Audit Trail (`TicketLog`):** Automatically tracks who updated statuses or reassigned tickets with precise timestamps for compliance.
- **File Attachments:** Native upload support for diagnostic logs, screenshots, and PDFs with custom file-type icons.
- **Sleek Dark Theme:** Built with Tailwind CSS v4, custom ambient radial gradients, glassmorphic headers, and micro-interactions.

---

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Turbopack, Server Actions / Route Handlers)
- **UI Library:** [React 19](https://react.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Database & ODM:** [MongoDB Atlas](https://www.mongodb.com/atlas) with [Mongoose](https://mongoosejs.com/)
- **Authentication:** Stateless JSON Web Tokens (`jose`) stored in secure `HTTP-Only` cookies with `bcryptjs` password hashing

---

## Quick Start

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/Siikerloyd/ticketing.git
cd ticketing
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
# MongoDB Connection String
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxx.mongodb.net/ticketing?retryWrites=true&w=majority

# JWT secret for authentication
JWT_SECRET=your-super-secret-key
```

> **Windows Tip:** If you encounter `querySrv ECONNREFUSED` on your local router, use MongoDB's direct replica set connection string in `MONGODB_URI`.

### 3. Seed Users & Sample Tickets

We provide two pre-configured seeding utilities:

```bash
# 1. Seed base Admin and Technician accounts
npm run seed

# 2. Populate 6 realistic sample tickets across all statuses & categories
npm run seed:tickets
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Test Accounts

| Role | Email | Password | Primary Permissions |
| :--- | :--- | :--- | :--- |
| **Worker** | `worker@example.com` | `worker123` | Submit tickets, upload attachments, track progress |
| **Admin** | `admin@example.com` | `admin123` | Global metrics, ticket triage, technician assignment |
| **Technician** | `tech@example.com` | `tech123` | Work assigned tickets, resolution reports, skill tags |

*(You can also register new worker or technician accounts directly from the `/register` page).*

---

## Project Structure

```
ticketing/
├── docs/
│   └── screenshots/          # Documentation images and UI screenshots
├── scripts/
│   ├── seed.ts               # Admin & Technician account seeder
│   └── seed-tickets.ts       # Sample tickets dataset generator
├── src/
│   ├── app/
│   │   ├── admin/            # Admin operations overview & triage
│   │   ├── api/              # Secure REST Route Handlers (auth, tickets, logs)
│   │   ├── dashboard/        # Worker ticket tracking dashboard
│   │   ├── tech/             # Technician workbench & skills profile
│   │   ├── tickets/          # Ticket creation & details conversation view
│   │   ├── login/            # Authentication sign-in
│   │   ├── register/         # Account registration
│   │   ├── globals.css       # Custom design tokens & ambient glows
│   │   └── layout.tsx        # Shell layout & AuthProvider wrapper
│   ├── components/           # Reusable UI components (Navbar, Badges, Upload)
│   ├── contexts/             # Global AuthContext & role session state
│   ├── lib/                  # Database connections & JWT helpers
│   └── models/               # Mongoose Schemas (User, Ticket, Comment, Log)
```

---

## License

This project is licensed under the MIT License.

