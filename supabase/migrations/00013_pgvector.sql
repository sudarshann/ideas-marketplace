-- Migration: Enable pgvector extension, add embedding column to ideas, create HNSW index
-- Supports semantic search via OpenAI text-embedding-ada-002 (1536 dimensions)

-- Enable the vector extension (pgvector)
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

-- Add embedding column to ideas table for semantic search
ALTER TABLE public.ideas
  ADD COLUMN IF NOT EXISTS embedding vector(1536);

-- Create HNSW index on the embedding column for fast approximate nearest-neighbor search
-- Using cosine distance operator class for similarity queries
CREATE INDEX IF NOT EXISTS idx_ideas_embedding_hnsw
  ON public.ideas
  USING hnsw (embedding vector_cosine_ops);
