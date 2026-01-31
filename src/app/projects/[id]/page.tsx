import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import ProjectDetails from '@/components/ProjectDetails'

async function getProject(id: string) {
  return prisma.project.findUnique({
    where: { id },
    include: {
      versions: {
        orderBy: { createdAt: 'desc' },
        include: {
          requirementInput: true,
          testPlan: true,
          scenarios: {
            orderBy: { createdAt: 'asc' },
          },
          testCases: {
            orderBy: { createdAt: 'asc' },
          },
        },
      },
    },
  })
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const project = await getProject(id)

  if (!project) {
    notFound()
  }

  return <ProjectDetails project={project} />
}
