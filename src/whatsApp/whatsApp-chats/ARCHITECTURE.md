# Architecture Overview

## System Components

```
┌─────────────────────────────────────────────────────────────────┐
│                         WhatsApp Module                          │
└─────────────────────────────────────────────────────────────────┘

┌──────────────────┐     ┌──────────────────┐     ┌──────────────┐
│   HTTP Routes    │────▶│   Controllers    │────▶│  Orchestrator│
│ whatsapp.routes  │     │whatsapp.controller│     │   workflow   │
└──────────────────┘     └──────────────────┘     └──────────────┘
                                                           │
                                                           ▼
┌──────────────────┐     ┌──────────────────┐     ┌──────────────┐
│  Webhook Handler │◀────│ WhatsApp Service │◀────│ Data Fetcher │
│  webhook-handler │     │ whatsapp.service │     │data-fetcher  │
└──────────────────┘     └──────────────────┘     └──────────────┘
         │                        │                        │
         ▼                        ▼                        ▼
┌──────────────────┐     ┌──────────────────┐     ┌──────────────┐
│ Session Manager  │     │  WhatsApp API    │     │   Database   │
│ session-manager  │     │  (Meta/Facebook) │     │   (Prisma)   │
└──────────────────┘     └──────────────────┘     └──────────────┘
```

## Data Flow

### 1. Trigger Workflow (Manual)

```
User/Cron
   │
   ▼
POST /api/whatsapp/trigger
   │
   ▼
whatsapp.controller.triggerWorkflow()
   │
   ▼
workflowOrchestrator.startWorkflowForManager()
   │
   ├──▶ dataFetcherService.getEmployeeDiscrepancies()
   │    └──▶ Database Query
   │
   ├──▶ sessionManager.createSession()
   │    └──▶ In-Memory Storage
   │
   └──▶ whatsappService.sendEmployeeList()
        └──▶ WhatsApp API
             └──▶ Manager's Phone
```

### 2. Manager Interaction (Webhook)

```
Manager clicks button in WhatsApp
   │
   ▼
WhatsApp API sends webhook
   │
   ▼
POST /api/whatsapp/webhook
   │
   ▼
webhookHandler.handleWebhook()
   │
   ▼
webhookHandler.processMessage()
   │
   ├──▶ Employee Selection
   │    ├──▶ sessionManager.getSession()
   │    ├──▶ sessionManager.updateSession()
   │    └──▶ whatsappService.sendEmployeeDetail()
   │
   ├──▶ Change Employee Action
   │    ├──▶ console.log("[CHANGE_EMPLOYEE] ...")
   │    └──▶ Return to employee list
   │
   ├──▶ Resolve Action
   │    ├──▶ console.log("[RESOLVE] ...")
   │    └──▶ whatsappService.sendStatusSelection()
   │
   └──▶ Status Selection
        ├──▶ console.log("[STATUS] ...")
        └──▶ Move to next employee
```

## Session State Machine

```
┌─────────────────┐
│  Session Start  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ employee_list   │◀─────────┐
│ (Send list)     │          │
└────────┬────────┘          │
         │                   │
         │ Manager selects   │
         │ employee          │
         ▼                   │
┌─────────────────┐          │
│employee_detail  │          │
│(Show details +  │          │
│ actions)        │          │
└────────┬────────┘          │
         │                   │
         ├──▶ Change Employee ──┤ Returns to list
         │                   │ Yes: Loop back
         │                   │ No: Complete
         ▼                   │
┌─────────────────┐          │
│status_selection │          │
│(Select status)  │          │
└────────┬────────┘          │
         │                   │
         └───────────────────┘
                   │
                   │ No more employees
                   ▼
         ┌─────────────────┐
         │   Completion    │
         │ (Clear session) │
         └─────────────────┘
```

## Message Templates

### Template 1: Employee List
```
┌─────────────────────────────────────┐
│ Hello {name}, We have found some    │
│ discrepancies amongst your          │
│ employees. Below is the list of the │
│ employees: Please check and proceed │
│ with it.                            │
│                                     │
│ 👤 Parshva                          │
│ 👤 Akshat                           │
│ 📋 Select Employee                  │
└─────────────────────────────────────┘
```

### Template 2: Employee Detail
```
┌─────────────────────────────────────┐
│ {name}                              │
│                                     │
│ Employee name: {employee_name}      │
│ Employee Shift: {employee_shift}    │
│ Employee Shift Start Time: {...}   │
│ Employee Shift End Time: {...}     │
│ Employee Check In Time: {...}      │
│ Employee Check Out Time: {...}     │
│ Late Grace: {late_grace} min       │
│ Early Grace: {early_grace} min     │
│ Employee Current Status: {...}     │
│ Employee Expected Status: {...}    │
│                                     │
│ Please select one option from below │
│ to continue.                        │
│                                     │
│ 🔵 Change Employee                  │
│ 🟢 Resolve                          │
└─────────────────────────────────────┘
```

### Template 3: Status Selection
```
┌─────────────────────────────────────┐
│ Hello {name}, Please select any one │
│ option from below.                  │
│                                     │
│ ✅ Present                          │
│ ❌ Absent                           │
│ 📋 Select Status                   │
│    - Late Coming                    │
│    - Early Leaving                  │
│    - Incomplete Hours               │
│    - On Approved Leave              │
└─────────────────────────────────────┘
```

## Database Schema (Relevant Fields)

```sql
Table: attendance
├── id (uuid)
├── employeeId (varchar)
├── employeeName (varchar)
├── managerId (varchar)
├── managerName (varchar)
├── workDate (date)
├── shiftType (varchar)
├── shiftStartTime (time)
├── shiftEndTime (time)
├── lateArrivalGraceMinutes (int)
├── earlyDepartureGraceMinutes (int)
├── clockInTime (datetime)
├── clockOutTime (datetime)
├── expectedStatus (enum)
├── status (enum)
├── isDiscrepancy (boolean)      ← Filter for discrepancies
├── isManagerActionTaken (boolean) ← Track manager action
└── updatedBy (varchar)
```

## Session Storage Structure

```typescript
{
  "919876543210": {  // Manager phone number (key)
    managerId: "M001",
    managerName: "John Doe",
    managerPhone: "919876543210",
    currentEmployeeIndex: 0,
    employees: [
      {
        id: "att-uuid-1",
        employeeId: "E123",
        employeeName: "Jane Smith",
        workDate: "2025-11-20",
        shiftType: "Day",
        shiftStart: "09:00:00",
        shiftEnd: "18:00:00",
        lateGrace: 15,
        earlyGrace: 15,
        swipeIn: "09:30:00",
        swipeOut: "17:45:00",
        expectedStatus: "late_coming",
        status: null
      },
      // ... more employees
    ],
    currentStep: "employee_list",
    lastMessageTimestamp: 1732176000000
  }
}
```

## API Endpoints

```
GET  /api/whatsapp/webhook
     ↳ Verify webhook (called by WhatsApp)

POST /api/whatsapp/webhook
     ↳ Handle incoming messages (called by WhatsApp)

POST /api/whatsapp/trigger
     ↳ Trigger workflow for single manager
     Body: { managerId, managerName, managerPhone, date? }

POST /api/whatsapp/trigger-all
     ↳ Trigger workflow for all managers
     Body: { date? }
```

## Edge Case Handling

The system includes robust validation to handle cases where users interact with old/stale messages:

### **Scenario 1: Stale Employee Selection**
User scrolls up and clicks an already processed employee from an old message.

```
┌─────────────────────────────────────┐
│  VALIDATION FLOW                    │
└─────────────────────────────────────┘
User clicks old employee
   │
   ▼
Extract employeeId from interaction
   │
   ▼
Check: employee in session.employees?
   │
   ├─ YES ──▶ Continue normally
   │
   └─ NO ──▶ Employee already processed
            │
            ▼
         Send warning message:
         "⚠️ This employee has already 
          been processed. Please use 
          the latest message..."
            │
            ▼
         Resend current employee list
```

### **Scenario 2: Out-of-Order Status Selection**
User is working on Employee B but scrolls up and selects a status for Employee A.

```
┌─────────────────────────────────────┐
│  VALIDATION FLOW                    │
└─────────────────────────────────────┘
User selects status from old message
   │
   ▼
Extract employeeId and status
   │
   ▼
VALIDATION #1: Employee in session?
   │
   ├─ NO ──▶ Send stale interaction message
   │
   └─ YES
       │
       ▼
VALIDATION #2: Is current employee?
   │
   ├─ YES ──▶ Process status normally
   │
   └─ NO ──▶ Out of order detected
            │
            ▼
         Send warning message:
         "⚠️ Please complete [current 
          employee] first..."
            │
            ▼
         Resend current employee detail
```

### **Protected Handlers**
All interaction handlers include comprehensive validation:
- `handleEmployeeSelection()` - Validates employee exists in session
- `handleStatusSelection()` - Validates employee exists in session (Relaxed: Allows out-of-order updates)
- `handleStatusSelectionFromTemplate()` - Validates employee exists in session (Relaxed: Allows out-of-order updates)
- `handleIgnoreAction()` (Change Employee) - Validates employee exists + is current employee

### **Error Messages**
- **Stale Interaction**: `sendStaleInteractionMessage()`
- **Out of Order**: `sendOutOfOrderMessage(currentEmployeeName)`

## Error Handling

```
┌─────────────────┐
│  Error Occurs   │
└────────┬────────┘
         │
         ├──▶ Validation Error
         │    └──▶ Return 400 Bad Request
         │
         ├──▶ WhatsApp API Error
         │    └──▶ Log error, return 500
         │
         ├──▶ Database Error
         │    └──▶ Log error, return 500
         │
         └──▶ Session Not Found
              └──▶ Log warning, ignore message
```

## Logging Strategy

All actions are logged with structured format:

```
[Component] Action: Details

Examples:
[Workflow] Starting workflow for manager: John Doe (M001)
[WhatsApp] Sending employee list to John Doe (919876543210)
[Webhook] Received message from 919876543210, type: interactive
[SessionManager] Created session for manager: John Doe (919876543210)
[DataFetcher] Found 5 employee discrepancies for manager M001
[CHANGE_EMPLOYEE] Manager John Doe (M001) clicked CHANGE EMPLOYEE for employee Jane Smith (E123)
[RESOLVE] Manager John Doe (M001) clicked RESOLVE for employee Bob Wilson (E456)
[STATUS] Manager John Doe (M001) selected status: late_coming
```

## Security Considerations

1. **Webhook Verification**: Uses verify token to ensure requests are from WhatsApp
2. **Session Timeout**: 30-minute timeout prevents stale sessions
3. **Phone Number Validation**: Only processes messages from active sessions
4. **Error Handling**: Errors don't expose sensitive information

## Performance Considerations

1. **In-Memory Sessions**: Fast access, but lost on restart
2. **Async Processing**: Webhook responds immediately, processes async
3. **Database Queries**: Optimized with proper indexes
4. **Rate Limiting**: WhatsApp has rate limits - be mindful

## Scalability

Current implementation:
- ✅ Handles multiple managers concurrently
- ✅ Session-based state management
- ⚠️ In-memory storage (not suitable for multi-instance deployment)

For production scale:
- Use Redis for session storage
- Implement message queue for webhook processing
- Add database connection pooling
- Implement retry logic for failed messages
