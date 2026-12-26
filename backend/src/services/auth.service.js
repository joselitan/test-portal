const supabase = require('./supabase.service');
const { verifyPassword } = require('./password.service');

/**
 * Verifierar användarens inloggningsuppgifter.
 * Endast aktiverade konton får logga in.
 */
const loginUser = async (email, password) => {

    // Hämta användaren via e-postadressen
    const { data: user,error } = await supabase
        .from('users')
        .select('id, email, role_id, status, password_hash')
        .eq('email', email)
        .maybeSingle();
    
    if (error) {
        throw error;
    }
    
    // Neka inloggning om användaren saknas.
    if (!user) {
        throw new Error('Invalid credentials');
    }

    // Verifiera lösenordet mot den lagrade Argon2id-hashen.
    const validPassword = await verifyPassword(
        password, 
        user.password_hash
    );

    if (!validPassword) {
        throw new Error('Invalid credentials');
    }

    // Kontot måste vara aktiverat.
    if (user.status !== 'ACTIVE') {
        throw new Error('Account not activated');
    }

    // Returnera aldrig lösenordshashen till controllen.
    const { password_hash, ...safeUser } = user;
    return safeUser;
};

module.exports = {
    loginUser
}