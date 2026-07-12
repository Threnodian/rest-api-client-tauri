// Satu Environment adalah satu set variabel `{{key}}` -> value, misalnya
// environment "Development" punya {{base_url}} = http://localhost:3000,
// sedangkan "Production" punya {{base_url}} = https://api.contoh.com.
//
// `enabled` per variabel berguna untuk menonaktifkan sementara satu variabel
// (misalnya {{api_key}} yang belum diisi) tanpa harus menghapusnya - mirip
// pola yang sama dengan `KeyValuePair` pada header ApiRequest.

export interface EnvironmentVariable {
  key: string
  value: string
  enabled: boolean
}

export interface Environment {
  id: string
  name: string
  variables: EnvironmentVariable[]
  createdAt: number
}

export function createEmptyEnvironment(name: string): Environment {
  return {
    id: crypto.randomUUID(),
    name,
    variables: [],
    createdAt: Date.now(),
  }
}
