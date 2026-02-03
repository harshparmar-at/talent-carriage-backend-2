export const whatsappConfig = {
	phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
	accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
	verifyToken: process.env.WHATSAPP_VERIFY_TOKEN || 'talent-carriage-webhook-verify-token-2025',
	apiVersion: process.env.WHATSAPP_API_VERSION || 'v21.0',
	apiUrl: 'https://graph.facebook.com'
};

export const validateWhatsAppConfig = () => {
	if (!whatsappConfig.phoneNumberId) {
		throw new Error('WHATSAPP_PHONE_NUMBER_ID is not configured');
	}
	if (!whatsappConfig.accessToken) {
		throw new Error('WHATSAPP_ACCESS_TOKEN is not configured');
	}
};
