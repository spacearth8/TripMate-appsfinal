# TripMate on Supabase

## Apply the database migration

1. In the **connected Supabase project's SQL Editor**, run the complete [`migrations/20261230000000_tripmate.sql`](migrations/20261230000000_tripmate.sql) once. Alternatively, link the Supabase CLI to that project and use `supabase db push`. The migration creates the schema, grants, row-level security policies, functions, and six starter destinations. It is transactional and is intended for a database without an existing TripMate schema.
2. Enable email/password in **Authentication → Sign In / Providers**. Under **Authentication → URL Configuration**, allow the deployed TripMate URL and any preview origin you intend to use for confirmation and password reset. Sign up through TripMate; the database trigger creates the profile. Confirm the email if your project requires it.
3. For admin and guide accounts, have a trusted project operator set the role in the SQL Editor after those users sign up. Substitute the account's Authentication user UUID:

   ```sql
   update public.profil set peran = 'admin' where id = '<admin-uuid>';
   update public.profil set peran = 'guide' where id = '<guide-uuid>';
   ```

   Never let the client set the role. The admin can then add the guide to the public catalog from **Kelola Tour Guide**.

The browser uses the connected project's public key and each signed-in user's session. It does not need a service-role key, an Edge Function deployment, or a payment provider.

## Tables by workflow

| Workflow | Tables |
| --- | --- |
| Accounts, profile, and onboarding | `profil`, `preferensi`, Supabase Auth |
| Home, Explore, details, and favorites | `destinasi`, `kategori`, `wilayah`, `favorit`, `ulasan_destinasi` |
| Planner, itinerary, My Trips and self-guided progress | `perjalanan`, `itinerary`, `pengeluaran` |
| Guide catalog, assignments, statuses, and earnings | `tour_guide`, `penugasan_guide`, `pencairan` |
| Checkout, proof simulation, verification, receipt, and refund | `pembayaran` |
| Support and admin replies | `pesan_bantuan` |
| Admin reporting and moderation | Aggregates from the relevant tables above, subject to the user's policies |

Travelers can read their own private records. Guide assignment reads are limited to the assigned guide and admins. Anonymous visitors can read the active catalog and displayed reviews; moderation, payment verification, role assignment, and payout controls are not available to travelers. The migration uses column grants and checked database functions for privileged transitions. Reports are generated from records visible to the active account.

**Payments are simulations**, including the proof marker, refunds and payouts. No real payment details or transfer images should be submitted. Self-guided check-in is a user-reported progress marker, not GPS verification. Do not use this prototype to collect sensitive information.

## Smoke test

In a disposable database with the migration installed, run [`tests/tripmate_smoke.sql`](tests/tripmate_smoke.sql). It creates test users, exercises cross-role visibility and simulated payment transitions, and rolls back the test records.
