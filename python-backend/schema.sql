-- ====================================================================
-- TechGazette & Career Hub - PostgreSQL Schema Specification
-- Domain: ECE & IT News Aggregation + Skill Match Engine
-- ====================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- 2. DOMAIN ENUM TYPES
CREATE TYPE domain_type AS ENUM ('ECE', 'IT', 'DATA_AI', 'BOTH');
CREATE TYPE work_type AS ENUM ('Onsite', 'Hybrid', 'Remote');

-- 3. USER PROFILES TABLE
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    domain domain_type NOT NULL DEFAULT 'ECE',
    experience_level VARCHAR(50) NOT NULL,
    target_role VARCHAR(150),
    preferred_work_type work_type DEFAULT 'Hybrid',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. SKILL MASTER TABLE
CREATE TABLE skill_master (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    domain_type domain_type NOT NULL,
    category VARCHAR(100) NOT NULL
);

-- 5. USER SKILLS JUNCTION TABLE
CREATE TABLE user_skills (
    user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
    skill_id INT REFERENCES skill_master(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, skill_id)
);

-- 6. NEWS FEEDS TABLE WITH FULL-TEXT SEARCH
CREATE TABLE news_feeds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(300) NOT NULL,
    summary TEXT NOT NULL,
    content_snippet TEXT,
    domain domain_type NOT NULL,
    source_name VARCHAR(100) NOT NULL,
    origin_url TEXT UNIQUE NOT NULL,
    image_url TEXT,
    published_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    read_time VARCHAR(20) DEFAULT '3 min read',
    tags TEXT[],
    tsv tsvector GENERATED ALWAYS AS (
        to_tsvector('english', coalesce(title, '') || ' ' || coalesce(summary, ''))
    ) STORED
);

-- Full-text GIN Index for fast news querying
CREATE INDEX idx_news_tsv ON news_feeds USING GIN(tsv);
CREATE INDEX idx_news_domain ON news_feeds(domain);

-- 7. JOB POSTINGS TABLE WITH FULL-TEXT SEARCH
CREATE TABLE job_postings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(250) NOT NULL,
    company VARCHAR(200) NOT NULL,
    company_logo TEXT,
    location VARCHAR(150) NOT NULL,
    work_type work_type DEFAULT 'Onsite',
    domain domain_type NOT NULL,
    salary_range VARCHAR(100),
    experience_level VARCHAR(50) NOT NULL,
    required_skills TEXT[] NOT NULL,
    origin_url TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    tsv tsvector GENERATED ALWAYS AS (
        to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, '') || ' ' || array_to_string(required_skills, ' '))
    ) STORED
);

-- Full-text GIN Index for job matching & search
CREATE INDEX idx_jobs_tsv ON job_postings USING GIN(tsv);
CREATE INDEX idx_jobs_domain ON job_postings(domain);

-- 8. USER JOB MATCH CACHE TABLE
CREATE TABLE user_job_matches (
    user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
    job_id UUID REFERENCES job_postings(id) ON DELETE CASCADE,
    match_percentage INT NOT NULL CHECK (match_percentage >= 0 AND match_percentage <= 100),
    matched_skills TEXT[],
    missing_skills TEXT[],
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, job_id)
);

-- 9. DYNAMIC SET-INTERSECTION SKILL MATCH QUERY FUNCTION
CREATE OR REPLACE FUNCTION calculate_user_job_match(p_user_id UUID)
RETURNS TABLE (
    job_id UUID,
    job_title VARCHAR,
    company VARCHAR,
    match_percentage INT,
    matched_skills TEXT[],
    missing_skills TEXT[]
) AS $$
BEGIN
    RETURN QUERY
    WITH user_skill_names AS (
        SELECT sm.name
        FROM user_skills us
        JOIN skill_master sm ON us.skill_id = sm.id
        WHERE us.user_id = p_user_id
    )
    SELECT 
        jp.id AS job_id,
        jp.title AS job_title,
        jp.company,
        CAST(
            ROUND(
                (CARDINALITY(ARRAY(
                    SELECT UNNEST(jp.required_skills)
                    INTERSECT
                    SELECT name FROM user_skill_names
                ))::NUMERIC / GREATEST(CARDINALITY(jp.required_skills), 1)) * 100
            ) AS INT
        ) AS match_percentage,
        ARRAY(
            SELECT UNNEST(jp.required_skills)
            INTERSECT
            SELECT name FROM user_skill_names
        ) AS matched_skills,
        ARRAY(
            SELECT UNNEST(jp.required_skills)
            EXCEPT
            SELECT name FROM user_skill_names
        ) AS missing_skills
    FROM job_postings jp
    ORDER BY match_percentage DESC;
END;
$$ LANGUAGE plpgsql;
