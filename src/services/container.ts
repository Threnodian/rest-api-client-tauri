import { CollectionRepository } from '../repositories/CollectionRepository'
import { RequestRepository } from '../repositories/RequestRepository'
import { EnvironmentRepository } from '../repositories/EnvironmentRepository'
import { HistoryRepository } from '../repositories/HistoryRepository'

import { EnvironmentService } from './EnvironmentService'
import { HistoryService } from './HistoryService'
import { RequestService } from './RequestService'
import { CollectionService } from './CollectionService'

// "Composition root": satu-satunya tempat di seluruh aplikasi yang membuat
// instance repository & service, lalu merangkainya (dependency injection
// versi manual, tanpa framework DI) sesuai arsitektur yang digambarkan di
// tutorial:
//
//   RestClientPage -> RequestService -> EnvironmentService -> fetch -> HistoryService
//   RestClientPage -> CollectionService -> CollectionRepository / RequestRepository
//
// Komponen React ATAU halaman lain cukup:
//   import { requestService, collectionService } from './services/container'
// tanpa perlu tahu ATAU peduli bagaimana instance-instance ini dibuat dan
// saling terhubung. Kalau nanti ingin, misalnya, mengganti EnvironmentService
// dengan versi lain (mock, untuk testing), cukup ganti di satu file ini saja.
const collectionRepository = new CollectionRepository()
const requestRepository = new RequestRepository()
const environmentRepository = new EnvironmentRepository()
const historyRepository = new HistoryRepository()

export const environmentService = new EnvironmentService(environmentRepository)
export const historyService = new HistoryService(historyRepository)
export const requestService = new RequestService(environmentService, historyService)
export const collectionService = new CollectionService(
  collectionRepository,
  requestRepository,
  environmentRepository
)
