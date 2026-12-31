import { createClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from './supabase-info'

export const db = createClient(`https://${projectId}.supabase.co`, publicAnonKey)

type Named = { id: string; nama: string }
export type Destination = Named & { kategori_id: string; wilayah_id: string; harga: number; jam: string; deskripsi: string; gambar: string | null; aktif: boolean }
export type Profile = Named & { peran: 'wisatawan' | 'guide' | 'admin' }
export type Preference = { pengguna_id: string; anggaran: number; durasi: number; wilayah_id: string | null; kategori_ids: string[] }
export type Trip = Named & { pengguna_id: string; mulai: string; selesai: string; anggaran: number; wilayah_id: string | null; kategori_ids: string[]; tipe: 'self' | 'guided'; status: string; dibuat: string }
export type Stop = { perjalanan_id: string; destinasi_id: string; urutan: number; check_in: string | null }
export type Expense = Named & { perjalanan_id: string; jumlah: number }
export type Payment = { id: string; perjalanan_id: string; metode: string; premium: boolean; jumlah: number; status: string; bukti_simulasi: boolean; diperbarui: string }
export type Review = { id: string; destinasi_id: string; penulis: string; rating: number; komentar: string; tampil: boolean; dibuat: string }
export type Ticket = { id: string; subjek: string; isi: string; balasan: string | null; selesai: boolean }
export type Guide = Named & { tersedia: boolean }
export type Assignment = { id: string; perjalanan_id: string; guide_id: string; status: string }
export type Payout = { id: string; penugasan_id: string; jumlah: number }

type Rows = {
  profil: Profile; kategori: Named; wilayah: Named; destinasi: Destination; preferensi: Preference;
  favorit: { destinasi_id: string }; perjalanan: Trip; itinerary: Stop; pengeluaran: Expense;
  pembayaran: Payment; ulasan_destinasi: Review; pesan_bantuan: Ticket; tour_guide: Guide;
  penugasan_guide: Assignment; pencairan: Payout;
}
export type Data = { [K in keyof Rows]: Rows[K][] }
export const emptyData: Data = {
  profil: [], kategori: [], wilayah: [], destinasi: [], preferensi: [], favorit: [], perjalanan: [],
  itinerary: [], pengeluaran: [], pembayaran: [], ulasan_destinasi: [], pesan_bantuan: [],
  tour_guide: [], penugasan_guide: [], pencairan: [],
}
type Table = keyof Rows
const orderKey: Partial<Record<Table, string>> = { preferensi: 'pengguna_id', favorit: 'destinasi_id', itinerary: 'perjalanan_id' }
export async function rows<K extends Table>(table: K, filter?: [string, string]): Promise<Rows[K][]> {
  const list: Rows[K][] = []
  for (let start = 0; ; start += 200) {
    const columns = table === 'ulasan_destinasi' ? 'id,destinasi_id,penulis,rating,komentar,tampil,dibuat' : '*'
    let query = db.from(table).select(columns)
    if (filter) query = query.eq(...filter)
    query = query.order(orderKey[table] ?? 'id')
    if (table === 'itinerary') query = query.order('urutan')
    const { data, error } = await query.range(start, start + 199)
    if (error) throw new Error(error.message)
    list.push(...(data as unknown as Rows[K][]))
    if (data.length < 200) return list
  }
}

export async function checked<T extends { error: { message: string } | null }>(result: PromiseLike<T>): Promise<T extends { data: infer D } ? D : undefined> {
  const response = await result
  if (response.error) throw new Error(response.error.message)
  return ('data' in response ? response.data : undefined) as T extends { data: infer D } ? D : undefined
}
