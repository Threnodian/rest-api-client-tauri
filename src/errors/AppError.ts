// AppError adalah base class untuk SEMUA error yang sengaja dilempar oleh
// aplikasi ini (bukan error tak terduga dari bug). Ini adalah tempat 3 dari 4
// prinsip OOP yang paling terlihat di proyek ini:
//
// - Abstraction : method `toUserMessage()` dideklarasikan abstrak di sini.
//   Kode yang MENANGKAP error (misalnya komponen UI) tidak perlu tahu jenis
//   error apa yang terjadi - cukup panggil `error.toUserMessage()` dan
//   dapatkan pesan yang sudah pantas ditampilkan ke user.
// - Inheritance : ValidationError, NetworkError, dan StorageError semuanya
//   mewarisi AppError, sehingga otomatis punya `.name`, `.code`, dan bisa
//   dicek dengan `instanceof AppError` di satu tempat.
// - Polymorphism : setiap subclass mengimplementasikan `toUserMessage()`
//   dengan caranya sendiri (lihat NetworkError yang membedakan pesan
//   timeout vs gagal konek). Pemanggilnya tetap memanggil method yang sama.
//
// Catatan implementasi: class ini sengaja TIDAK memakai constructor
// parameter properties (`constructor(private x: T)`), karena tsconfig
// proyek ini mengaktifkan `erasableSyntaxOnly` (lihat tsconfig.app.json).
// Opsi itu melarang sintaks TypeScript yang butuh transformasi kode (bukan
// sekadar dihapus), dan parameter properties termasuk salah satunya. Semua
// class di proyek ini karena itu mendeklarasikan field secara eksplisit lalu
// mengisinya di dalam constructor.
export abstract class AppError extends Error {
  abstract readonly code: string

  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = this.constructor.name
  }

  /** Pesan yang aman & jelas untuk ditampilkan langsung ke user di UI. */
  abstract toUserMessage(): string
}
