const supabase = require('./supabase.service');
const { hashPassword } = require('./password.service')

const findAllUsers = async () => {
  const { data, error } = await supabase
    .from('users')
    .select(`
        *,
        roles!users_role_id_fkey(*)
    `);

  if (error) {
    throw error;
  }

  return data;
};
/**
 * Skapar en ny användare med ett säkert hashat lösenord.
 *
 * Lösenordet kommer från API-anropet men sparas aldrig
 * i klartext i databasen.
 *
 * @param {object} user - Användaruppgifter från API-anropet.
 * @returns {Promise<object[]>} Skapad användare utan lösenordshash.
 */
const createUserRecord = async (user) => {

    // Kontrollera att ett lösenord har skickats med.
    if (typeof user.password !== 'string' || !user.password) {
        throw new Error('Ett lösenord krävs.');
    }

    // Hasha lösenordet innan det sparas i Supabase.
    const passwordHash = await hashPassword(user.password);

    // Välj uttryckligen vilka fält som får sparas.
    // Frontend får inte själv ange password_hash eller status
    const newUserData = {
        username: user.username,
        email: user.email,
        password_hash: passwordHash,
        role_id: user.role_id,
        status: 'PENDING'
    };

    // Skapa användaren och returnera endast säkra fält.
    const { data, error } = await supabase
        .from('users')
        .insert(newUserData)
        .select('id, username, email, created_at, role_id, status');
        
    if (error) {
        throw error;
    }

    return data;
};

const findUserById = async (id) => {
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();
    
    if (error) {
        throw error;
    }

    return data;
}

const updateUserRecord = async (id, updates) => {
    const { data, error } = await supabase
        .from('users')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if(error){
        throw error;
    }

    return data;
};

const deleteUserRecord = async (id) => {
    const { data, error } = await supabase
        .from('users')
        .delete()
        .eq('id', id)
        .select()
        .single();
    
    if (error) {
        throw error;
    }

    return data;
};

const createActivityLog = async(
    action,
    targetusername
) => {

    const { error } = await supabase
        .from('activity_logs')
        .insert([
            {
                action,
                target_username: targetusername
            }
        ]);
    
    if (error) {
        throw error;
    }
};

module.exports = {
  findAllUsers,
  createUserRecord,
  findUserById,
  updateUserRecord,
  deleteUserRecord,
  createActivityLog
};