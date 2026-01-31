'use client'

import Link from 'next/link'
import ProjectsList from './ProjectsList'
import type { Project, Version } from '@prisma/client'

type ProjectWithVersion = Project & {
  versions: Version[]
}

export default function ProjectsPageClient({ projects }: { projects: ProjectWithVersion[] }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Projects</h1>
        <Link
          href="/projects/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
        >
          New Project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-500 mb-4">No projects yet. Create your first project to get started!</p>
          <Link
            href="/projects/new"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Create New Project
          </Link>
        </div>
      ) : (
        <ProjectsList projects={projects} />
      )}
    </div>
  )
}
