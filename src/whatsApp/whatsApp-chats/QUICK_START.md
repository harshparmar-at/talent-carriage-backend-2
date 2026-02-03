# Quick Start Guide

## Step 1: Add Environment Variables

Copy the variables from `.env.whatsapp.example` to your `.env` file and fill in the values:

```env
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_ACCESS_TOKEN=EAAxxxxxxxxxxxxxxxxx
WHATSAPP_VERIFY_TOKEN=talent-carriage-webhook-verify-token-2025
```

## Step 2: Get WhatsApp Credentials

### Phone Number ID
1. Go to https://developers.facebook.com/
2. Select your app
3. Go to WhatsApp > API Setup
4. Copy the "Phone number ID"

### Access Token
1. In the same page (WhatsApp > API Setup)
2. Click "Generate Access Token"
3. For production, create a permanent token (System User Token)
4. Copy the token

### Verify Token
- This is just a random string you create yourself
- Example: `talent-carriage-webhook-verify-token-2025`
- You'll use this when configuring the webhook

## Step 3: Configure Webhook (for Production)

### For Local Testing with ngrok:

```bash
# Install ngrok if you haven't
npm install -g ngrok

# Start your server
npm run dev

# In another terminal, start ngrok
ngrok http 7000

# Copy the HTTPS URL (e.g., https://abc123.ngrok.io)
```

### Configure in Meta Developer Console:

1. Go to WhatsApp > Configuration
2. Click "Edit" on Webhook
3. Enter:
   - **Callback URL**: `https://your-domain.com/api/whatsapp/webhook`
   - **Verify Token**: Same as your `WHATSAPP_VERIFY_TOKEN`
4. Click "Verify and Save"
5. Subscribe to "messages" field

## Step 4: Test the Integration

### Option 1: Test with Single Manager

```bash
curl -X POST http://localhost:7000/api/whatsapp/trigger \
  -H "Content-Type: application/json" \
  -d '{
    "managerId": "M001",
    "managerName": "John Doe",
    "managerPhone": "919876543210",
    "date": "2025-11-20"
  }'
```

### Option 2: Test with All Managers

```bash
curl -X POST http://localhost:7000/api/whatsapp/trigger-all \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2025-11-20"
  }'
```

## Step 5: Verify It Works

1. Check server logs for:
   ```
   [Workflow] Starting workflow for manager: John Doe (M001)
   [WhatsApp] Sending employee list to John Doe
   ```

2. Manager should receive WhatsApp message with employee list

3. Click on an employee name

4. You should see employee details with Ignore/Resolve buttons

5. Server logs will show:
   ```
   [Webhook] Received message from 919876543210
   [Webhook] Manager selected employee: Jane Smith (E123)
   ```

## Common Issues

### "WHATSAPP_PHONE_NUMBER_ID is not configured"
- Make sure you added the env variables to `.env` file
- Restart your server after adding env variables

### "Webhook verification failed"
- Check that `WHATSAPP_VERIFY_TOKEN` in .env matches what you entered in Meta Console
- Make sure your server is accessible (use ngrok for local testing)

### "No session found"
- Session expired (30 min timeout)
- Server was restarted (in-memory storage)
- Try triggering the workflow again

### Messages not sending
- Check if templates are approved in Meta Business Manager
- Verify access token is valid
- Check WhatsApp API logs in Meta Developer Console

## Next Steps

1. **Add Manager Phone Numbers**: Update your database to include manager phone numbers
2. **Approve Templates**: Create and approve WhatsApp message templates in Meta Business Manager
3. **Schedule Daily Triggers**: Set up a cron job to trigger workflow daily
4. **Monitor Logs**: Watch server logs for any errors or issues

## Support

For issues or questions:
1. Check the main README.md for detailed documentation
2. Review server logs for error messages
3. Check Meta Developer Console for WhatsApp API logs
