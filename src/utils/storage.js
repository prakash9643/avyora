import CryptoJS from "crypto-js";

// Secret encryption key loaded from environment variables or fallback key
const SECRET_KEY =
	import.meta.env.VITE_CRYPTO_SECRET || "avyora_secure_vault_key_2026";

/**
 * Encrypt arbitrary data using AES encryption
 * @param {any} data - Object, array, string, or primitive to encrypt
 * @returns {string} Encrypted ciphertext
 */
export function encryptData(data) {
	try {
		if (data === undefined || data === null) return "";
		const jsonString = typeof data === "string" ? data : JSON.stringify(data);
		return CryptoJS.AES.encrypt(jsonString, SECRET_KEY).toString();
	} catch (error) {
		console.error("Encryption error:", error);
		return "";
	}
}

/**
 * Decrypt AES ciphertext back to original parsed data or string
 * @param {string} ciphertext - Encrypted ciphertext string
 * @returns {any} Decrypted and parsed data, or null on error
 */
export function decryptData(ciphertext) {
	try {
		if (!ciphertext) return null;
		const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
		const decryptedString = bytes.toString(CryptoJS.enc.Utf8);
		if (!decryptedString) return null;

		try {
			return JSON.parse(decryptedString);
		} catch {
			return decryptedString;
		}
	} catch (error) {
		console.error("Decryption error:", error);
		return null;
	}
}

/**
 * Save encrypted data to localStorage
 * @param {string} key - Storage key
 * @param {any} value - Value to encrypt and persist
 */
export function saveEncryptedItem(key, value) {
	try {
		if (value === undefined || value === null) {
			localStorage.removeItem(key);
			return;
		}
		const encrypted = encryptData(value);
		if (encrypted) {
			localStorage.setItem(key, encrypted);
		}
	} catch (error) {
		console.error(`Error saving encrypted item "${key}":`, error);
	}
}

/**
 * Retrieve and decrypt data from localStorage
 * @param {string} key - Storage key
 * @returns {any} Decrypted data or null
 */
export function getEncryptedItem(key) {
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return null;
		return decryptData(raw);
	} catch (error) {
		console.error(`Error reading encrypted item "${key}":`, error);
		return null;
	}
}

/**
 * Remove an item from localStorage
 * @param {string} key - Storage key
 */
export function removeEncryptedItem(key) {
	try {
		localStorage.removeItem(key);
	} catch (error) {
		console.error(`Error removing item "${key}":`, error);
	}
}

export const AUTH_STORAGE_KEY = "avyora_auth_session";
