const CryptoJS = require("crypto-js");

// Ideally, this should be in a .env file and not committed/shared publicly.
// As this is a demonstration, I think it is safe to assume we are ok :)
const SECRET_KEY = "secret-key";

// Encryption used for the secret_name
function encrypt(text) {
    return CryptoJS.AES.encrypt(text, SECRET_KEY).toString();
}

// Decryption used to display the secret_username
function decrypt(ciphertext) {
    const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
}

module.exports = { encrypt, decrypt };
