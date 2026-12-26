const argon2 = require('argon2');

/**
 * Hashar ett lösenord innan det sparas i databasen.
 *
 * Originallösenordet ska aldrig lagras i Supabase.
 *
 * @param {string} password - Användarens lösenord.
 * @returns {Promise<string>} Det hashade lösenordet.
 */
async function hashPassword(password) {

    // Kontrollera att lösenordet är en giltig sträng.
    if (typeof password !== 'string' || !password) {
        throw new Error('Ett lösenord krävs.');
    }

    // Argon2id skapar en säker lösenordshash med ett slumpmässigt salt.
    return await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 19456,
        timeCost: 2,
        parallelism: 1
    });
}

/**
 * Verifierar ett lösenord mot en tidigare sparad hash.
 *
 * @param {string} password - Lösenordet från inloggningen.
 * @param {string} storedHash - Hashvärdet från Supabase.
 * @returns {Promise<boolean>} True om lösenordet stämmer.
 */
async function verifyPassword(password, storedhash) {

    // Avvisa saknade  eller ogiltiga värden.
    if (
        typeof password !== 'string' ||
        !password ||
        typeof storedhash !== 'string' ||
        !storedhash
    ){
        return false;
    }

    // Endast Argon2id-hashar accepteras.
    if (!storedhash.startsWith('$argon2id$')) {
        return false;
    }

    // Jämför lösenordet säkert med den sparade hashen.
    return await argon2.verify(storedhash, password);
}

module.exports = {
    hashPassword,
    verifyPassword
}