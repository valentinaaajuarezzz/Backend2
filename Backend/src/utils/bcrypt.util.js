import bcrypt from 'bcrypt'

export async function generateHash(data) {
    const hash = await bcrypt.hash(data, 12)
    return hash
}

export async function compareHash(data, hash) {
    const result = await bcrypt.compare(data, hash)
    return result
}
