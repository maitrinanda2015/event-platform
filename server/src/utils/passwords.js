import bcrypt from 'bcryptjs';

const ROUNDS = 11;
// Compared against when no account exists, so response time does not reveal which emails are registered.
const DUMMY_HASH = bcrypt.hashSync('no-such-account', ROUNDS);

export const hashPassword = (password) => bcrypt.hash(password, ROUNDS);
export const checkPassword = (password, hash) => bcrypt.compare(password, hash ?? DUMMY_HASH);
