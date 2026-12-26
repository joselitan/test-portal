const {
    hashPassword,
    verifyPassword
} = require('./services/password.service');

async function testPassword() {
    // Använd endast ett påhittat testlösenord
    const password = 'TestPassword123!';

    // Skapa en säker hash.
    const hash = await hashPassword(password);

    // Kontrollera att hashvärdet har rätt format.
    if (!hash.startsWith('$argon2id$')) {
        throw new Error('Felaktigt hashformat.')
    }

    console.log('✓ Argon2id-hash skapad');

    // Kontrollera att rätt lösenord accepteras.
    const valid = await verifyPassword(password, hash);

    if (!valid) {
        throw new Error('Rätt lösenord nekades');
    }

    console.log('✓ Korrekt lösenord verifierat');

    // Kontrollera att fel lösenord nekades.
    const invalid = await verifyPassword('WongPassword!', hash);
6
    if (invalid) {
        throw new Error('Felaktigt lösenord accepterades.');
    }

    console.log('✓ Felaktigt lösenord nekades');
    console.log('✅ Password service test PASSED');
}

testPassword().catch(error => {
    console.error('❌ Password service test FAILED:', error.message);
    process.exitCode = 1;
});