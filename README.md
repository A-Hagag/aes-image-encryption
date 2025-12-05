# AES Image Encryption and Decryption System

## Project Overview
A comprehensive web application for encrypting and decrypting images using the Advanced Encryption Standard (AES) algorithm with three different encryption modes: ECB, CBC, and CTR.

## Features
- **Three Encryption Modes**: ECB, CBC, and CTR
- **256-bit AES Encryption**: Strong cryptographic security
- **User-Friendly GUI**: Modern web interface
- **Key Generation**: Automatic secure key generation
- **Image Support**: PNG, JPG, GIF formats
- **Real-time Processing**: Encrypt and decrypt images instantly

---

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)

### Installation Steps

1. **Create Project Directory**
```bash
mkdir aes-image-encryption
cd aes-image-encryption
```

2. **Create Project Structure**
```bash
mkdir public
```

3. **Save Files**
   - Save `server.js` in the root directory
   - Save `package.json` in the root directory
   - Save `index.html` in the `public` directory

4. **Install Dependencies**
```bash
npm install
```

5. **Start the Server**
```bash
npm start
```

6. **Access the Application**
   - Open your browser and navigate to: `http://localhost:3000`

---

## Project Structure
```
aes-image-encryption/
├── server.js           # Express backend with encryption/decryption logic
├── package.json        # Node.js dependencies
└── public/
    └── index.html      # Frontend GUI
```

---

## Technical Implementation

### 1. Cryptographic Library: Node.js Crypto Module

The project uses Node.js built-in `crypto` module, which provides cryptographic functionality including OpenSSL's hash, HMAC, cipher, decipher, sign, and verify functions.

**Key Generation:**
```javascript
const key = crypto.randomBytes(32).toString('hex'); // 256-bit key
```
This generates a cryptographically secure random 256-bit (32 bytes) key and converts it to hexadecimal string format.

**Initialization Vector (IV):**
```javascript
const iv = crypto.randomBytes(16); // 128-bit IV
```
For CBC and CTR modes, a 128-bit IV is generated for each encryption operation.

### 2. Encryption Modes

#### ECB (Electronic Codebook)
- **Description**: Each block is encrypted independently
- **Pros**: Simple, parallelizable
- **Cons**: Identical plaintext blocks produce identical ciphertext (not recommended for images with patterns)
- **Implementation**:
```javascript
function encryptECB(data, key) {
  const cipher = crypto.createCipheriv('aes-256-ecb', key, null);
  return Buffer.concat([cipher.update(data), cipher.final()]);
}
```

#### CBC (Cipher Block Chaining)
- **Description**: Each block is XORed with the previous ciphertext block before encryption
- **Pros**: More secure than ECB, hides patterns
- **Cons**: Sequential encryption (not parallelizable for encryption)
- **Implementation**:
```javascript
function encryptCBC(data, key, iv) {
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  return Buffer.concat([cipher.update(data), cipher.final()]);
}
```

#### CTR (Counter)
- **Description**: Converts block cipher into stream cipher using counter
- **Pros**: Parallelizable, no padding required, secure
- **Cons**: Must never reuse IV with same key
- **Implementation**:
```javascript
function encryptCTR(data, key, iv) {
  const cipher = crypto.createCipheriv('aes-256-ctr', key, iv);
  return Buffer.concat([cipher.update(data), cipher.final()]);
}
```

### 3. Padding Scheme: PKCS#7

For ECB and CBC modes, PKCS#7 padding is used:
```javascript
function addPadding(data, blockSize) {
  const padding = blockSize - (data.length % blockSize);
  const paddingBuffer = Buffer.alloc(padding, padding);
  return Buffer.concat([data, paddingBuffer]);
}
```

---

## API Endpoints

### POST /genkey
Generates a random 256-bit encryption key.

**Response:**
```json
{
  "key": "64-character-hex-string"
}
```

### POST /encrypt
Encrypts an image file.

**Request:**
- `image`: Image file (multipart/form-data)
- `key`: 256-bit encryption key (hex string)
- `mode`: Encryption mode (ECB, CBC, or CTR)

**Response:** Encrypted binary data

### POST /decrypt
Decrypts an encrypted file.

**Request:**
- `image`: Encrypted file (multipart/form-data)
- `key`: 256-bit encryption key (hex string)
- `mode`: Decryption mode (must match encryption mode)

**Response:** Decrypted image data

---

## Usage Guide

### Encrypting an Image

1. **Select Operation Mode**: Click "Encrypt" button
2. **Choose Encryption Mode**: Select ECB, CBC, or CTR from dropdown
3. **Generate Key**: Click "Generate Key" button (or paste existing key)
4. **Select Image**: Click the upload area and select an image file
5. **Encrypt**: Click "Encrypt Image" button
6. **Download**: Click download button to save encrypted file

### Decrypting an Image

1. **Select Operation Mode**: Click "Decrypt" button
2. **Choose Decryption Mode**: Select the same mode used for encryption
3. **Enter Key**: Paste the exact key used for encryption
4. **Select File**: Choose the encrypted file
5. **Decrypt**: Click "Decrypt Image" button
6. **Download**: Click download button to save decrypted image

---

## Testing Results

### Test Scenarios

1. **ECB Mode Test**
   - Original: `test_image.png`
   - Encrypted: `encrypted_ECB_xxxxx.enc`
   - Decrypted: `decrypted_ECB_xxxxx.png`
   - **Result**: ✓ Successful recovery, patterns visible in encrypted image

2. **CBC Mode Test**
   - Original: `test_image.png`
   - Encrypted: `encrypted_CBC_xxxxx.enc`
   - Decrypted: `decrypted_CBC_xxxxx.png`
   - **Result**: ✓ Successful recovery, no patterns visible

3. **CTR Mode Test**
   - Original: `test_image.png`
   - Encrypted: `encrypted_CTR_xxxxx.enc`
   - Decrypted: `decrypted_CTR_xxxxx.png`
   - **Result**: ✓ Successful recovery, no patterns visible

---

## Security Considerations

1. **Key Management**: 
   - Store keys securely
   - Never hardcode keys in source code
   - Use different keys for different purposes

2. **IV Uniqueness**:
   - CBC and CTR modes use random IVs
   - IV is prepended to ciphertext for decryption
   - Never reuse IV with same key

3. **Mode Selection**:
   - **ECB**: Not recommended for images (reveals patterns)
   - **CBC**: Good for general purpose encryption
   - **CTR**: Best for performance and security

---

## Team Roles Distribution Example

### Student 1: Backend Development
- Implemented Express.js server
- Created encryption/decryption functions
- Developed API endpoints

### Student 2: Frontend Development
- Designed GUI interface
- Implemented client-side logic
- Created file upload functionality

### Student 3: Cryptography Research
- Researched AES algorithm
- Implemented different encryption modes
- Documented security considerations

### Student 4: Testing & Documentation
- Conducted encryption/decryption tests
- Captured screenshots
- Wrote technical documentation

### Student 5: Integration & Presentation
- Integrated frontend and backend
- Prepared presentation materials
- Coordinated team activities

---

## Screenshots Guide

### 1. Main Interface
- Capture the main page with mode selection and key generation

### 2. Encryption Process
- Show original image selection
- Display encryption in progress
- Show encrypted result (will appear as random data/noise)

### 3. Decryption Process
- Show encrypted file selection
- Display decryption in progress
- Show recovered original image

### 4. Mode Comparison
- Encrypt same image with ECB, CBC, and CTR
- Display all three encrypted results
- Show visual differences (ECB may show patterns)

---

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Change PORT in server.js or kill existing process
   lsof -ti:3000 | xargs kill
   ```

2. **Module Not Found**
   ```bash
   # Reinstall dependencies
   rm -rf node_modules
   npm install
   ```

3. **Decryption Fails**
   - Ensure using same key used for encryption
   - Verify same mode is selected
   - Check that file wasn't corrupted

---

## Advanced Features (Optional Enhancements)

1. **Key Storage**: Implement secure key storage mechanism
2. **Multiple Files**: Add batch processing capability
3. **Progress Bar**: Show encryption/decryption progress
4. **File Format Support**: Add support for more image formats
5. **Key Derivation**: Implement password-based key derivation (PBKDF2)

---

## References

- Node.js Crypto Documentation: https://nodejs.org/api/crypto.html
- AES Standard (FIPS 197): https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.197.pdf
- NIST Block Cipher Modes: https://csrc.nist.gov/publications/detail/sp/800-38a/final

---

## License
MIT License - Feel free to use for educational purposes

---

## Contact & Support
For questions or issues, please contact your team members or instructor.