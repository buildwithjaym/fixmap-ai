-- FixMap · report-photos admin read access
--
-- Why this is needed
-- -----------------
-- report_media rows are readable by admins, so the admin report modal shows
-- "1 attachments". The photograph itself lives in the private `report-photos`
-- bucket, and the app asks Supabase Storage for a signed URL. Signing requires
-- SELECT permission on the storage object. Resident-facing policies normally
-- only allow the uploader's own folder (storage.foldername(name)[1] =
-- auth.uid()), so when an administrator opens someone else's report the sign
-- request returns:
--
--   { "error": "Either the object does not exist or you do not have access to it",
--     "signedURL": null }
--
-- The server then passes url = null to the modal, which is what displays as
-- "Image unavailable".
--
-- Step 1 — diagnose (run in the Supabase SQL editor; the editor bypasses RLS)
-- ------------------------------------------------------------------------
-- If this returns rows, the files exist and the problem is the missing policy
-- below. If it returns nothing, the uploads never reached this bucket.

select o.name, o.created_at, o.updated_at
from storage.objects o
where o.bucket_id = 'report-photos'
order by o.created_at desc
limit 50;

-- Inspect the policies currently protecting the bucket.
select policyname, cmd, roles, qual
from pg_policies
where schemaname = 'storage'
  and tablename = 'objects'
order by policyname;

-- Step 2 — allow administrators to read every report photograph
-- --------------------------------------------------------------
-- is_fixmap_admin() is the same authorization function used by the rest of
-- FixMap's Row Level Security policies.

create policy "FixMap admins can read report photos"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'report-photos'
  and public.is_fixmap_admin()
);
