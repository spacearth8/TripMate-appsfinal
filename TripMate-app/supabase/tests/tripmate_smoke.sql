begin;

insert into auth.users(id,email,raw_user_meta_data) values
 ('f0000000-0000-0000-0000-000000000001','tripmate-alpha@example.invalid','{"nama":"Alpha","peran":"admin"}'),
 ('f0000000-0000-0000-0000-000000000002','tripmate-beta@example.invalid','{"nama":"Beta"}'),
 ('f0000000-0000-0000-0000-000000000003','tripmate-admin@example.invalid','{"nama":"Admin"}'),
 ('f0000000-0000-0000-0000-000000000004','tripmate-guide@example.invalid','{"nama":"Guide"}');
update public.profil set peran='admin' where id='f0000000-0000-0000-0000-000000000003';
update public.profil set peran='guide' where id='f0000000-0000-0000-0000-000000000004';

set local role anon;
do $$ begin
  if not exists(select 1 from public.destinasi where nama='Pura Mangkunegaran') then raise exception 'Public catalog missing'; end if;
  begin
    perform id from public.pesan_bantuan;
    raise exception 'Anonymous support access';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','f0000000-0000-0000-0000-000000000001',true);
do $$ declare t uuid; p uuid; d uuid; begin
  if public.peran_tripmate() <> 'wisatawan' then raise exception 'User metadata elevated role'; end if;
  begin
    update public.profil set peran='admin' where id=auth.uid();
    raise exception 'User elevated own role';
  exception when insufficient_privilege then null; end;

  select id into d from public.destinasi where nama='Pura Mangkunegaran';
  insert into public.favorit(destinasi_id) values(d);
  insert into public.preferensi(anggaran) values(450000);
  insert into public.pesan_bantuan(subjek,isi) values('TripMate test ticket','Test message');
  begin
    insert into public.ulasan_destinasi(destinasi_id,rating) values(d,5);
    raise exception 'Traveler reviewed before completing a trip';
  exception when insufficient_privilege then null; end;

  t := public.simpan_itinerary(null,'TripMate self test',current_date,current_date,450000,null,'{}',array[d]);
  perform public.ubah_perjalanan(t,'mulai');
  update public.itinerary set check_in=now() where perjalanan_id=t;
  insert into public.pengeluaran(perjalanan_id,nama,jumlah) values(t,'Test expense',5000);
  perform public.ubah_perjalanan(t,'selesai');
  insert into public.ulasan_destinasi(destinasi_id,rating,komentar) values(d,5,'TripMate test review');
  if not exists (select 1 from public.ulasan_destinasi where penulis='Alpha' and komentar='TripMate test review') then raise exception 'Review author not set'; end if;

  t := public.simpan_itinerary(null,'TripMate guided test',current_date,current_date,450000,null,'{}',array[d]);
  p := public.mulai_pembayaran(t,'qris',true);
  if (select jumlah from public.pembayaran where id=p) <> 315000 then raise exception 'Incorrect bill'; end if;
  perform public.proses_pembayaran(p,'bukti');
  begin
    perform public.proses_pembayaran(p,'setujui');
    raise exception 'Traveler self-approved payment';
  exception when raise_exception then
    if sqlerrm <> 'Perubahan status tidak diizinkan' then raise; end if;
  end;
  perform set_config('tripmate.trip',t::text,true),set_config('tripmate.payment',p::text,true);
  t := public.simpan_itinerary(null,'TripMate refund test',current_date,current_date,450000,null,'{}',array[d]);
  p := public.mulai_pembayaran(t,'bank',false);
  perform public.proses_pembayaran(p,'bukti');
  perform set_config('tripmate.refund_payment',p::text,true);
end $$;

select set_config('request.jwt.claim.sub','f0000000-0000-0000-0000-000000000002',true);
do $$ begin
  if exists(select 1 from public.perjalanan) or exists(select 1 from public.pembayaran)
     or exists(select 1 from public.pesan_bantuan) or exists(select 1 from public.favorit)
     or exists(select 1 from public.preferensi) then raise exception 'Cross-account data visible'; end if;
  begin
    perform public.proses_pembayaran(current_setting('tripmate.payment')::uuid,'bukti');
    raise exception 'Cross-account payment mutation';
  exception when raise_exception then
    if sqlerrm <> 'Pembayaran tidak tersedia' then raise; end if;
  end;
end $$;

select set_config('request.jwt.claim.sub','f0000000-0000-0000-0000-000000000003',true);
do $$ declare a uuid; begin
  insert into public.tour_guide(id,nama) values('f0000000-0000-0000-0000-000000000004','Guide');
  perform public.proses_pembayaran(current_setting('tripmate.payment')::uuid,'setujui');
  perform public.proses_pembayaran(current_setting('tripmate.refund_payment')::uuid,'setujui');
  perform public.tugaskan_guide(current_setting('tripmate.trip')::uuid,'f0000000-0000-0000-0000-000000000004');
  select id into a from public.penugasan_guide where perjalanan_id=current_setting('tripmate.trip')::uuid;
  perform set_config('tripmate.assignment',a::text,true);
  update public.pesan_bantuan set balasan='Test response',selesai=true where subjek='TripMate test ticket';
  update public.ulasan_destinasi set tampil=false where komentar='TripMate test review';
end $$;

select set_config('request.jwt.claim.sub','f0000000-0000-0000-0000-000000000001',true);
select public.proses_pembayaran(current_setting('tripmate.refund_payment')::uuid,'refund');
do $$ begin
  if not exists (select 1 from public.pesan_bantuan where subjek='TripMate test ticket' and selesai and balasan='Test response') then raise exception 'Admin reply not visible to ticket owner'; end if;
end $$;

select set_config('request.jwt.claim.sub','f0000000-0000-0000-0000-000000000004',true);
do $$ declare a uuid := current_setting('tripmate.assignment')::uuid; begin
  if not exists (select 1 from public.perjalanan where id=current_setting('tripmate.trip')::uuid) then raise exception 'Assigned guide cannot read trip'; end if;
  if exists (select 1 from public.pembayaran) then raise exception 'Guide can see traveler payments'; end if;
  perform public.proses_penugasan(a,'diterima');
  perform public.proses_penugasan(a,'berjalan');
  perform public.proses_penugasan(a,'selesai');
end $$;

select set_config('request.jwt.claim.sub','f0000000-0000-0000-0000-000000000003',true);
select public.cairkan_simulasi(current_setting('tripmate.assignment')::uuid);
select public.proses_pembayaran(current_setting('tripmate.refund_payment')::uuid,'refund_selesai');

select set_config('request.jwt.claim.sub','f0000000-0000-0000-0000-000000000004',true);
do $$ begin
  if not exists (select 1 from public.pencairan where penugasan_id=current_setting('tripmate.assignment')::uuid and jumlah=250000) then raise exception 'Guide payout invisible or incorrect'; end if;
end $$;

set local role anon;
do $$ begin
  if exists(select 1 from public.ulasan_destinasi where komentar='TripMate test review') then raise exception 'Hidden review publicly visible'; end if;
end $$;

rollback;
