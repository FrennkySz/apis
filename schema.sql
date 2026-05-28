-- ==========================================
-- NOVERTZAPI SYSTEM STATUS SCHEMA
-- Run this in your Supabase SQL Editor
-- ==========================================

-- Create the api_requests table to log endpoint hits
CREATE TABLE IF NOT EXISTS public.api_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    endpoint TEXT NOT NULL,
    status INTEGER NOT NULL,
    latency INTEGER NOT NULL
);

-- Enable Row Level Security (RLS) on the table
ALTER TABLE public.api_requests ENABLE ROW LEVEL SECURITY;

-- Enable public/anonymous access to insert logs (anonymous write)
CREATE POLICY "Allow public insert of api logs" 
ON public.api_requests 
FOR INSERT 
TO anon 
WITH CHECK (true);

-- Enable public/anonymous access to read logs (anonymous read)
CREATE POLICY "Allow public select of api logs" 
ON public.api_requests 
FOR SELECT 
TO anon 
USING (true);

-- Create index on created_at to speed up daily aggregation queries
CREATE INDEX IF NOT EXISTS idx_api_requests_created_at ON public.api_requests (created_at DESC);
