-- ====================================================================
-- GOLDEN VEGAS JACKPOT - COMPLETE SUPABASE LIVE DATABASE SCHEMA
-- Includes: Players, Spin History, Jackpot Pool, Play X Codes,
-- Indian Compliance Tracking, Realtime Publications, and RPCs.
-- ====================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Players Table (Live Cloud Profiles & Indian Market Compliance)
CREATE TABLE IF NOT EXISTS public.players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(32) NOT NULL UNIQUE,
    credits BIGINT NOT NULL DEFAULT 1000 CHECK (credits >= 0),
    total_earned BIGINT NOT NULL DEFAULT 0,
    highest_win BIGINT NOT NULL DEFAULT 0,
    total_spins INTEGER NOT NULL DEFAULT 0,
    terms_accepted BOOLEAN DEFAULT TRUE,
    terms_accepted_at TIMESTAMPTZ DEFAULT NOW(),
    session_code VARCHAR(4),
    session_status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Spin History (Live Audit Log & Realtime Win Broadcasts)
CREATE TABLE IF NOT EXISTS public.spin_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    player_id UUID REFERENCES public.players(id) ON DELETE CASCADE,
    username VARCHAR(32) NOT NULL,
    bet_amount INTEGER NOT NULL CHECK (bet_amount > 0),
    win_amount INTEGER NOT NULL DEFAULT 0,
    reels JSONB NOT NULL, -- e.g. ["seven", "seven", "seven"]
    is_jackpot BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Global Progressive Jackpot Pool
CREATE TABLE IF NOT EXISTS public.jackpot_pool (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    current_pool BIGINT NOT NULL DEFAULT 50000,
    last_won_by VARCHAR(32),
    last_won_amount BIGINT,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO public.jackpot_pool (id, current_pool)
VALUES (1, 50000)
ON CONFLICT (id) DO NOTHING;

-- 5. Play X Codes (Session Gate & Admin Code Generation)
CREATE TABLE IF NOT EXISTS public.play_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(4) NOT NULL UNIQUE,
    assigned_username VARCHAR(32),
    credits_granted INTEGER NOT NULL DEFAULT 1000,
    status VARCHAR(20) NOT NULL DEFAULT 'ready', -- 'ready', 'active', 'used', 'revoked'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    used_at TIMESTAMPTZ,
    used_by_player_id UUID
);

INSERT INTO public.play_codes (code, assigned_username, credits_granted, status)
VALUES 
    ('7777', NULL, 5000, 'ready'),
    ('1234', NULL, 1000, 'ready'),
    ('8888', NULL, 2500, 'ready'),
    ('9999', NULL, 10000, 'ready')
ON CONFLICT (code) DO NOTHING;

-- 6. Indexes for Fast Leaderboards & Queries
CREATE INDEX IF NOT EXISTS idx_players_highest_win ON public.players(highest_win DESC);
CREATE INDEX IF NOT EXISTS idx_players_total_earned ON public.players(total_earned DESC);
CREATE INDEX IF NOT EXISTS idx_spin_history_created_at ON public.spin_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_play_codes_code ON public.play_codes(code);

-- 7. Enable Row Level Security (RLS)
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spin_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jackpot_pool ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.play_codes ENABLE ROW LEVEL SECURITY;

-- Public RLS Policies
DROP POLICY IF EXISTS "Public players read" ON public.players;
CREATE POLICY "Public players read" ON public.players FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public players insert" ON public.players;
CREATE POLICY "Public players insert" ON public.players FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Public players update" ON public.players;
CREATE POLICY "Public players update" ON public.players FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Public spin history read" ON public.spin_history;
CREATE POLICY "Public spin history read" ON public.spin_history FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public spin history insert" ON public.spin_history;
CREATE POLICY "Public spin history insert" ON public.spin_history FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public jackpot pool read" ON public.jackpot_pool;
CREATE POLICY "Public jackpot pool read" ON public.jackpot_pool FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public jackpot pool update" ON public.jackpot_pool;
CREATE POLICY "Public jackpot pool update" ON public.jackpot_pool FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Public play codes read" ON public.play_codes;
CREATE POLICY "Public play codes read" ON public.play_codes FOR SELECT USING (true);
DROP POLICY IF EXISTS "Public play codes insert" ON public.play_codes;
CREATE POLICY "Public play codes insert" ON public.play_codes FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Public play codes update" ON public.play_codes;
CREATE POLICY "Public play codes update" ON public.play_codes FOR UPDATE USING (true);
DROP POLICY IF EXISTS "Public play codes delete" ON public.play_codes;
CREATE POLICY "Public play codes delete" ON public.play_codes FOR DELETE USING (true);

-- 8. Enable Realtime Publications
ALTER PUBLICATION supabase_realtime ADD TABLE public.players;
ALTER PUBLICATION supabase_realtime ADD TABLE public.spin_history;
ALTER PUBLICATION supabase_realtime ADD TABLE public.jackpot_pool;
ALTER PUBLICATION supabase_realtime ADD TABLE public.play_codes;

-- 9. RPC Function: Redeem 4-Digit Play Code
CREATE OR REPLACE FUNCTION public.redeem_play_code(
    p_code VARCHAR,
    p_username VARCHAR
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_code_record public.play_codes%ROWTYPE;
    v_player public.players%ROWTYPE;
BEGIN
    SELECT * INTO v_code_record FROM public.play_codes WHERE code = p_code FOR UPDATE;
    
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'message', 'Invalid 4-digit Play Code.');
    END IF;

    IF v_code_record.status = 'revoked' THEN
        RETURN jsonb_build_object('success', false, 'message', 'This Play Code has been revoked by admin.');
    END IF;

    IF v_code_record.status = 'used' THEN
        RETURN jsonb_build_object('success', false, 'message', 'This Play Code has already been redeemed.');
    END IF;

    IF v_code_record.assigned_username IS NOT NULL 
       AND LOWER(v_code_record.assigned_username) != LOWER(p_username) THEN
        RETURN jsonb_build_object('success', false, 'message', 'This code is reserved for user: ' || v_code_record.assigned_username);
    END IF;

    SELECT * INTO v_player FROM public.players WHERE LOWER(username) = LOWER(p_username) FOR UPDATE;
    IF NOT FOUND THEN
        INSERT INTO public.players (username, credits, session_code, session_status, terms_accepted, terms_accepted_at)
        VALUES (p_username, v_code_record.credits_granted, p_code, 'active', true, NOW())
        RETURNING * INTO v_player;
    ELSE
        UPDATE public.players
        SET credits = credits + v_code_record.credits_granted,
            session_code = p_code,
            session_status = 'active',
            terms_accepted = true,
            updated_at = NOW()
        WHERE id = v_player.id
        RETURNING * INTO v_player;
    END IF;

    UPDATE public.play_codes
    SET status = 'used',
        used_at = NOW(),
        used_by_player_id = v_player.id,
        assigned_username = p_username
    WHERE id = v_code_record.id;

    RETURN jsonb_build_object(
        'success', true,
        'message', 'Code redeemed successfully!',
        'credits', v_player.credits,
        'creditsGranted', v_code_record.credits_granted,
        'username', v_player.username
    );
END;
$$;
