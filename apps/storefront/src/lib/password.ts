import { randomBytes, scryptSync, timingSafeEqual } from 'crypto'

const KEY_LEN = 64

export function hashPassword(password: string): string {
   const salt = randomBytes(16).toString('hex')
   const derivedKey = scryptSync(password, salt, KEY_LEN).toString('hex')
   return `${salt}:${derivedKey}`
}

export function verifyPassword(
   password: string,
   storedHash: string | null | undefined
): boolean {
   if (!storedHash || !storedHash.includes(':')) {
      return false
   }

   const [salt, keyHex] = storedHash.split(':')
   if (!salt || !keyHex) {
      return false
   }

   try {
      const storedBuffer = Buffer.from(keyHex, 'hex')
      const derivedBuffer = scryptSync(password, salt, storedBuffer.length)
      if (storedBuffer.length !== derivedBuffer.length) {
         return false
      }
      return timingSafeEqual(storedBuffer, derivedBuffer)
   } catch {
      return false
   }
}
