const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

app.use(express.json());
app.use(express.static('public'));

// Serve the main HTML page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Generate a random 256-bit encryption key
app.post('/genkey', (req, res) => {
  try {
    const key = crypto.randomBytes(32).toString('hex'); // 256-bit key
    res.json({ key });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate key: ' + error.message });
  }
});

// Encrypt image endpoint
app.post('/encrypt', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided' });
    }

    const { key, mode } = req.body;
    
    if (!key || key.length !== 64) {
      return res.status(400).json({ error: 'Invalid key. Must be 64 hex characters (256 bits)' });
    }

    const keyBuffer = Buffer.from(key, 'hex');
    const imageData = req.file.buffer;

    let encrypted;
    let iv;

    switch (mode) {
      case 'ECB':
        encrypted = encryptECB(imageData, keyBuffer);
        break;
      case 'CBC':
        iv = crypto.randomBytes(16);
        encrypted = encryptCBC(imageData, keyBuffer, iv);
        // Prepend IV to encrypted data for later decryption
        encrypted = Buffer.concat([iv, encrypted]);
        break;
      case 'CTR':
        iv = crypto.randomBytes(16);
        encrypted = encryptCTR(imageData, keyBuffer, iv);
        // Prepend IV to encrypted data for later decryption
        encrypted = Buffer.concat([iv, encrypted]);
        break;
      default:
        return res.status(400).json({ error: 'Invalid encryption mode' });
    }

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="encrypted_${mode}_${Date.now()}.enc"`);
    res.send(encrypted);
  } catch (error) {
    res.status(500).json({ error: 'Encryption failed: ' + error.message });
  }
});

// Decrypt image endpoint
app.post('/decrypt', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No encrypted file provided' });
    }

    const { key, mode } = req.body;
    
    if (!key || key.length !== 64) {
      return res.status(400).json({ error: 'Invalid key. Must be 64 hex characters (256 bits)' });
    }

    const keyBuffer = Buffer.from(key, 'hex');
    let encryptedData = req.file.buffer;
    let iv;
    let decrypted;

    switch (mode) {
      case 'ECB':
        decrypted = decryptECB(encryptedData, keyBuffer);
        break;
      case 'CBC':
        // Extract IV from the first 16 bytes
        iv = encryptedData.slice(0, 16);
        encryptedData = encryptedData.slice(16);
        decrypted = decryptCBC(encryptedData, keyBuffer, iv);
        break;
      case 'CTR':
        // Extract IV from the first 16 bytes
        iv = encryptedData.slice(0, 16);
        encryptedData = encryptedData.slice(16);
        decrypted = decryptCTR(encryptedData, keyBuffer, iv);
        break;
      default:
        return res.status(400).json({ error: 'Invalid decryption mode' });
    }

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `attachment; filename="decrypted_${mode}_${Date.now()}.png"`);
    res.send(decrypted);
  } catch (error) {
    res.status(500).json({ error: 'Decryption failed: ' + error.message });
  }
});

// AES-256-ECB Encryption
function encryptECB(data, key) {
  const blockSize = 16;
  const paddedData = addPadding(data, blockSize);
  const cipher = crypto.createCipheriv('aes-256-ecb', key, null);
  cipher.setAutoPadding(false);
  return Buffer.concat([cipher.update(paddedData), cipher.final()]);
}

// AES-256-ECB Decryption
function decryptECB(data, key) {
  const decipher = crypto.createDecipheriv('aes-256-ecb', key, null);
  decipher.setAutoPadding(false);
  const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
  return removePadding(decrypted);
}

// AES-256-CBC Encryption
function encryptCBC(data, key, iv) {
  const blockSize = 16;
  const paddedData = addPadding(data, blockSize);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  cipher.setAutoPadding(false);
  return Buffer.concat([cipher.update(paddedData), cipher.final()]);
}

// AES-256-CBC Decryption
function decryptCBC(data, key, iv) {
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  decipher.setAutoPadding(false);
  const decrypted = Buffer.concat([decipher.update(data), decipher.final()]);
  return removePadding(decrypted);
}

// AES-256-CTR Encryption
function encryptCTR(data, key, iv) {
  const cipher = crypto.createCipheriv('aes-256-ctr', key, iv);
  return Buffer.concat([cipher.update(data), cipher.final()]);
}

// AES-256-CTR Decryption
function decryptCTR(data, key, iv) {
  const decipher = crypto.createDecipheriv('aes-256-ctr', key, iv);
  return Buffer.concat([decipher.update(data), decipher.final()]);
}

// PKCS7 Padding
function addPadding(data, blockSize) {
  const padding = blockSize - (data.length % blockSize);
  const paddingBuffer = Buffer.alloc(padding, padding);
  return Buffer.concat([data, paddingBuffer]);
}

// Remove PKCS7 Padding
function removePadding(data) {
  const paddingLength = data[data.length - 1];
  return data.slice(0, data.length - paddingLength);
}

app.listen(PORT, () => {
  console.log(`AES Image Encryption Server running on http://localhost:${PORT}`);
  console.log('Open your browser and navigate to the URL above');
});