import type { GpaParseResult, GpaScale } from '../types/assessment';

/**
 * GPA giriş alanındaki 0 silinememe bug'ını kökten çözen string ayrıştırıcı.
 * - Boş string ("") -> isEmpty: true, rawNumeric: null (eksik veri; ASLA 0 sayılmaz!)
 * - "0" veya "0,0" -> isEmpty: false, rawNumeric: 0, normalized4: 0 (gerçek sıfır!)
 * - Hem virgül (,) hem nokta (.) ondalık ayırıcı olarak desteklenir.
 * - 4'lük sistemde [0, 4], 100'lük sistemde [0, 100] aralığı doğrulanır.
 */
export function parseGpaInput(raw: string, scale: GpaScale): GpaParseResult {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return {
      isEmpty: true,
      isValid: true,
      rawNumeric: null,
      normalized4: null,
      error: null,
    };
  }

  // Yalnızca geçerli sayısal biçimi kabul et (virgül veya nokta ile ondalık)
  const normalizedStr = trimmed.replace(',', '.');
  if (!/^\d+(\.\d*)?$|^\.\d+$/.test(normalizedStr)) {
    return {
      isEmpty: false,
      isValid: false,
      rawNumeric: null,
      normalized4: null,
      error: 'Geçerli bir sayı girin (ör. 2,75 veya 3.50).',
    };
  }

  const num = Number(normalizedStr);
  if (!Number.isFinite(num)) {
    return {
      isEmpty: false,
      isValid: false,
      rawNumeric: null,
      normalized4: null,
      error: 'Geçersiz not ortalaması değeri.',
    };
  }

  const maxVal = scale === '4' ? 4 : 100;
  if (num < 0 || num > maxVal) {
    return {
      isEmpty: false,
      isValid: false,
      rawNumeric: null,
      normalized4: null,
      error:
        scale === '4'
          ? '4’lük sistemde not ortalaması 0 ile 4,00 arasında olmalıdır.'
          : '100’lük sistemde not ortalaması 0 ile 100 arasında olmalıdır.',
    };
  }

  let normalized4: number;
  if (scale === '4') {
    normalized4 = Number(num.toFixed(2));
  } else {
    // YÖK 100 -> 4 dönüşüm yaklaşımı: 0..50 -> 0..1.00, 50..100 -> 1.00..4.00
    if (num < 50) {
      normalized4 = Number(((num / 50) * 1.0).toFixed(2));
    } else {
      normalized4 = Number((1.0 + ((num - 50) / 50) * 3.0).toFixed(2));
    }
  }

  return {
    isEmpty: false,
    isValid: true,
    rawNumeric: num,
    normalized4,
    error: null,
  };
}

/**
 * Serbest sayısal string ayrıştırıcı (maaş veya YKS sırası için).
 * Boş string -> null; sıfır yazılmışsa gerçek 0.
 */
export function parseOptionalNumberInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/\./g, '').replace(/,/g, '.').replace(/\s+/g, '');
  if (cleaned === '') return null;
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : null;
}
