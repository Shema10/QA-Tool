import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateTestPlan, generateScenarios, generateTestCases } from '@/lib/generators'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { versionId, requirements } = body

    if (!versionId || !requirements) {
      return NextResponse.json(
        { error: 'versionId and requirements are required' },
        { status: 400 }
      )
    }

    // Generate content
    const testPlanContent = generateTestPlan(requirements)
    const scenarios = generateScenarios(requirements)
    const testCases = generateTestCases(scenarios)

    // Save or update requirement input
    await prisma.requirementInput.upsert({
      where: { versionId },
      update: { content: requirements },
      create: { versionId, content: requirements },
    })

    // Save or update test plan
    await prisma.testPlan.upsert({
      where: { versionId },
      update: { content: testPlanContent },
      create: { versionId, content: testPlanContent },
    })

    // Delete existing scenarios and test cases for this version
    await prisma.testCase.deleteMany({ where: { versionId } })
    await prisma.scenario.deleteMany({ where: { versionId } })

    // Create scenarios
    const createdScenarios = await Promise.all(
      scenarios.map((scenario) =>
        prisma.scenario.create({
          data: {
            versionId,
            title: scenario.title,
            description: scenario.description,
            priority: scenario.priority,
          },
        })
      )
    )

    // Create test cases
    await Promise.all(
      testCases.map((testCase, index) =>
        prisma.testCase.create({
          data: {
            versionId,
            scenarioId: createdScenarios[index]?.id,
            title: testCase.title,
            description: testCase.description,
            steps: JSON.stringify(testCase.steps), // Serialize steps array to JSON string
            expected: testCase.expected,
            priority: testCase.priority,
          },
        })
      )
    )

    return NextResponse.json({
      success: true,
      message: 'Content generated successfully',
    })
  } catch (error) {
    console.error('Error generating content:', error)
    return NextResponse.json(
      { error: 'Failed to generate content' },
      { status: 500 }
    )
  }
}
