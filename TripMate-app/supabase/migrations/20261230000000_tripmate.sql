begin;

create table public.profil (
  id uuid primary key references auth.users on delete cascade default auth.uid(),
  nama text not null check (char_length(trim(nama)) between 1 and 80),
  peran text not null default 'wisatawan' check (peran in ('wisatawan','guide','admin'))
);

create function public.peran_tripmate() returns text
language sql stable security definer set search_path = ''
as $$ select peran from public.profil where id = (select auth.uid()) $$;
revoke all on function public.peran_tripmate() from public, anon;
grant execute on function public.peran_tripmate() to authenticated;

create function public.buat_profil_tripmate() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profil(id,nama) values
    (new.id,coalesce(nullif(trim(left(new.raw_user_meta_data->>'nama',80)),''),'Wisatawan'));
  return new;
end $$;
revoke all on function public.buat_profil_tripmate() from public, anon, authenticated;
create trigger tripmate_profil_baru after insert on auth.users
for each row execute function public.buat_profil_tripmate();
insert into public.profil(id,nama)
select id,coalesce(nullif(trim(left(raw_user_meta_data->>'nama',80)),''),'Wisatawan') from auth.users;

create table public.kategori (id uuid primary key default gen_random_uuid(), nama text not null unique check (trim(nama) <> ''));
create table public.wilayah (id uuid primary key default gen_random_uuid(), nama text not null unique check (trim(nama) <> ''));
create table public.destinasi (
  id uuid primary key default gen_random_uuid(),
  kategori_id uuid not null references public.kategori,
  wilayah_id uuid not null references public.wilayah,
  nama text not null unique check (char_length(trim(nama)) between 1 and 120),
  deskripsi text not null default '',
  jam text not null default '',
  harga integer not null default 0 check (harga >= 0),
  gambar text check (gambar ~ '^[a-f0-9]{12}\.webp$'),
  aktif boolean not null default true
);
create table public.preferensi (
  pengguna_id uuid primary key references public.profil on delete cascade default auth.uid(),
  anggaran integer not null default 500000 check (anggaran >= 0),
  durasi integer not null default 2 check (durasi between 1 and 30),
  wilayah_id uuid references public.wilayah on delete set null,
  kategori_ids uuid[] not null default '{}'
);
create table public.favorit (
  pengguna_id uuid not null references public.profil on delete cascade default auth.uid(),
  destinasi_id uuid not null references public.destinasi on delete cascade,
  primary key(pengguna_id,destinasi_id)
);
create table public.perjalanan (
  id uuid primary key default gen_random_uuid(),
  pengguna_id uuid not null references public.profil on delete cascade default auth.uid(),
  nama text not null check (char_length(trim(nama)) between 1 and 120),
  mulai date not null,
  selesai date not null check (selesai - mulai between 0 and 29),
  anggaran integer not null check (anggaran >= 0),
  wilayah_id uuid references public.wilayah on delete set null,
  kategori_ids uuid[] not null default '{}',
  tipe text not null default 'self' check (tipe in ('self','guided')),
  status text not null default 'draft' check (status in ('draft','direncanakan','selesai')),
  dibuat timestamptz not null default now()
);
create table public.itinerary (
  perjalanan_id uuid not null references public.perjalanan on delete cascade,
  destinasi_id uuid not null references public.destinasi,
  urutan integer not null check (urutan >= 0),
  check_in timestamptz,
  primary key(perjalanan_id,destinasi_id),
  unique(perjalanan_id,urutan)
);
create table public.pengeluaran (
  id uuid primary key default gen_random_uuid(),
  perjalanan_id uuid not null references public.perjalanan on delete cascade,
  nama text not null check (char_length(trim(nama)) between 1 and 120),
  jumlah integer not null check (jumlah > 0)
);
create table public.tour_guide (
  id uuid primary key references public.profil on delete cascade,
  nama text not null check (char_length(trim(nama)) between 1 and 80),
  tersedia boolean not null default true
);
create table public.penugasan_guide (
  id uuid primary key default gen_random_uuid(),
  perjalanan_id uuid not null unique references public.perjalanan on delete cascade,
  guide_id uuid not null references public.tour_guide,
  status text not null default 'ditugaskan' check (status in ('ditugaskan','diterima','ditolak','berjalan','selesai'))
);
create table public.pembayaran (
  id uuid primary key default gen_random_uuid(),
  perjalanan_id uuid not null unique references public.perjalanan on delete cascade,
  metode text not null check (metode in ('bank','qris','dompet')),
  premium boolean not null default false,
  jumlah integer generated always as (300000 + case when premium then 15000 else 0 end) stored,
  status text not null default 'menunggu_bukti' check (status in ('menunggu_bukti','menunggu_verifikasi','lunas','ditolak','kedaluwarsa','refund_diminta','dikembalikan')),
  bukti_simulasi boolean not null default false,
  dibuat timestamptz not null default now(),
  diperbarui timestamptz not null default now()
);
create table public.pencairan (
  id uuid primary key default gen_random_uuid(),
  penugasan_id uuid not null unique references public.penugasan_guide,
  jumlah integer generated always as (250000) stored,
  dibuat timestamptz not null default now()
);
create table public.ulasan_destinasi (
  id uuid primary key default gen_random_uuid(),
  pengguna_id uuid not null references public.profil on delete cascade default auth.uid(),
  destinasi_id uuid not null references public.destinasi on delete cascade,
  penulis text not null default 'Wisatawan' check (char_length(penulis) between 1 and 80),
  rating integer not null check (rating between 1 and 5),
  komentar text not null default '' check (char_length(komentar) <= 2000),
  tampil boolean not null default true,
  dibuat timestamptz not null default now(),
  unique(pengguna_id,destinasi_id)
);
create table public.pesan_bantuan (
  id uuid primary key default gen_random_uuid(),
  pengguna_id uuid not null references public.profil on delete cascade default auth.uid(),
  subjek text not null check (char_length(trim(subjek)) between 1 and 120),
  isi text not null check (char_length(trim(isi)) between 1 and 3000),
  balasan text check (char_length(balasan) <= 3000),
  selesai boolean not null default false,
  dibuat timestamptz not null default now()
);

create function public.nama_penulis_tripmate() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.penulis := coalesce((select nama from public.profil where id=(select auth.uid())),'Wisatawan');
  return new;
end $$;
revoke all on function public.nama_penulis_tripmate() from public,anon,authenticated;
create trigger tripmate_nama_penulis before insert on public.ulasan_destinasi
for each row execute function public.nama_penulis_tripmate();

create index tripmate_perjalanan_pemilik on public.perjalanan(pengguna_id,dibuat desc);
create index tripmate_penugasan_guide on public.penugasan_guide(guide_id);
create index tripmate_ulasan_destinasi on public.ulasan_destinasi(destinasi_id,tampil);
create index tripmate_pesan_pengguna on public.pesan_bantuan(pengguna_id,dibuat desc);

do $$ declare t text; begin
  foreach t in array array['profil','kategori','wilayah','destinasi','preferensi','favorit','perjalanan','itinerary','pengeluaran','tour_guide','penugasan_guide','pembayaran','pencairan','ulasan_destinasi','pesan_bantuan'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on table public.%I from public, anon, authenticated',t);
  end loop;
end $$;

grant select on public.kategori,public.wilayah,public.destinasi,public.tour_guide to anon,authenticated;
grant select(id,destinasi_id,penulis,rating,komentar,tampil,dibuat) on public.ulasan_destinasi to anon,authenticated;
grant select on public.profil,public.preferensi,public.favorit,public.perjalanan,public.itinerary,public.pengeluaran,public.penugasan_guide,public.pembayaran,public.pencairan,public.pesan_bantuan to authenticated;
grant update(nama) on public.profil to authenticated;
grant insert(nama), update(nama) on public.kategori,public.wilayah to authenticated;
grant insert(kategori_id,wilayah_id,nama,deskripsi,jam,harga,gambar,aktif), update(kategori_id,wilayah_id,nama,deskripsi,jam,harga,gambar,aktif) on public.destinasi to authenticated;
grant insert(pengguna_id,anggaran,durasi,wilayah_id,kategori_ids), update(anggaran,durasi,wilayah_id,kategori_ids) on public.preferensi to authenticated;
grant insert(destinasi_id),delete on public.favorit to authenticated;
grant insert(nama,mulai,selesai,anggaran,wilayah_id,kategori_ids), update(nama,mulai,selesai,anggaran,wilayah_id,kategori_ids) on public.perjalanan to authenticated;
grant insert(perjalanan_id,destinasi_id,urutan),update(check_in),delete on public.itinerary to authenticated;
grant insert(perjalanan_id,nama,jumlah) on public.pengeluaran to authenticated;
grant insert(id,nama,tersedia), update(nama,tersedia) on public.tour_guide to authenticated;
grant insert(destinasi_id,rating,komentar), update(tampil) on public.ulasan_destinasi to authenticated;
grant insert(subjek,isi),update(balasan,selesai) on public.pesan_bantuan to authenticated;

create policy profil_baca on public.profil for select to authenticated using (id = (select auth.uid()) or (select public.peran_tripmate()) = 'admin');
create policy profil_ubah on public.profil for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy kategori_baca on public.kategori for select using (true);
create policy wilayah_baca on public.wilayah for select using (true);
create policy destinasi_baca_aktif on public.destinasi for select using (aktif);
create policy destinasi_baca_admin on public.destinasi for select to authenticated using ((select public.peran_tripmate()) = 'admin');
create policy guide_baca on public.tour_guide for select using (true);
do $$ declare t text; begin
  foreach t in array array['kategori','wilayah','destinasi','tour_guide'] loop
    execute format('create policy tambah_admin on public.%I for insert to authenticated with check ((select public.peran_tripmate()) = ''admin'')',t);
    execute format('create policy ubah_admin on public.%I for update to authenticated using ((select public.peran_tripmate()) = ''admin'') with check ((select public.peran_tripmate()) = ''admin'')',t);
  end loop;
end $$;
create policy preferensi_pemilik on public.preferensi for all to authenticated using (pengguna_id = (select auth.uid())) with check (pengguna_id = (select auth.uid()));
create policy favorit_pemilik on public.favorit for all to authenticated using (pengguna_id = (select auth.uid())) with check (pengguna_id = (select auth.uid()));
create policy perjalanan_baca on public.perjalanan for select to authenticated using (
  pengguna_id = (select auth.uid()) or (select public.peran_tripmate()) = 'admin' or
  exists (select 1 from public.penugasan_guide a where a.perjalanan_id = perjalanan.id and a.guide_id = (select auth.uid()) and (select public.peran_tripmate()) = 'guide')
);
create policy perjalanan_tambah on public.perjalanan for insert to authenticated with check (pengguna_id = (select auth.uid()) and status = 'draft');
create policy perjalanan_ubah_draft on public.perjalanan for update to authenticated using (pengguna_id = (select auth.uid()) and status = 'draft') with check (pengguna_id = (select auth.uid()) and status = 'draft');
create policy itinerary_baca on public.itinerary for select to authenticated using (exists (select 1 from public.perjalanan p where p.id = perjalanan_id));
create policy itinerary_tambah on public.itinerary for insert to authenticated with check (exists (select 1 from public.perjalanan p where p.id = perjalanan_id and p.pengguna_id = (select auth.uid()) and p.status = 'draft'));
create policy itinerary_hapus on public.itinerary for delete to authenticated using (exists (select 1 from public.perjalanan p where p.id = perjalanan_id and p.pengguna_id = (select auth.uid()) and p.status = 'draft'));
create policy itinerary_check_in on public.itinerary for update to authenticated using (exists (select 1 from public.perjalanan p where p.id = perjalanan_id and p.pengguna_id = (select auth.uid()) and p.tipe = 'self' and p.status = 'direncanakan')) with check (exists (select 1 from public.perjalanan p where p.id = perjalanan_id and p.pengguna_id = (select auth.uid()) and p.tipe = 'self' and p.status = 'direncanakan'));
create policy pengeluaran_baca on public.pengeluaran for select to authenticated using (exists (select 1 from public.perjalanan p where p.id = perjalanan_id and p.pengguna_id = (select auth.uid())));
create policy pengeluaran_tambah on public.pengeluaran for insert to authenticated with check (exists (select 1 from public.perjalanan p where p.id = perjalanan_id and p.pengguna_id = (select auth.uid()) and p.tipe = 'self' and p.status = 'direncanakan'));
create policy penugasan_baca on public.penugasan_guide for select to authenticated using ((select public.peran_tripmate()) = 'admin' or (guide_id = (select auth.uid()) and (select public.peran_tripmate()) = 'guide'));
create policy pembayaran_baca on public.pembayaran for select to authenticated using (
  (select public.peran_tripmate()) = 'admin' or exists (select 1 from public.perjalanan p where p.id = perjalanan_id and p.pengguna_id = (select auth.uid()))
);
create policy pencairan_baca on public.pencairan for select to authenticated using (
  (select public.peran_tripmate()) = 'admin' or exists (select 1 from public.penugasan_guide a where a.id = penugasan_id and a.guide_id = (select auth.uid()))
);
create policy ulasan_baca_publik on public.ulasan_destinasi for select using (tampil);
create policy ulasan_baca_privat on public.ulasan_destinasi for select to authenticated using (pengguna_id = (select auth.uid()) or (select public.peran_tripmate()) = 'admin');
create policy ulasan_tambah on public.ulasan_destinasi for insert to authenticated with check (
  pengguna_id = (select auth.uid()) and tampil and exists (
    select 1 from public.itinerary i join public.perjalanan p on p.id = i.perjalanan_id
    where i.destinasi_id = ulasan_destinasi.destinasi_id and p.pengguna_id = (select auth.uid()) and p.status = 'selesai'
  )
);
create policy ulasan_moderasi on public.ulasan_destinasi for update to authenticated using ((select public.peran_tripmate()) = 'admin') with check ((select public.peran_tripmate()) = 'admin');
create policy pesan_baca on public.pesan_bantuan for select to authenticated using (pengguna_id = (select auth.uid()) or (select public.peran_tripmate()) = 'admin');
create policy pesan_tambah on public.pesan_bantuan for insert to authenticated with check (pengguna_id = (select auth.uid()));
create policy pesan_balasan on public.pesan_bantuan for update to authenticated using ((select public.peran_tripmate()) = 'admin') with check ((select public.peran_tripmate()) = 'admin');

create function public.simpan_itinerary(p_id uuid,p_nama text,p_mulai date,p_selesai date,p_anggaran integer,p_wilayah uuid,p_kategori uuid[],p_destinasi uuid[]) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare v_id uuid;
begin
  if p_id is null then
    insert into public.perjalanan(nama,mulai,selesai,anggaran,wilayah_id,kategori_ids)
    values (p_nama,p_mulai,p_selesai,p_anggaran,p_wilayah,p_kategori) returning id into v_id;
  else
    update public.perjalanan set nama=p_nama,mulai=p_mulai,selesai=p_selesai,anggaran=p_anggaran,wilayah_id=p_wilayah,kategori_ids=p_kategori where id=p_id returning id into v_id;
    if v_id is null then raise exception 'Perjalanan tidak dapat diubah'; end if;
  end if;
  delete from public.itinerary where perjalanan_id=v_id;
  insert into public.itinerary(perjalanan_id,destinasi_id,urutan)
    select v_id,d.id,d.urutan::int from unnest(p_destinasi) with ordinality d(id,urutan)
    join public.destinasi t on t.id=d.id and t.aktif;
  return v_id;
end $$;

create function public.ubah_perjalanan(p_id uuid,p_aksi text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.perjalanan set status=case when p_aksi='mulai' then 'direncanakan' else 'selesai' end
  where id=p_id and pengguna_id=(select auth.uid()) and tipe='self'
  and ((p_aksi='mulai' and status='draft' and not exists (select 1 from public.pembayaran b where b.perjalanan_id=p_id))
    or (p_aksi='selesai' and status='direncanakan'));
  if not found then raise exception 'Perubahan perjalanan tidak diizinkan'; end if;
end $$;

create function public.mulai_pembayaran(p_id uuid,p_metode text,p_premium boolean) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  update public.perjalanan set tipe='guided' where id=p_id and pengguna_id=(select auth.uid()) and status='draft';
  if not found then raise exception 'Perjalanan tidak tersedia'; end if;
  insert into public.pembayaran(perjalanan_id,metode,premium) values (p_id,p_metode,p_premium)
  on conflict(perjalanan_id) do update set metode=excluded.metode,premium=excluded.premium
  where pembayaran.status='menunggu_bukti' returning id into v_id;
  if v_id is null then raise exception 'Pembayaran sudah diproses'; end if;
  return v_id;
end $$;

create function public.proses_pembayaran(p_id uuid,p_aksi text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_trip uuid; v_status text; v_admin boolean := coalesce(public.peran_tripmate()='admin',false);
begin
  -- Lock trip before payment so checkout and refund serialize in the same order.
  select p.id into v_trip from public.perjalanan p join public.pembayaran b on b.perjalanan_id=p.id
  where b.id=p_id and (v_admin or p.pengguna_id=(select auth.uid())) for update of p;
  if v_trip is null then raise exception 'Pembayaran tidak tersedia'; end if;
  if p_aksi in ('bukti','refund') and not exists (select 1 from public.perjalanan where id=v_trip and pengguna_id=(select auth.uid())) then
    raise exception 'Tindakan hanya untuk pemilik perjalanan';
  end if;
  update public.pembayaran b
  set status=case p_aksi when 'bukti' then 'menunggu_verifikasi' when 'setujui' then 'lunas' when 'tolak' then 'ditolak'
       when 'kedaluwarsa' then 'kedaluwarsa' when 'refund' then 'refund_diminta' else 'dikembalikan' end,
      bukti_simulasi=(b.bukti_simulasi or p_aksi='bukti'), diperbarui=now()
  where b.id=p_id and (
    (p_aksi='bukti' and b.status in ('menunggu_bukti','ditolak')) or
    (p_aksi='refund' and b.status='lunas' and not exists (select 1 from public.penugasan_guide a where a.perjalanan_id=v_trip)) or
    (v_admin and ((p_aksi in ('setujui','tolak') and b.status='menunggu_verifikasi')
      or (p_aksi='kedaluwarsa' and b.status in ('menunggu_bukti','menunggu_verifikasi','ditolak'))
      or (p_aksi='refund_selesai' and b.status='refund_diminta')))
  ) returning status into v_status;
  if v_status is null then raise exception 'Perubahan status tidak diizinkan'; end if;
  if v_status='lunas' then update public.perjalanan set status='direncanakan' where id=v_trip; end if;
end $$;

create function public.tugaskan_guide(p_id uuid,p_guide uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.peran_tripmate() is distinct from 'admin' then raise exception 'Akses admin diperlukan'; end if;
  perform id from public.perjalanan where id=p_id and tipe='guided' and status='direncanakan' for update;
  if not found then raise exception 'Perjalanan tidak tersedia'; end if;
  insert into public.penugasan_guide(perjalanan_id,guide_id)
  select p_id,g.id from public.tour_guide g join public.profil u on u.id=g.id
  where g.id=p_guide and g.tersedia and u.peran='guide'
    and exists (select 1 from public.pembayaran b where b.perjalanan_id=p_id and b.status='lunas')
  on conflict(perjalanan_id) do update set guide_id=excluded.guide_id,status='ditugaskan'
    where penugasan_guide.status='ditolak';
  if not found then raise exception 'Penugasan tidak tersedia'; end if;
end $$;

create function public.proses_penugasan(p_id uuid,p_status text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_trip uuid;
begin
  update public.penugasan_guide set status=p_status
  where id=p_id and guide_id=(select auth.uid()) and public.peran_tripmate()='guide'
    and ((status='ditugaskan' and p_status in ('diterima','ditolak')) or (status='diterima' and p_status='berjalan') or (status='berjalan' and p_status='selesai'))
  returning perjalanan_id into v_trip;
  if v_trip is null then raise exception 'Perubahan penugasan tidak diizinkan'; end if;
  if p_status='selesai' then update public.perjalanan set status='selesai' where id=v_trip; end if;
end $$;

create function public.cairkan_simulasi(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.peran_tripmate() is distinct from 'admin' then raise exception 'Akses admin diperlukan'; end if;
  insert into public.pencairan(penugasan_id)
  select a.id from public.penugasan_guide a join public.pembayaran b on b.perjalanan_id=a.perjalanan_id
  where a.id=p_id and a.status='selesai' and b.status='lunas' on conflict do nothing;
  if not found then raise exception 'Pencairan tidak tersedia atau sudah tercatat'; end if;
end $$;

revoke all on function public.simpan_itinerary(uuid,text,date,date,integer,uuid,uuid[],uuid[]), public.ubah_perjalanan(uuid,text),
  public.mulai_pembayaran(uuid,text,boolean), public.proses_pembayaran(uuid,text), public.tugaskan_guide(uuid,uuid), public.proses_penugasan(uuid,text), public.cairkan_simulasi(uuid) from public,anon;
grant execute on function public.simpan_itinerary(uuid,text,date,date,integer,uuid,uuid[],uuid[]), public.ubah_perjalanan(uuid,text),
  public.mulai_pembayaran(uuid,text,boolean), public.proses_pembayaran(uuid,text), public.tugaskan_guide(uuid,uuid), public.proses_penugasan(uuid,text), public.cairkan_simulasi(uuid) to authenticated;

insert into public.kategori(nama) values ('Sejarah & Budaya'),('Belanja & Batik'),('Kuliner'),('Taman & Rekreasi'),('Musik');
insert into public.wilayah(nama) values ('Pasar Kliwon'),('Banjarsari'),('Laweyan'),('Jebres');
insert into public.destinasi(nama,kategori_id,wilayah_id,harga,jam,gambar,deskripsi)
select d.nama,k.id,w.id,d.harga,d.jam,d.gambar,d.deskripsi from (values
 ('Keraton Surakarta Hadiningrat','Sejarah & Budaya','Pasar Kliwon',15000,'09:00–14:00','9f3a87e5bd49.webp','Jelajahi kompleks keraton dan koleksi bersejarah Kesunanan Surakarta.'),
 ('Pura Mangkunegaran','Sejarah & Budaya','Banjarsari',20000,'08:30–14:30','aa1d6b323f61.webp','Kunjungi kompleks istana Mangkunegaran dan kenali arsitektur Jawa.'),
 ('Kampung Batik Laweyan','Belanja & Batik','Laweyan',0,'09:00–17:00','748b6d7eda8c.webp','Telusuri gang bersejarah Laweyan dan lihat proses pembuatan batik.'),
 ('Pasar Gede Hardjonagoro','Kuliner','Jebres',25000,'06:00–16:00','414808afe081.webp','Cicipi kuliner Solo dan jelajahi kios di pasar bersejarah ini.'),
 ('Taman Balekambang','Taman & Rekreasi','Banjarsari',5000,'07:00–17:00','27c4959c2d42.webp','Nikmati suasana taman kota bersama keluarga.'),
 ('Lokananta Bloc','Musik','Laweyan',25000,'10:00–21:00','a63bd9cb21ee.webp','Kenali sejarah musik Indonesia di kompleks studio rekaman Lokananta.')
) as d(nama,kategori,wilayah,harga,jam,gambar,deskripsi)
join public.kategori k on k.nama=d.kategori join public.wilayah w on w.nama=d.wilayah;

commit;
