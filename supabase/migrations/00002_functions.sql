-- Increment usage tracking counter
CREATE OR REPLACE FUNCTION increment_usage(
  p_user_id UUID,
  p_column TEXT,
  p_start TIMESTAMPTZ,
  p_end TIMESTAMPTZ
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  EXECUTE format(
    'UPDATE usage_tracking SET %I = %I + 1 WHERE user_id = $1 AND billing_cycle_start = $2 AND billing_cycle_end = $3',
    p_column, p_column
  )
  USING p_user_id, p_start, p_end;
END;
$$;