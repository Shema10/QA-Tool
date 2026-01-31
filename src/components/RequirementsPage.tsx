'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Project, Version, RequirementInput, TestPlan } from '@prisma/client'

type ProjectWithVersion = Project & {
  versions: (Version & {
    requirementInput: RequirementInput | null
    testPlan: TestPlan | null
  })[]
}

type VersionWithRelations = Version & {
  requirementInput: RequirementInput | null
  testPlan: TestPlan | null
}

export default function RequirementsPage({
  project,
  version,
}: {
  project: ProjectWithVersion
  version: VersionWithRelations
}) {
  const router = useRouter()
  const [requirements, setRequirements] = useState(
    version.requirementInput?.content || ''
  )
  const [webUrl, setWebUrl] = useState(
    version.requirementInput?.webUrl || ''
  )
  const [figmaUrl, setFigmaUrl] = useState(
    version.requirementInput?.figmaUrl || ''
  )
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  async function handleSaveRequirements() {
    if (!requirements.trim()) {
      alert('Please enter requirements before saving')
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch(`/api/projects/${project.id}/requirements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          versionId: version.id,
          content: requirements,
          webUrl: webUrl.trim() || undefined,
          figmaUrl: figmaUrl.trim() || undefined,
        }),
      })
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to save requirements')
      }
      router.refresh()
      alert('Requirements saved successfully!')
    } catch (error) {
      console.error('Error saving requirements:', error)
      const errorMessage = error instanceof Error ? error.message : 'Failed to save requirements'
      alert(errorMessage)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleGenerateTestPlan() {
    if (!requirements.trim()) {
      alert('Please enter requirements before generating test plan')
      return
    }

    setIsGenerating(true)
    try {
      // First save requirements if not already saved
      if (!version.requirementInput) {
        const saveResponse = await fetch(`/api/projects/${project.id}/requirements`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            versionId: version.id,
            content: requirements,
            webUrl: webUrl.trim() || undefined,
            figmaUrl: figmaUrl.trim() || undefined,
          }),
        })
        if (!saveResponse.ok) {
          const errorData = await saveResponse.json().catch(() => ({}))
          throw new Error(errorData.error || 'Failed to save requirements')
        }
      }

      const response = await fetch(`/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          versionId: version.id,
          requirements,
        }),
      })
      if (!response.ok) throw new Error('Failed to generate test plan')
      
      router.refresh()
      // Navigate to project details page to view generated content
      router.push(`/projects/${project.id}`)
    } catch (error) {
      console.error('Error generating test plan:', error)
      alert('Failed to generate test plan')
      setIsGenerating(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{project.name}</h1>
        <p className="text-gray-600">Enter your requirements to generate a test plan</p>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Project Requirements</h2>
        <p className="text-sm text-gray-600 mb-4">
          Paste or type your project requirements below. These will be used to generate a comprehensive test plan, scenarios, and test cases.
        </p>
        
        <div className="mb-4">
          <label htmlFor="webUrl" className="block text-sm font-medium text-gray-700 mb-2">
            Web URL (Optional)
          </label>
          <input
            type="url"
            id="webUrl"
            value={webUrl}
            onChange={(e) => setWebUrl(e.target.value)}
            placeholder="https://example.com"
            className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="figmaUrl" className="block text-sm font-medium text-gray-700 mb-2">
            Figma File URL (Optional)
          </label>
          <input
            type="url"
            id="figmaUrl"
            value={figmaUrl}
            onChange={(e) => setFigmaUrl(e.target.value)}
            placeholder="https://www.figma.com/file/..."
            className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="mb-4">
          <label htmlFor="requirements" className="block text-sm font-medium text-gray-700 mb-2">
            Requirements *
          </label>
          <textarea
            id="requirements"
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="Enter your requirements here...&#10;&#10;Example:&#10;- User should be able to login with email and password&#10;- User should be able to reset password&#10;- User should be able to view their profile"
            rows={15}
            className="w-full px-4 py-3 bg-white text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
          />
        </div>
        <div className="mt-4 flex space-x-4">
          <button
            onClick={handleSaveRequirements}
            disabled={isSaving || !requirements.trim()}
            className="bg-gray-600 text-white px-6 py-2 rounded-md font-medium hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? 'Saving...' : 'Save Requirements'}
          </button>
          <button
            onClick={handleGenerateTestPlan}
            disabled={isGenerating || !requirements.trim()}
            className="bg-blue-600 text-white px-6 py-2 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? 'Generating...' : 'Generate Test Plan'}
          </button>
        </div>
      </div>

      {version.testPlan && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-green-800">
            ✓ Test plan has been generated. <a href={`/projects/${project.id}`} className="underline font-medium">View your project</a> to see the test plan, scenarios, and test cases.
          </p>
        </div>
      )}
    </div>
  )
}
