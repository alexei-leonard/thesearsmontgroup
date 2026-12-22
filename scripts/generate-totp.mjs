#!/usr/bin/env node
/**
 * Local TOTP MFA secret generator for The Searsmont Group /desk.
 * Runs 100% offline on your machine. Never paste output into chat or Git.
 *
 * Usage:
 *   node scripts/generate-totp.mjs
 */
import crypto from "crypto";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function toBase32(buf) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    out += ALPHABET[(value << (5 - bits)) & 31];
  }
  return out;
}

if (process.argv.includes("--help") || process.argv.includes("-h")) {
  console.log("Usage: node scripts/generate-totp.mjs");
  console.log("Generates a random 160-bit Base32 TOTP secret for DESK_TOTP_SECRET.");
  process.exit(0);
}

const secret = toBase32(crypto.randomBytes(20)); // 160-bit RFC 4226/6238 secret
const issuer = encodeURIComponent("The Searsmont Group");
const account = encodeURIComponent("desk@thesearsmontgroup.com");
const uri = `otpauth://totp/${issuer}:${account}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;

console.log("\n=== TSG /desk TOTP MFA Setup (Local Only — Keep Secret!) ===\n");
console.log("1) Add this to Vercel -> Settings -> Environment Variables (Type: Secret):");
console.log(`   Key:   DESK_TOTP_SECRET`);
console.log(`   Value: ${secret}\n`);
console.log("2) Add to Apple Passwords / 1Password / Google Authenticator / Authy:");
console.log("   -> Choose 'Enter setup key manually'");
console.log("   -> Account: The Searsmont Group Desk");
console.log(`   -> Key:     ${secret}`);
console.log("   -> Type:    Time-based (30s, 6 digits)\n");
console.log("   Or import otpauth URI directly:");
console.log(`   ${uri}\n`);
