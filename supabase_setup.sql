-- ====================================================================
-- GOLDEN VEGAS JACKPOT - SUPABASE LIVE DATABASE SETUP
-- Paste this entire script into your Supabase SQL Editor and click RUN.
-- ====================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Players Table (Live Cloud Profiles & Balances)
CREATE TABLE IF NOT EXISTS public.players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(32) NOT NULL UNIQUE,
    credits BIGINT NOT NULL DEFAULT 1000 CHECK (credits >= 0),
    total_earned BIGINT NOT NULL DEFAULT 0,
    highest_win BIGINT NOT NULL DEFAULT 0,
    total_spins INTEGER NOT NULL DEFAULT 0,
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

-- 5. Indexes for Fast Leaderboards & Queries
CREATE INDEX IF NOT EXISTS idx_players_highest_win ON public.players(highest_win DESC);
CREATE INDEX IF NOT EXISTS idx_players_total_earned ON public.players(total_earned DESC);
CREATE INDEX IF NOT EXISTS idx_spin_history_created_at ON public.spin_history(created_at DESC);

-- 6. Enable Row Level Security (RLS)
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spin_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jackpot_pool ENABLE ROW LEVEL SECURITY;

-- 7. Public Access Policies (Allow reading leaderboards and updating via client)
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

-- 8. Enable Realtime Replication for Live Broadcasts
ALTER PUBLICATION supabase_realtime ADD TABLE public.players;
ALTER PUBLICATION supabase_realtime ADD TABLE public.spin_history;
ALTER PUBLICATION supabase_realtime ADD TABLE public.jackpot_pool;

-- 9. Secure Server-Side Spin RPC Function (Optional Anti-Cheat Engine)
CREATE OR REPLACE FUNCTION public.spin_slot(
    p_username VARCHAR,
    p_bet INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_player public.players%ROWTYPE;
    v_symbols TEXT[] := ARRAY['cherry', 'grapes', 'seven', 'clover', 'bell', 'lemon', 'diamond', 'orange'];
    v_r1 TEXT;
    v_r2 TEXT;
    v_r3 TEXT;
    v_win INTEGER := 0;
    v_is_jackpot BOOLEAN := FALSE;
    v_payout_mult INTEGER := 0;
    v_rand FLOAT;
BEGIN
    -- Ensure player exists or create
    SELECT * INTO v_player FROM public.players WHERE username = p_username FOR UPDATE;
    IF NOT FOUND THEN
        INSERT INTO public.players (username, credits) VALUES (p_username, 1000) RETURNING * INTO v_player;
    END IF;

    IF v_player.credits < p_bet THEN
        RAISE EXCEPTION 'Insufficient credits';
    END IF;

    -- Deduct bet
    UPDATE public.players SET credits = credits - p_bet, total_spins = total_spins + 1 WHERE id = v_player.id;

    -- Server-side RNG calculation
    v_rand := random();
    IF v_rand < 0.08 THEN
        -- Grand 7-7-7 Jackpot
        v_r1 := 'seven'; v_r2 := 'seven'; v_r3 := 'seven';
        v_payout_mult := 500;
        v_is_jackpot := TRUE;
    ELSIF v_rand < 0.24 THEN
        -- 3 of a kind
        v_r1 := v_symbols[1 + floor(random() * 8)::int];
        v_r2 := v_r1;
        v_r3 := v_r1;
        IF v_r1 = 'seven' THEN v_payout_mult := 500; v_is_jackpot := TRUE;
        ELSIF v_r1 = 'diamond' THEN v_payout_mult := 300;
        ELSIF v_r1 = 'bell' THEN v_payout_mult := 200;
        ELSIF v_r1 = 'clover' THEN v_payout_mult := 150;
        ELSIF v_r1 = 'grapes' THEN v_payout_mult := 100;
        ELSIF v_r1 = 'cherry' THEN v_payout_mult := 80;
        ELSIF v_r1 = 'orange' THEN v_payout_mult := 70;
        ELSE v_payout_mult := 60;
        END IF;
    ELSIF v_rand < 0.50 THEN
        -- 2 of a kind
        v_r1 := v_symbols[1 + floor(random() * 8)::int];
        v_r2 := v_r1;
        v_r3 := v_symbols[1 + floor(random() * 8)::int];
        v_payout_mult := 12;
    ELSE
        -- Random loss
        v_r1 := v_symbols[1 + floor(random() * 8)::int];
        v_r2 := v_symbols[1 + floor(random() * 8)::int];
        v_r3 := v_symbols[1 + floor(random() * 8)::int];
        v_payout_mult := 0;
    END IF;

    v_win := p_bet * v_payout_mult;

    -- Update player record if win
    IF v_win > 0 THEN
        UPDATE public.players
        SET credits = credits + v_win,
            total_earned = total_earned + v_win,
            highest_win = GREATEST(highest_win, v_win),
            updated_at = NOW()
        WHERE id = v_player.id;
    END IF;

    -- Record spin in history
    INSERT INTO public.spin_history (player_id, username, bet_amount, win_amount, reels, is_jackpot)
    VALUES (v_player.id, v_player.username, p_bet, v_win, jsonb_build_array(v_r1, v_r2, v_r3), v_is_jackpot);

    -- Get updated credit balance
    SELECT credits INTO v_player.credits FROM public.players WHERE id = v_player.id;

    RETURN jsonb_build_object(
        'reels', jsonb_build_array(v_r1, v_r2, v_r3),
        'winAmount', v_win,
        'isJackpot', v_is_jackpot,
        'newBalance', v_player.credits
    );
END;
$$;
