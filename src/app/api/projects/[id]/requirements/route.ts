import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requirementInputSchema } from '@/lib/schemas'
import { ZodError } from 'zod'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const body = await request.json()
    const data = requirementInputSchema.parse(body)

    // Check if requirement input already exists
    const existing = await prisma.requirementInput.findUnique({
      where: { versionId: data.versionId },
    })

    const requirementInput = existing
      ? await prisma.requirementInput.update({
          where: { versionId: data.versionId },
          data: {
            content: data.content,
            webUrl: data.webUrl || null,
            figmaUrl: data.figmaUrl || null,
          },
        })
      : await prisma.requirementInput.create({
          data: {
            versionId: data.versionId,
            content: data.content,
            webUrl: data.webUrl || null,
            figmaUrl: data.figmaUrl || null,
          },
        })

    return NextResponse.json(requirementInput)
  } catch (error) {
    console.error('Error saving requirements:', error)
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to save requirements', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
