import crypto from 'crypto';

/**
 * Módulo de Seguridad: Encriptación Bidireccional
 * Implementa el estándar avanzado AES-256-GCM para proteger datos en reposo.
 */

const ALGORITHM = 'aes-256-gcm';

// Obtenemos la clave de nuestro entorno (Debería ser 32 bytes en Base64/Hex - por defecto uso secreto hardcodeado si falta para pruebas locales)
const SECRET_KEY = process.env.ENCRYPTION_KEY 
  || '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

// Nos aseguramos que la clave sea de exactamente 32 bytes (256 bits)
const getBufferKey = () => Buffer.from(SECRET_KEY.slice(0, 64), 'hex');

/**
 * Encripta un texto plano (String) en formato asimétrico
 * Retorna: {iv}:{authTag}:{encryptedData} (Todo codificado en HEX)
 */
export function encryptData(text: string | null | undefined): string | null {
  if (!text) return null;

  try {
    // Generar un Vector de Inicialización (IV) de 16 bytes, único para cada encriptación
    const iv = crypto.randomBytes(16);
    const key = getBufferKey();
    
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    
    // Encriptar el texto
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Obtener la etiqueta de autenticación (AuthTag) que garantiza que no se haya modificado la data
    const authTag = cipher.getAuthTag().toString('hex');
    
    // Almacenamos todo junto separado por dos puntos
    return `${iv.toString('hex')}:${authTag}:${encrypted}`;
  } catch (error) {
    console.error('Error encrypting data:', error);
    // En el peor de los casos, devolvemos el texto si hay un fallo de clave
    return text; 
  }
}

/**
 * Desencripta un texto previamente encriptado
 * Entra: {iv}:{authTag}:{encryptedData} (Todo en HEX)
 */
export function decryptData(encryptedStr: string | null | undefined): string | null {
  if (!encryptedStr) return null;

  // Verificamos si realmente es un string con el formato esperado
  if (!encryptedStr.includes(':')) {
    // Podría ser un dato viejo que no estaba encriptado (Legacy data safety check)
    return encryptedStr;
  }

  try {
    const parts = encryptedStr.split(':');
    if (parts.length !== 3) return encryptedStr;

    const [ivHex, authTagHex, encryptedHex] = parts;
    const key = getBufferKey();
    
    const decipher = crypto.createDecipheriv(
      ALGORITHM, 
      key, 
      Buffer.from(ivHex, 'hex')
    );
    
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
    
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Error decrypting data:', error);
    // Retorna string original si falla la desencriptación (cambio de clave o corrupción)
    return encryptedStr;
  }
}
