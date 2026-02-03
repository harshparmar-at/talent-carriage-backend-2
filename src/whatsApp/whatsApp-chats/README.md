# WhatsApp Discrepancy Notification System

This module implements a WhatsApp-based interactive workflow for managers to review and resolve employee attendance discrepancies.

## Features

- ✅ Send employee discrepancy list to managers via WhatsApp
- ✅ Interactive buttons/lists for manager selection
- ✅ Display detailed employee attendance information
- ✅ Ignore or Resolve actions for each employee
- ✅ Status selection for resolved discrepancies
- ✅ Session management for multi-step conversations
- ✅ Automatic progression through employee list

## Architecture

```
whatsApp/
├── whatsapp.config.ts          # Configuration and env variables
├── types.ts                    # TypeScript interfaces
├── session-manager.ts          # In-memory session tracking
├── whatsapp.service.ts         # WhatsApp API integration
├── data-fetcher.service.ts     # Database queries
├── webhook-handler.ts          # Webhook event processing
├── workflow-orchestrator.ts    # Workflow coordination
├── whatsapp.controller.ts      # HTTP controllers
├── whatsapp.routes.ts          # Express routes
└── README.md                   # This file
```

## Setup Instructions

### 1. WhatsApp Business API Setup

1. **Create Meta Developer Account**
   - Go to https://developers.facebook.com/
   - Create a new app or use existing one
   - Add "WhatsApp" product to your app

2. **Get Required Credentials**
   - **Phone Number ID**: Found in WhatsApp > API Setup
   - **Access Token**: Generate a permanent token in WhatsApp > API Setup
   - **Verify Token**: You create this yourself (any random string)

3. **Create and Approve Message Templates**
   You need to create 3 templates in Meta Business Manager:
   
   **Template 1: Employee List**
   - Name: `employee_discrepancy_list`
   - Category: Utility
   - Language: English
   - Content: See screenshots provided
   
   **Template 2: Employee Detail**
   - Name: `employee_detail`
   - Category: Utility
   - Language: English
   - Content: See screenshots provided
   
   **Template 3: Status Selection**
   - Name: `status_selection`
   - Category: Utility
   - Language: English
   - Content: See screenshots provided

### 2. Environment Variables

Add these to your `.env` file:

```env
# WhatsApp Configuration
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id_here
WHATSAPP_ACCESS_TOKEN=your_access_token_here
WHATSAPP_VERIFY_TOKEN=talent-carriage-webhook-verify-token-2025
WHATSAPP_API_VERSION=v21.0
```

**Note**: The `WHATSAPP_VERIFY_TOKEN` can be any string you choose. You'll use this same value when configuring the webhook in Meta Developer Console.

### 3. Configure Webhook

1. **Expose your server publicly** (use ngrok for testing):
   ```bash
   ngrok http 7000
   ```

2. **Configure webhook in Meta Developer Console**:
   - Go to WhatsApp > Configuration
   - Click "Edit" on Webhook
   - Callback URL: `https://your-domain.com/api/whatsapp/webhook`
   - Verify Token: Use the same value as `WHATSAPP_VERIFY_TOKEN` in your .env
   - Subscribe to: `messages`

3. **Test webhook verification**:
   - Click "Verify and Save"
   - If successful, your webhook is configured!

### 4. Database Setup

The system uses the existing `attendance` table. Make sure you have:
- `isDiscrepancy` field
- `isManagerActionTaken` field
- Manager phone numbers (you may need to add this field)

**TODO**: Add `managerPhone` field to your database schema if not present.

## API Endpoints

### 1. Webhook Verification (GET)
```
GET /api/whatsapp/webhook
```
Used by WhatsApp to verify your webhook. Handled automatically.

### 2. Webhook Handler (POST)
```
POST /api/whatsapp/webhook
```
Receives all incoming messages and button clicks from WhatsApp. Handled automatically.

### 3. Trigger Workflow for Single Manager (POST)
```
POST /api/whatsapp/trigger
Content-Type: application/json

{
  "managerId": "M001",
  "managerName": "John Doe",
  "managerPhone": "919876543210",  // Include country code, no + or spaces
  "date": "2025-11-20"  // Optional, defaults to yesterday
}
```

**Response:**
```json
{
  "success": true,
  "message": "Workflow started for manager John Doe",
  "data": {
    "managerId": "M001",
    "managerName": "John Doe",
    "date": "2025-11-20"
  }
}
```

### 4. Trigger Workflow for All Managers (POST)
```
POST /api/whatsapp/trigger-all
Content-Type: application/json

{
  "date": "2025-11-20"  // Optional, defaults to yesterday
}
```

**Response:**
```json
{
  "success": true,
  "message": "Workflow started for all managers with discrepancies",
  "data": {
    "date": "2025-11-20"
  }
}
```

## Workflow Flow

1. **Manager receives employee list**
   - WhatsApp message with list of employees having discrepancies
   - Manager selects an employee

2. **Manager sees employee details**
   - Employee name, shift times, check-in/out times, grace periods, etc.
   - Two buttons: "Ignore" and "Resolve"

3. **Manager takes action**
   - **If Ignore**: Logs the action, moves to next employee
   - **If Resolve**: Shows status selection options

4. **Manager selects status** (if Resolve was clicked)
   - Present, Absent, Late Coming, Early Leaving, etc.
   - Logs the selected status

5. **Loop continues**
   - System shows next employee from the list
   - Repeats until all employees are processed

6. **Completion**
   - Manager receives completion message
   - Session is cleared

## Session Management

- **Storage**: In-memory (sessions cleared on server restart)
- **Timeout**: 30 minutes of inactivity
- **Tracking**: By manager phone number
- **State**: Current employee index, step, employee list

## Logging

All actions are logged to console:

```
[IGNORE] Manager John Doe (M001) clicked IGNORE for employee Jane Smith (E123)
[IGNORE] Attendance ID: att-uuid-123

[RESOLVE] Manager John Doe (M001) clicked RESOLVE for employee Bob Wilson (E456)
[RESOLVE] Attendance ID: att-uuid-456

[STATUS] Manager John Doe (M001) selected status: late_coming
[STATUS] Employee: Bob Wilson (E456)
[STATUS] Attendance ID: att-uuid-456
```

## Testing

### Test with cURL

```bash
# Trigger workflow for a manager
curl -X POST http://localhost:7000/api/whatsapp/trigger \
  -H "Content-Type: application/json" \
  -d '{
    "managerId": "M001",
    "managerName": "Test Manager",
    "managerPhone": "919876543210",
    "date": "2025-11-20"
  }'
```

### Test with Postman

1. Import the endpoints
2. Set up environment variables
3. Send test requests

## Troubleshooting

### Webhook not receiving messages
- Check ngrok is running and URL is correct
- Verify webhook is subscribed to "messages"
- Check WhatsApp Business API logs in Meta Developer Console

### Messages not sending
- Verify `WHATSAPP_ACCESS_TOKEN` is valid
- Check `WHATSAPP_PHONE_NUMBER_ID` is correct
- Ensure templates are approved
- Check WhatsApp API logs

### Session not found
- Session may have expired (30 min timeout)
- Server may have restarted (in-memory storage)
- Manager phone number may not match

### Database errors
- Ensure Prisma schema is up to date
- Run `npx prisma generate`
- Check database connection

## Future Enhancements

- [ ] Persistent session storage (Redis/Database)
- [ ] Support for multiple languages
- [ ] Analytics and reporting
- [ ] Scheduled daily triggers
- [ ] Manager phone number management
- [ ] Template message customization
- [ ] Bulk operations support

## Notes

- Phone numbers must include country code (e.g., 919876543210 for India)
- No spaces, dashes, or + symbols in phone numbers
- Templates must be approved by Meta before use
- WhatsApp has rate limits - be mindful of message volume
- Session data is lost on server restart (in-memory storage)
