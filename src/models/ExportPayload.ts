import { z } from 'zod'

// Skema ini mendefinisikan sekaligus memvalidasi bentuk file JSON export/
// import collection, sesuai contoh di tutorial:
//   { "version": 1, "collections": [], "requests": [], "environments": [] }
//
// Kenapa pakai zod di sini dan bukan validasi manual (if/else)?
// - File import berasal dari LUAR aplikasi (user bisa saja memilih file JSON
//   sembarangan lewat dialog, bukan hasil export aplikasi ini).
// - zod memvalidasi seluruh bentuk data sekaligus (tipe field, field wajib,
//   enum method yang valid, dst) dan memberi pesan error yang jelas kalau
//   ada yang tidak sesuai, jauh lebih aman dibanding asumsi "pasti sesuai
//   shape" lalu meng-crash saat field-nya ternyata tidak ada.

const httpMethodSchema = z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH'])

const keyValuePairSchema = z.object({
  id: z.string(),
  key: z.string(),
  value: z.string(),
  enabled: z.boolean(),
})

const apiRequestSchema = z.object({
  id: z.string(),
  name: z.string(),
  method: httpMethodSchema,
  url: z.string(),
  headers: z.array(keyValuePairSchema),
  body: z.string(),
  collectionId: z.string().nullable(),
  updatedAt: z.number(),
})

const collectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  requestIds: z.array(z.string()),
  createdAt: z.number(),
})

const environmentVariableSchema = z.object({
  key: z.string(),
  value: z.string(),
  enabled: z.boolean(),
})

const environmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  variables: z.array(environmentVariableSchema),
  createdAt: z.number(),
})

export const exportPayloadSchema = z.object({
  version: z.literal(1),
  collections: z.array(collectionSchema),
  requests: z.array(apiRequestSchema),
  environments: z.array(environmentSchema),
})

export type ExportPayload = z.infer<typeof exportPayloadSchema>

export function createExportPayload(
  collections: ExportPayload['collections'],
  requests: ExportPayload['requests'],
  environments: ExportPayload['environments']
): ExportPayload {
  return { version: 1, collections, requests, environments }
}
