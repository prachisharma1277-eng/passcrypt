class HillCipher {
    constructor() {
        this.alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        this.mod = 26;
    }

    // Convert text to uppercase and remove non-alphabetic characters
    prepareText(text) {
        return text.toUpperCase().replace(/[^A-Z]/g, '');
    }

    // Convert letter to number (A=0, B=1, ..., Z=25)
    letterToNumber(letter) {
        return this.alphabet.indexOf(letter);
    }

    // Convert number to letter
    numberToLetter(number) {
        return this.alphabet[number % this.mod];
    }

    // Parse key string to 2x2 matrix
    parseKey(keyString) {
        const numbers = keyString.split(',').map(n => parseInt(n.trim()));
        if (numbers.length !== 4 || numbers.some(isNaN)) {
            throw new Error('Key must contain exactly 4 numbers separated by commas');
        }
        return [
            [numbers[0], numbers[1]],
            [numbers[2], numbers[3]]
        ];
    }

    // Calculate modular inverse using Extended Euclidean Algorithm
    modInverse(a, m) {
        a = ((a % m) + m) % m;
        for (let x = 1; x < m; x++) {
            if ((a * x) % m === 1) {
                return x;
            }
        }
        throw new Error('Modular inverse does not exist. Key matrix is not invertible.');
    }

    // Calculate determinant of 2x2 matrix
    determinant(matrix) {
        return (matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0]) % this.mod;
    }

    // Calculate inverse of 2x2 matrix
    inverseMatrix(matrix) {
        const det = this.determinant(matrix);
        const detInv = this.modInverse(det, this.mod);
        
        const adjugate = [
            [matrix[1][1], -matrix[0][1]],
            [-matrix[1][0], matrix[0][0]]
        ];

        return [
            [
                ((adjugate[0][0] * detInv) % this.mod + this.mod) % this.mod,
                ((adjugate[0][1] * detInv) % this.mod + this.mod) % this.mod
            ],
            [
                ((adjugate[1][0] * detInv) % this.mod + this.mod) % this.mod,
                ((adjugate[1][1] * detInv) % this.mod + this.mod) % this.mod
            ]
        ];
    }

    // Multiply 2x2 matrix with 2x1 vector
    multiplyMatrixVector(matrix, vector) {
        return [
            (matrix[0][0] * vector[0] + matrix[0][1] * vector[1]) % this.mod,
            (matrix[1][0] * vector[0] + matrix[1][1] * vector[1]) % this.mod
        ];
    }

    // Encrypt text using Hill cipher
    encrypt(text, keyString) {
        try {
            const preparedText = this.prepareText(text);
            if (preparedText.length === 0) {
                throw new Error('No valid letters found in password');
            }

            const keyMatrix = this.parseKey(keyString);
            let encrypted = '';

            // Process text in pairs (2 characters at a time)
            for (let i = 0; i < preparedText.length; i += 2) {
                // If odd number of characters, pad with 'X'
                const char1 = preparedText[i];
                const char2 = (i + 1 < preparedText.length) ? preparedText[i + 1] : 'X';

                const vector = [
                    this.letterToNumber(char1),
                    this.letterToNumber(char2)
                ];

                const encryptedVector = this.multiplyMatrixVector(keyMatrix, vector);
                encrypted += this.numberToLetter(encryptedVector[0]);
                encrypted += this.numberToLetter(encryptedVector[1]);
            }

            return encrypted;
        } catch (error) {
            throw error;
        }
    }

    // Decrypt text using Hill cipher
    decrypt(text, keyString) {
        try {
            const preparedText = this.prepareText(text);
            if (preparedText.length === 0) {
                throw new Error('No valid letters found in encrypted text');
            }

            if (preparedText.length % 2 !== 0) {
                throw new Error('Encrypted text must have even number of characters');
            }

            const keyMatrix = this.parseKey(keyString);
            const inverseKeyMatrix = this.inverseMatrix(keyMatrix);
            let decrypted = '';

            // Process text in pairs
            for (let i = 0; i < preparedText.length; i += 2) {
                const char1 = preparedText[i];
                const char2 = preparedText[i + 1];

                const vector = [
                    this.letterToNumber(char1),
                    this.letterToNumber(char2)
                ];

                const decryptedVector = this.multiplyMatrixVector(inverseKeyMatrix, vector);
                decrypted += this.numberToLetter(decryptedVector[0]);
                decrypted += this.numberToLetter(decryptedVector[1]);
            }

            // Remove padding 'X' at the end if it was added during encryption
            if (decrypted.endsWith('X') && decrypted.length > 1) {
                decrypted = decrypted.slice(0, -1);
            }

            return decrypted;
        } catch (error) {
            throw error;
        }
    }
}

// Initialize Hill Cipher instance
const hillCipher = new HillCipher();

// DOM elements
const passwordInput = document.getElementById('password');
const keyInput = document.getElementById('key');
const encryptBtn = document.getElementById('encryptBtn');
const decryptBtn = document.getElementById('decryptBtn');
const clearBtn = document.getElementById('clearBtn');
const resultTextarea = document.getElementById('result');

// Event listeners
encryptBtn.addEventListener('click', () => {
    try {
        const password = passwordInput.value;
        const key = keyInput.value;

        if (!password) {
            alert('Please enter a password');
            return;
        }

        if (!key) {
            alert('Please enter an encryption key');
            return;
        }

        const encrypted = hillCipher.encrypt(password, key);
        resultTextarea.value = encrypted;
        resultTextarea.style.borderColor = '#667eea';
    } catch (error) {
        alert('Encryption Error: ' + error.message);
        resultTextarea.value = '';
    }
});

decryptBtn.addEventListener('click', () => {
    try {
        const encryptedText = resultTextarea.value || passwordInput.value;
        const key = keyInput.value;

        if (!encryptedText) {
            alert('Please enter encrypted text');
            return;
        }

        if (!key) {
            alert('Please enter an encryption key');
            return;
        }

        const decrypted = hillCipher.decrypt(encryptedText, key);
        resultTextarea.value = decrypted;
        resultTextarea.style.borderColor = '#f5576c';
    } catch (error) {
        alert('Decryption Error: ' + error.message);
        resultTextarea.value = '';
    }
});

clearBtn.addEventListener('click', () => {
    passwordInput.value = '';
    keyInput.value = '2,1,3,4';
    resultTextarea.value = '';
    resultTextarea.style.borderColor = '#e0e0e0';
});

// Allow Enter key to trigger encryption
passwordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        encryptBtn.click();
    }
});

keyInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        encryptBtn.click();
    }
});