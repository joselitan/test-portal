require('dotenv').config();

const readline = require('node:readline');
const { Writable } = require('node:stream');
const supabase = require('../services/supabase.service');
const { hashPassword } = require('../services/password.service');

// Läs ett lösenord utan att visa tecknen i terminalen.
function askHidden(question) {
    return new Promise((resolve, reject) => {
        const hiddenOutput = new Writable({
            write(chunk, encoding, callback) {
                callback();
            }
        });

        const rl = readline.createInterface({
            input: process.stdin,
            output: hiddenOutput,
            terminal: true
        });

        process.stdout.write(question);

        rl.question('', (answer) => {
            rl.close();
            process.stdout.write('\n');
            resolve(answer);
        });

        rl.on('SIGINT', () => {
            rl.close();
            reject(new Error('Avbrutet av användaren.'));
        });
    });
}

/**
 * Migrerar ett äldre testkonto till Argon2id.
 * Endast password_hash uppdateras.
 */
async function migrateLegacyPassword() {
    const userId = process.argv[2];
    const confirmed = process.argv[3] === '--confirm';

    if (!userId || !confirmed || !process.stdin.isTTY) {
        throw new Error(
            'Kör i terminal: node src/scripts/migrateLegacyPasswords.js <user-id> --confirm'
        );
    }

    // Hämta det specifika testkontot.
    const { data: user, error: fetchError } = await supabase
        .from('users')
        .select('id, username, role_id, status, password_hash')
        .eq('id', userId)
        .single();

    if (fetchError || !user) {
        throw new Error('Användaren kunde inte hittas.');
    }

    // Migrera inte konton som redan har Argon2id.
    if (user.password_hash?.startsWith('$argon2id$')) {
        console.log('Kontot använder redan Argon2id.');
        return;
    }

    console.log(`Valt konto: ${user.username}`);
    console.log(`Roll-ID: ${user.role_id}, status: ${user.status}`);

    const password = await askHidden('Nytt testlösenord: ');
    const confirmation = await askHidden('Bekräfta lösenord: ');

    if (password !== confirmation) {
        throw new Error('Lösenorden matchar inte.');
    }

    if (password.length < 12) {
        throw new Error('Använd minst 12 tecken.');
    }

    // Hasha det nya lösenordet.
    const passwordHash = await hashPassword(password);

    // Uppdatera endast det valda kontot och endast om
    // det tidigare hashvärdet fortfarande är oförändrat.
    const { data, error: updateError } = await supabase
        .from('users')
        .update({ password_hash: passwordHash })
        .eq('id', user.id)
        .eq('password_hash', user.password_hash)
        .select('id, username');

    if (updateError) {
        throw updateError;
    }

    if (!data || data.length !== 1) {
        throw new Error('Uppdateringen kunde inte verifieras.');
    }

    console.log(`✓ Lösenord uppdaterat för ${user.username}`);
    console.log('✓ Inga lösenord eller hashvärden har skrivits ut.');
}

migrateLegacyPassword().catch((error) => {
    console.error('Migreringen misslyckades:', error.message);
    process.exitCode = 1;
});