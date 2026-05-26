import { z } from 'zod'

import type { HarArchive, HarFileInput, HarUploadResult } from '../../types/models'

const harSchema = z.object({
  log: z.object({
    entries: z.array(
      z.object({
        startedDateTime: z.string(),
        time: z.number().optional(),
        request: z.object({
          method: z.string(),
          url: z.string(),
          headers: z.array(z.object({ name: z.string(), value: z.string() })).optional(),
          cookies: z.array(z.object({ name: z.string(), value: z.string() })).optional(),
          postData: z
            .object({
              mimeType: z.string().optional(),
              text: z.string().optional(),
            })
            .optional(),
        }),
        response: z.object({
          status: z.number().optional(),
          statusText: z.string().optional(),
          headers: z.array(z.object({ name: z.string(), value: z.string() })).optional(),
          cookies: z.array(z.object({ name: z.string(), value: z.string() })).optional(),
          content: z
            .object({
              mimeType: z.string().optional(),
              text: z.string().optional(),
              size: z.number().optional(),
            })
            .optional(),
        }),
      }),
    ),
  }),
})

export function parseHar(content: string, fileName: string, sizeBytes: number): HarUploadResult {
  let payload: unknown

  try {
    payload = JSON.parse(content)
  } catch {
    throw new Error('Invalid JSON file. Please upload a valid HAR export.')
  }

  const archive = harSchema.parse(payload) as HarArchive

  const input: HarFileInput = {
    fileName,
    sizeBytes,
    importedAt: new Date().toISOString(),
    source: 'local-file',
  }

  return {
    input,
    archive,
  }
}
