import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import RequirementsPage from '@/components/RequirementsPage'

async function getProject(id: string) {
  return prisma.project.findUnique({
    where: { id },
    include: {
      versions: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: {
          requirementInput: true,
          testPlan: true,
        },
      },
    },
  })
}

export default async function ProjectRequirementsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  try {
    const { id } = await params
    const project = await getProject(id)

    if (!project) {
      notFound()
    }

    // Get the first version (should be v1)
    const version = project.versions[0]

    if (!version) {
      // If no version exists, create one
      const { prisma } = await import('@/lib/prisma')
      const newVersion = await prisma.version.create({
        data: {
          projectId: project.id,
          versionNumber: 'v1',
        },
        include: {
          requirementInput: true,
          testPlan: true,
        },
      })
      return <RequirementsPage project={project} version={newVersion} />
    }

    return <RequirementsPage project={project} version={version} />
  } catch (error) {
    console.error('Error loading project:', error)
    notFound()
  }
}
