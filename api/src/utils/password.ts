import crypto from "node:crypto"

export function hashPassword(password: string, salt: string) {
  if (!password || !salt){
    return "";
  }

  return crypto.pbkdf2Sync(password, Buffer.from(salt, "base64"), 10000, 64, "sha1").toString("base64");
}

export function verifyPassword(password: string, salt: string, hashedPassword: string) {
  return hashPassword(password, salt) === hashedPassword;
}

export function makeSalt() {
  return crypto.randomBytes(16).toString("base64");
}

export function magicToken() {
  return crypto.randomBytes(16).toString("base64url");
}
