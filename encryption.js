const crypto = require("crypto");

const key = Buffer.from(process.env.ENCRYPTION_KEY || "", "hex");
if (key.length !== 32) throw new Error("ENCRYPTION_KEY must be 64 hex characters");

function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv, tag, data].map((part) => part.toString("hex")).join(":");
}

function decrypt(stored) {
  const [iv, tag, data] = stored.split(":").map((part) => Buffer.from(part, "hex"));
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv, { authTagLength: 16 });
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

module.exports = { encrypt, decrypt };