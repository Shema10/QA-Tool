import { z } from 'zod'

export const createProjectSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  description: z.string().optional(),
})

export const createVersionSchema = z.object({
  projectId: z.string(),
  versionNumber: z.string().min(1, 'Version number is required'),
})

export const requirementInputSchema = z.object({
  versionId: z.string(),
  content: z.string().min(1, 'Requirements content is required'),
  webUrl: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val || val === '') return true
        try {
          new URL(val)
          return true
        } catch {
          return false
        }
      },
      { message: 'Please enter a valid URL' }
    )
    .transform((val) => (val && val.trim() !== '' ? val.trim() : undefined)),
  figmaUrl: z
    .string()
    .optional()
    .refine(
      (val) => {
        if (!val || val === '') return true
        try {
          new URL(val)
          return true
        } catch {
          return false
        }
      },
      { message: 'Please enter a valid Figma URL' }
    )
    .transform((val) => (val && val.trim() !== '' ? val.trim() : undefined)),
})

export const testPlanUpdateSchema = z.object({
  versionId: z.string(),
  content: z.string(),
})

export const scenarioSchema = z.object({
  versionId: z.string(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  priority: z.enum(['High', 'Medium', 'Low']).optional(),
})

export const testCaseSchema = z.object({
  versionId: z.string(),
  scenarioId: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  steps: z.string(),
  expected: z.string().min(1, 'Expected result is required'),
  priority: z.enum(['High', 'Medium', 'Low']).optional(),
})
