# QA Assistant Tool

A Next.js application for generating test plans, scenarios, and test cases from requirements.

## Features

- **Project Management**: Create and manage multiple QA projects
- **Version Control**: Track different versions of your test documentation
- **Requirements Input**: Paste and save requirements for analysis
- **Auto-Generation**: Generate test plans, scenarios, and test cases from requirements
- **View & Edit**: View and edit generated content
- **Export Ready**: Structure ready for DOCX/PDF export (stubbed for Phase 1)

## Tech Stack

- **Next.js 14** (App Router) with TypeScript
- **Tailwind CSS** for styling
- **Prisma** with SQLite for database
- **Zod** for schema validation

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   The `.env` file should contain:
   ```
   DATABASE_URL="file:./dev.db"
   ```

3. **Initialize the database:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Database Management

- **View database in Prisma Studio:**
  ```bash
   npm run db:studio
   ```

- **Reset database (if needed):**
  Delete `prisma/dev.db` and run `npx prisma db push` again

## Project Structure

```
qa-assistant-tool/
├── prisma/
│   └── schema.prisma          # Database schema
├── src/
│   ├── app/
│   │   ├── api/               # API routes
│   │   ├── projects/          # Project pages
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   └── lib/
│       ├── prisma.ts          # Prisma client
│       ├── schemas.ts         # Zod schemas
│       └── generators.ts      # Content generators
└── README.md
```

## Usage

1. **Create a Project:**
   - Click "New Project" or navigate to `/projects/new`
   - Enter project name and optional description
   - Click "Create Project"

2. **Add a Version:**
   - Open your project
   - Click "New Version" to create a version

3. **Add Requirements:**
   - Paste your requirements in the text area
   - Click "Save Requirements"

4. **Generate Test Content:**
   - Click "Generate Test Plan & Cases"
   - The system will generate:
     - Test Plan (template-based)
     - Test Scenarios
     - Test Cases

5. **View Generated Content:**
   - Use the tabs to switch between Test Plan, Scenarios, and Test Cases
   - All content is editable (editing functionality can be added in future phases)

## Database Schema

- **Project**: Main project entity
- **Version**: Project versions
- **RequirementInput**: Saved requirements text
- **TestPlan**: Generated test plan content
- **Scenario**: Test scenarios
- **TestCase**: Individual test cases

## Next Steps (Phase 2)

- Export to DOCX/PDF
- Edit generated content
- Advanced test plan templates
- Test case automation integration
- Collaboration features

## Troubleshooting

- **Database errors**: Run `npx prisma generate` and `npx prisma db push`
- **Port already in use**: Change port in `package.json` or kill the process using port 3000
- **Build errors**: Delete `.next` folder and `node_modules`, then reinstall dependencies
