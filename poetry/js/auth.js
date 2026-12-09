
import { supabase } from "./database.js";

export async function login(email, password) {
    const { data, error } =
        await supabase.auth.signInWithPassword({
            email,
            password
        });

    if (error) throw error;

    return data.user;
}

export async function logout() {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    window.location.replace("/poetry/private.html");
}

export async function getCurrentUser() {
    const { data, error } = await supabase.auth.getUser();

    if (error) return null;

    return data.user;
}

export async function requireAuth() {
    const user = await getCurrentUser();

    if (!user) {
        window.location.replace("/poetry/private.html");
        return null;
    }

    return user;
}
