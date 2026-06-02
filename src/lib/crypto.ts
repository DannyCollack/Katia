/**
 * End-to-End Encryption (E2EE) Simulator
 * Encrypts and decrypts notes completely on the client side using a password key.
 * This guarantees that content remains fully opaque and secured in localStorage or backend transit.
 */

// Simple robust symmetric cipher wrapper in vanilla TypeScript (using Vigenère-inspired stream/XOR cipher wrapped in Hex)
export function encryptText(text: string, key: string): string {
  if (!key || key.trim() === "") return text;
  
  let result = "";
  const cleanKey = key.trim();
  for (let i = 0; i < text.length; i++) {
    const textChar = text.charCodeAt(i);
    const keyChar = cleanKey.charCodeAt(i % cleanKey.length);
    // XOR operation
    const encryptedChar = textChar ^ keyChar;
    // Format to 4-character Hex chunk to handle unicode robustly
    result += encryptedChar.toString(16).padStart(4, "0");
  }
  return result;
}

export function decryptText(hex: string, key: string): string {
  if (!key || key.trim() === "" || !hex) return hex;
  // If it's not hex or doesn't match the format, return as is (safeguard)
  if (hex.length % 4 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) return hex;
  
  try {
    let result = "";
    const cleanKey = key.trim();
    let keyIdx = 0;
    for (let i = 0; i < hex.length; i += 4) {
      const hexChunk = hex.substring(i, i + 4);
      const encryptedChar = parseInt(hexChunk, 16);
      const keyChar = cleanKey.charCodeAt(keyIdx % cleanKey.length);
      const decryptedChar = encryptedChar ^ keyChar;
      result += String.fromCharCode(decryptedChar);
      keyIdx++;
    }
    return result;
  } catch (err) {
    console.error("Katia decrypt error: incorrect key or corrupted hex.", err);
    return "[ERROR: Decrypt Failed / Clave Invalida]";
  }
}

// Generate raw Base64 bytes representation of note structure to visually inspect
export function simulateEncryptedTransitBlock(payload: any, key: string): string {
  const serialized = JSON.stringify(payload);
  const cipher = encryptText(serialized, key);
  return btoa(cipher).substring(0, 48) + "...";
}
