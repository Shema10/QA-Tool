import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import ProjectsList from '@/components/ProjectsList'
import ProjectsPageClient from '@/components/ProjectsPageClient'

async function getProjects() {
  return prisma.project.findMany({
    orderBy: { updatedAt: 'desc' },
    include: {
      versions: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
  })
}

export default async function ProjectsPage() {
  const projects = await getProjects()

  return <ProjectsPageClient projects={projects} />
}
