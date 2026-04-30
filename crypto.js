// 加密模块 - 使用AES-256-GCM
class CryptoManager {
  constructor() {
    this.algorithm = 'AES-GCM';
    this.keyLength = 256;
    this.iterations = 100000;
  }

  // 从密码派生密钥
  async deriveKey(password, salt) {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveBits', 'deriveKey']
    );

    return crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt,
        iterations: this.iterations,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: this.algorithm, length: this.keyLength },
      false,
      ['encrypt', 'decrypt']
    );
  }

  // 加密数据
  async encrypt(data, password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await this.deriveKey(password, salt);
    const encoder = new TextEncoder();

    const encrypted = await crypto.subtle.encrypt(
      { name: this.algorithm, iv: iv },
      key,
      encoder.encode(data)
    );

    // 组合：salt + iv + encrypted
    const result = new Uint8Array(salt.length + iv.length + encrypted.byteLength);
    result.set(salt, 0);
    result.set(iv, salt.length);
    result.set(new Uint8Array(encrypted), salt.length + iv.length);

    return btoa(String.fromCharCode(...result));
  }

  // 解密数据
  async decrypt(encryptedData, password) {
    const data = Uint8Array.from(atob(encryptedData), c => c.charCodeAt(0));
    const salt = data.slice(0, 16);
    const iv = data.slice(16, 28);
    const encrypted = data.slice(28);

    const key = await this.deriveKey(password, salt);

    const decrypted = await crypto.subtle.decrypt(
      { name: this.algorithm, iv: iv },
      key,
      encrypted
    );

    return new TextDecoder().decode(decrypted);
  }

  // 计算密码哈希（用于验证）
  async hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // 验证密码强度
  validatePasswordStrength(password) {
    const requirements = {
      minLength: password.length >= 8,
      hasLetter: /[a-zA-Z]/.test(password),
      hasNumber: /[0-9]/.test(password)
    };

    const isValid = requirements.minLength;
    const strength = this.calculateStrength(requirements);

    return {
      isValid,
      strength,
      requirements,
      message: isValid ? '密码强度合格' : '密码至少需要8位'
    };
  }

  // 计算密码强度
  calculateStrength(requirements) {
    let score = 0;
    if (requirements.minLength) score++;
    if (requirements.hasLetter) score++;
    if (requirements.hasNumber) score++;
    
    if (score <= 1) return 'weak';
    if (score === 2) return 'medium';
    return 'strong';
  }
}

// 创建全局实例
const cryptoManager = new CryptoManager();
