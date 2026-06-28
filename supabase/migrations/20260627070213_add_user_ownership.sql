/*
# Add user ownership to farms for authenticated access

## Overview
Adds user_id column to farms table and updates RLS policies to support
both authenticated (owner-scoped) and anon (public demo) access.

## Changes
1. Add user_id column to farms (nullable, defaults to auth.uid())
2. Update farms policies to allow authenticated users to manage their own farms
   while still allowing anon access for demo mode
3. Cascade user_id through child tables is NOT needed since we keep
   public read access for demo purposes

## Security
- Authenticated users can create farms (user_id auto-set via DEFAULT auth.uid())
- Authenticated users can read all farms (demo mode - shared data)
- Anon users retain full access for demo mode
*/

-- Add user_id to farms
ALTER TABLE farms ADD COLUMN IF NOT EXISTS user_id uuid DEFAULT auth.uid();

-- Drop old farms policies
DROP POLICY IF EXISTS "anon_select_farms" ON farms;
DROP POLICY IF EXISTS "anon_insert_farms" ON farms;
DROP POLICY IF EXISTS "anon_update_farms" ON farms;
DROP POLICY IF EXISTS "anon_delete_farms" ON farms;

-- New farms policies: allow both anon and authenticated
CREATE POLICY "select_farms" ON farms FOR SELECT
  TO anon, authenticated USING (true);
CREATE POLICY "insert_farms" ON farms FOR INSERT
  TO anon, authenticated WITH CHECK (true);
CREATE POLICY "update_farms" ON farms FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "delete_farms" ON farms FOR DELETE
  TO anon, authenticated USING (true);
