'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import type { Project, Version, RequirementInput, TestPlan, Scenario, TestCase } from '@prisma/client'

// Format date and time consistently to avoid hydration errors
function formatDateTime(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hours = String(d.getHours()).padStart(2, '0')
  const minutes = String(d.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

type ProjectWithVersions = Project & {
  versions: (Version & {
    requirementInput: RequirementInput | null
    testPlan: TestPlan | null
    scenarios: Scenario[]
    testCases: TestCase[]
  })[]
}

export default function ProjectDetails({ project }: { project: ProjectWithVersions }) {
  const router = useRouter()
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    project.versions[0]?.id || null
  )
  const selectedVersion = project.versions.find(v => v.id === selectedVersionId)
  const [requirements, setRequirements] = useState(
    selectedVersion?.requirementInput?.content || ''
  )
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeTab, setActiveTab] = useState<'plan' | 'scenarios' | 'cases'>('plan')

  // Update requirements when version changes
  useEffect(() => {
    if (selectedVersion?.requirementInput?.content) {
      setRequirements(selectedVersion.requirementInput.content)
    } else {
      setRequirements('')
    }
  }, [selectedVersionId, selectedVersion?.requirementInput?.content])

  async function handleCreateVersion() {
    const versionNumber = `v${project.versions.length + 1}`
    try {
      const response = await fetch(`/api/projects/${project.id}/versions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ versionNumber }),
      })
      if (!response.ok) throw new Error('Failed to create version')
      const version = await response.json()
      setSelectedVersionId(version.id)
      router.refresh()
    } catch (error) {
      console.error('Error creating version:', error)
      alert('Failed to create version')
    }
  }

  async function handleSaveRequirements() {
    if (!selectedVersionId || !requirements.trim()) return

    try {
      const response = await fetch(`/api/projects/${project.id}/requirements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          versionId: selectedVersionId,
          content: requirements,
        }),
      })
      if (!response.ok) throw new Error('Failed to save requirements')
      router.refresh()
      alert('Requirements saved successfully!')
    } catch (error) {
      console.error('Error saving requirements:', error)
      alert('Failed to save requirements')
    }
  }

  async function handleGenerate() {
    if (!selectedVersionId || !requirements.trim()) {
      alert('Please enter requirements first')
      return
    }

    setIsGenerating(true)
    try {
      const response = await fetch(`/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          versionId: selectedVersionId,
          requirements,
        }),
      })
      if (!response.ok) throw new Error('Failed to generate content')
      router.refresh()
      alert('Test plan, scenarios, and test cases generated successfully!')
    } catch (error) {
      console.error('Error generating content:', error)
      alert('Failed to generate content')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{project.name}</h1>
        {project.description && (
          <p className="text-gray-600">{project.description}</p>
        )}
      </div>

      <div className="bg-white rounded-lg shadow mb-6 p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Versions</h2>
          <button
            onClick={handleCreateVersion}
            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700"
          >
            New Version
          </button>
        </div>
        <div className="flex space-x-2">
          {project.versions.map((version) => (
            <button
              key={version.id}
              onClick={() => setSelectedVersionId(version.id)}
              className={`px-4 py-2 rounded-md text-sm font-medium ${
                selectedVersionId === version.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              {version.versionNumber}
            </button>
          ))}
        </div>
      </div>

      {selectedVersion && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Requirements</h2>
            {(selectedVersion.requirementInput?.webUrl || selectedVersion.requirementInput?.figmaUrl) && (
              <div className="mb-4 space-y-2">
                {selectedVersion.requirementInput.webUrl && (
                  <div>
                    <span className="text-sm font-medium text-gray-700">Web URL: </span>
                    <a
                      href={selectedVersion.requirementInput.webUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {selectedVersion.requirementInput.webUrl}
                    </a>
                  </div>
                )}
                {selectedVersion.requirementInput.figmaUrl && (
                  <div>
                    <span className="text-sm font-medium text-gray-700">Figma URL: </span>
                    <a
                      href={selectedVersion.requirementInput.figmaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:underline"
                    >
                      {selectedVersion.requirementInput.figmaUrl}
                    </a>
                  </div>
                )}
              </div>
            )}
            <textarea
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Paste your requirements here..."
              rows={10}
              className="w-full px-3 py-2 bg-white text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            />
            <div className="mt-4 flex items-center space-x-4">
              <button
                onClick={handleSaveRequirements}
                className="bg-gray-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-700"
              >
                Save Requirements
              </button>
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !requirements.trim()}
                className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating ? 'Generating...' : 'Generate Test Plan & Cases'}
              </button>
              {selectedVersion?.requirementInput && (
                <span className="text-sm text-gray-500">
                  Last saved: {formatDateTime(selectedVersion.requirementInput.updatedAt)}
                </span>
              )}
            </div>
          </div>

          {selectedVersion.testPlan && (
            <div className="bg-white rounded-lg shadow">
              <div className="border-b border-gray-200">
                <div className="flex">
                  <button
                    onClick={() => setActiveTab('plan')}
                    className={`px-6 py-3 font-medium ${
                      activeTab === 'plan'
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Test Plan
                  </button>
                  <button
                    onClick={() => setActiveTab('scenarios')}
                    className={`px-6 py-3 font-medium ${
                      activeTab === 'scenarios'
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Scenarios ({selectedVersion.scenarios.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('cases')}
                    className={`px-6 py-3 font-medium ${
                      activeTab === 'cases'
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Test Cases ({selectedVersion.testCases.length})
                  </button>
                </div>
              </div>
              <div className="p-6">
                {activeTab === 'plan' && (
                  <div className="prose max-w-none">
                    <pre className="whitespace-pre-wrap font-sans text-sm bg-gray-50 p-4 rounded">
                      {selectedVersion.testPlan.content}
                    </pre>
                  </div>
                )}
                {activeTab === 'scenarios' && (
                  <div className="space-y-4">
                    {selectedVersion.scenarios.map((scenario) => (
                      <div key={scenario.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold text-lg">{scenario.title}</h3>
                          {scenario.priority && (
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              scenario.priority === 'High' ? 'bg-red-100 text-red-800' :
                              scenario.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {scenario.priority}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-600 whitespace-pre-wrap">{scenario.description}</p>
                      </div>
                    ))}
                  </div>
                )}
                {activeTab === 'cases' && (
                  <div className="space-y-4">
                    {selectedVersion.testCases.map((testCase) => {
                      const steps = JSON.parse(testCase.steps || '[]')
                      return (
                        <div key={testCase.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-semibold text-lg">{testCase.title}</h3>
                            {testCase.priority && (
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                testCase.priority === 'High' ? 'bg-red-100 text-red-800' :
                                testCase.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {testCase.priority}
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 mb-3 whitespace-pre-wrap">{testCase.description}</p>
                          <div className="mb-3">
                            <h4 className="font-medium mb-1">Test Steps:</h4>
                            <ol className="list-decimal list-inside space-y-1 text-gray-700">
                              {steps.map((step: string, idx: number) => (
                                <li key={idx}>{step}</li>
                              ))}
                            </ol>
                          </div>
                          <div>
                            <h4 className="font-medium mb-1">Expected Result:</h4>
                            <p className="text-gray-700">{testCase.expected}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
