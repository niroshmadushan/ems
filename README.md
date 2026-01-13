# Employee Management Solution (EMS) 🚀

A futuristic, high-performance Employee Management System built with the **T3 Stack** (Next.js, tRPC, Prisma, Tailwind CSS). This platform provides role-based portals, secure authentication, and real-time analytics for comprehensive organizational management.

## 🌟 Key Features

- **15+ Role-Based Portals**: Dedicated environments for Admin, C-Level, Management, Presales, Product, Marketing, Finance, and Digital teams.
- **Futuristic UI/UX**: Ultra-dense "Zip" design language with glassmorphism, flat aesthetics, and professional dark mode ("Gray-Dark").
- **Secure Authentication**: Custom OTP-based login and password reset flows using `NextAuth.js` and `Nodemailer`.
- **Advanced Admin Tools**:
    - **User Management**: Full CRUD, status toggling (Active/Restricted), and detailed profile views.
    - **Product Catalog**: Card-based inventory management with image uploads and search.
    - **System Analytics**: Real-time health monitoring and database usage stats.
    - **Login Logging**: Comprehensive audit trails for user activity.
- **Responsive Architecture**: Collapsible sidebars, dynamic headers, and mobile-optimized layouts.

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) + [Framer Motion](https://www.framer.com/motion/)
- **Database**: [MySQL](https://www.mysql.com/) (via [Prisma ORM](https://www.prisma.io/))
- **API**: [tRPC](https://trpc.io/) (End-to-end typesafe APIs)
- **Auth**: [NextAuth.js](https://next-auth.js.org/) (Custom Credentials Provider)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MySQL Server (running on `localhost:3306`)

### Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/yourusername/ems.git
    cd ems
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Setup**:
    Create a `.env` file in the root directory (copy from `.env.example` if available) and configure your database and auth secrets:
    ```env
    DATABASE_URL="mysql://root:@localhost:3306/ems"
    NEXTAUTH_SECRET="your-super-secret-key"
    NEXTAUTH_URL="http://localhost:3000"
    # Add email provider config if needed
    ```

4.  **Database Setup**:
    Push the schema to your MySQL database:
    ```bash
    npx prisma db push
    ```

5.  **Run the Development Server**:
    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📂 Project Structure

```
src/
├── app/                  # Next.js App Router
│   ├── (auth)/           # Authentication routes (signin, signup)
│   ├── (portals)/        # Role-based portal layouts
│   │   ├── admin/        # Admin dashboard & tools
│   │   ├── clevel/       # Executive dashboards
│   │   ├── ...           # Other role portals
│   ├── api/              # API routes (upload, trpc, auth)
├── components/           # Reusable UI components
│   ├── layout/           # Sidebar, Header, PageWrapper
│   ├── ui/               # Buttons, Modals, Inputs
├── server/               # Backend logic
│   ├── api/              # tRPC routers (user, product, etc.)
│   ├── auth/             # NextAuth configuration
│   ├── db.ts             # Prisma client instance
└── styles/               # Global styles (Tailwind)
```

## 🔐 Default Roles

The system supports the following roles. Ensure your user is assigned one of these for portal access:

- `ADMIN`
- `CLEVEL`
- `M_HEAD` / `BU_HEAD`
- `PM` (Project Manager)
- `PRESALES_HEAD` / `PRESALES_EMP`
- `MARKETING_HEAD` / `MARKETING_EMP`
- `CHANEL_HEAD` / `CHANEL_EMP`
- `FINANCE_HEAD` / `FINANCE_EMP`
- `DIGITAL_HEAD` / `DIGITAL_EMP`

## 🤝 Contributing

1.  Fork the project.
2.  Create a feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.

## 📝 License

Distributed under the MIT License.
