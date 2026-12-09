import { createClient } from
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://asnatoaouuvrbndszieo.supabase.co";
const SUPABASE_KEY = "sb_publishable_Z56SXtkoaFFXyCO8I5Yn-g_afPuCpiH";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);
