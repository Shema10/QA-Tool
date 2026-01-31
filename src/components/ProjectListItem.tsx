'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Project, Version } from '@prisma/client'

type ProjectWithVersion = Project & {
  versions: Version[]
}

// Format date consistently to avoid hydration errors
function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function ProjectListItem({ project }: { project: ProjectWithVersion }) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  async function handleDelete(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    
    if (!showConfirm) {
      setShowConfirm(true)
      return
    }

    setIsDeleting(true)
    try {
      const response = await fetch(`/api/projects/${project.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete project')

      router.refresh()
    } catch (error) {
      console.error('Error deleting project:', error)
      alert('Failed to delete project. Please try again.')
      setIsDeleting(false)
      setShowConfirm(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-md transition">
      <div className="flex justify-between items-start">
        <Link
          href={`/projects/${project.id}`}
          className="flex-1"
        >
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              {project.name}
            </h2>
            {project.description && (
              <p className="text-gray-600 mb-2">{project.description}</p>
            )}
            <p className="text-sm text-gray-500">
              Last updated: {formatDate(project.updatedAt)}
            </p>
            {project.versions.length > 0 && (
              <p className="text-sm text-blue-600 mt-2">
                Latest version: {project.versions[0].versionNumber}
              </p>
            )}
          </div>
        </Link>
        <div className="flex items-center gap-2 ml-4">
          {showConfirm ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-red-600 font-medium">Delete?</span>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-red-600 text-white px-3 py-1 rounded text-sm font-medium hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeleting ? 'Deleting...' : 'Yes'}
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setShowConfirm(false)
                }}
                disabled={isDeleting}
                className="bg-gray-200 text-gray-800 px-3 py-1 rounded text-sm font-medium hover:bg-gray-300 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={handleDelete}
              className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
