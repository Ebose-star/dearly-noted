#Dearly Noted

Full-stack web application for creating, sealing, and sharing customized digital letters with unique URL routing, database persistence, and an authenticated admin analytics dashboard.

Tech Stack

• Frontend & Routing: TypeScript, TanStack Start, Tailwind CSS
• Backend & ORM: Drizzle ORM (drizzle-kit schema migrations)
• Database & Auth: PostgreSQL (Supabase), Role-Based Admin Authentication
• Runtime & Tooling: Bun / Node.js, ESLint, Prettier

Key Engineering Highlights

• Relational Database Schema (drizzle/): Designed typed PostgreSQL schemas for letter persistence, unique slug/ID generation, wax-seal metadata, and optional secret-reveal payloads.
• Authentication & Admin Stats: Implemented protected admin authentication and server-side aggregation queries to track letter creation and open metrics.
• Security & Validation: Enforced environment-variable isolation, server-side payload validation, and parameterized ORM queries.

Local Development

1. Install dependencies:bash
bun install
#Use code with caution.
2. Configure environment variables:
Create a .env file in the root directory based on your database credentials:env
DATABASE_URL="postgresql://user:password@host:5432/dbname"
#Use code with caution.
3. Run database migrations & start dev server:bash
bunx drizzle-kit push
bun run dev
#Use code with caution.
