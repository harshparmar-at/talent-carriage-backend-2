/**
 * Normalize phone number for WhatsApp or database usage
 *
 * @param phone - Phone number to normalize
 * @param forDatabase - If true, returns 10-digit format (strips country code). If false, returns 12-digit format (adds country code). Default: false (WhatsApp format)
 *
 * Examples:
 * - normalizePhoneNumber("916354438006") -> "916354438006" (WhatsApp format)
 * - normalizePhoneNumber("6354438006") -> "916354438006" (WhatsApp format)
 * - normalizePhoneNumber("916354438006", true) -> "6354438006" (DB format)
 * - normalizePhoneNumber("6354438006", true) -> "6354438006" (DB format)
 */
export function normalizePhoneNumber(phone: string, forDatabase: boolean = false): string {
	if (!phone) return '';

	// Remove all non-digit characters
	let cleaned = phone.replace(/\D/g, '');

	if (forDatabase) {
		// Database format: 10 digits without country code
		if (cleaned.length === 12 && cleaned.startsWith('91')) {
			cleaned = cleaned.substring(2); // Strip '91' prefix
		}
	} else {
		if (cleaned.length === 10) {
			cleaned = `91${cleaned}`;
		}
	}

	return cleaned;
}
