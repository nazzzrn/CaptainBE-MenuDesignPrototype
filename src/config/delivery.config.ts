export interface DeliveryDetails {
  fullName: string;
  phone: string;
  address: string;
  landmark: string;
  postalCode: string;
  deliveryNote: string;
}

export const EMPTY_DELIVERY_DETAILS: DeliveryDetails = {
  fullName: '',
  phone: '',
  address: '',
  landmark: '',
  postalCode: '',
  deliveryNote: '',
};

export type DeliveryFieldId = keyof DeliveryDetails;

export interface DeliveryFieldConfig {
  id: DeliveryFieldId;
  required: boolean;
  label: { en: string; ar: string };
  placeholder: { en: string; ar: string };
  inputType: 'text' | 'tel' | 'textarea';
  inputMode?: 'text' | 'tel' | 'numeric';
  autoComplete?: string;
}

/**
 * Centralized delivery form configuration.
 * Edit countryCode, phoneDigits, postalCodeRequired, or fields[] here
 * to adapt for other countries, area dropdowns, or dine-in table numbers.
 */
export const DELIVERY_FORM_CONFIG = {
  countryCode: '+965',
  phoneDigits: 8,
  postalCodeRequired: true,
  fields: [
    {
      id: 'fullName',
      required: true,
      label: { en: 'Full name', ar: 'الاسم الكامل' },
      placeholder: { en: 'e.g. Fatima Al-Mutairi', ar: 'مثال: فاطمة المطيري' },
      inputType: 'text',
      inputMode: 'text',
      autoComplete: 'name',
    },
    {
      id: 'phone',
      required: true,
      label: { en: 'Phone number', ar: 'رقم الهاتف' },
      placeholder: { en: '5123 4567', ar: '5123 4567' },
      inputType: 'tel',
      inputMode: 'numeric',
      autoComplete: 'tel-national',
    },
    {
      id: 'address',
      required: true,
      label: { en: 'Address', ar: 'العنوان' },
      placeholder: {
        en: 'Building / House no., Street, Block, Area (e.g. Bldg 14, St 5, Block 3, Salmiya)',
        ar: 'رقم المبنى / المنزل، الشارع، القطعة، المنطقة (مثال: مبنى ١٤، شارع ٥، قطعة ٣، السالمية)',
      },
      inputType: 'textarea',
      inputMode: 'text',
      autoComplete: 'street-address',
    },
    {
      id: 'landmark',
      required: false,
      label: { en: 'Landmark', ar: 'معلم قريب' },
      placeholder: { en: 'e.g. Opposite City Mall', ar: 'مثال: مقابل سيتي مول' },
      inputType: 'text',
      inputMode: 'text',
      autoComplete: 'off',
    },
    {
      id: 'postalCode',
      required: true,
      label: { en: 'PIN / Postal code', ar: 'الرمز البريدي' },
      placeholder: { en: 'e.g. 22001', ar: 'مثال: 22001' },
      inputType: 'text',
      inputMode: 'numeric',
      autoComplete: 'postal-code',
    },
    {
      id: 'deliveryNote',
      required: false,
      label: { en: 'Delivery note', ar: 'ملاحظات التوصيل' },
      placeholder: { en: 'e.g. Call when you arrive', ar: 'مثال: اتصل عند الوصول' },
      inputType: 'text',
      inputMode: 'text',
      autoComplete: 'off',
    },
  ] as DeliveryFieldConfig[],
};

export function validateDeliveryField(
  id: DeliveryFieldId,
  value: string,
  lang: 'en' | 'ar'
): string | null {
  const trimmed = value.trim();

  if (id === 'fullName') {
    if (!trimmed) {
      return lang === 'ar'
        ? 'يرجى إدخال الاسم الكامل'
        : 'Enter your full name';
    }
    return null;
  }

  if (id === 'phone') {
    const digits = trimmed.replace(/\D/g, '');
    if (!digits) {
      return lang === 'ar'
        ? 'يرجى إدخال رقم الهاتف'
        : 'Enter a valid phone number';
    }
    if (digits.length !== DELIVERY_FORM_CONFIG.phoneDigits) {
      return lang === 'ar'
        ? `أدخل رقم هاتف صحيح مكوّن من ${DELIVERY_FORM_CONFIG.phoneDigits} أرقام`
        : `Enter a valid ${DELIVERY_FORM_CONFIG.phoneDigits}-digit phone number`;
    }
    return null;
  }

  if (id === 'address') {
    if (!trimmed) {
      return lang === 'ar'
        ? 'يرجى إدخال عنوان التوصيل'
        : 'Enter your delivery address';
    }
    return null;
  }

  if (id === 'postalCode') {
    const isReq = DELIVERY_FORM_CONFIG.postalCodeRequired;
    if (isReq && !trimmed) {
      return lang === 'ar'
        ? 'يرجى إدخال الرمز البريدي'
        : 'Enter a valid PIN / postal code';
    }
    if (trimmed && !/^\d{4,10}$/.test(trimmed.replace(/\s+/g, ''))) {
      return lang === 'ar'
        ? 'أدخل رمزاً بريدياً رقمياً صحيحاً'
        : 'Enter a valid numeric PIN / postal code';
    }
    return null;
  }

  return null;
}

export function formatShortAddress(details: DeliveryDetails): string {
  const clean = details.address.replace(/\s+/g, ' ').trim();
  if (clean.length <= 56) return clean;
  return `${clean.slice(0, 53).trimEnd()}…`;
}
