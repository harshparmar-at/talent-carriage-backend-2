# WhatsApp Database Integration

## Overview

This document describes how the WhatsApp workflow integrates with the database to update attendance records when managers take action.

## Flow

1. **Manager receives employee list** → Clicks on employee name
2. **Manager receives employee details** → Clicks "Resolve" button
3. **Manager receives status selection** → Clicks a status button (e.g., "Present", "Absent", etc.)
4. **System updates database** → Updates `attendance` table and creates log in `attendance_logs` table
5. **Process repeats** for next employee or sends completion message

## Database Updates

### When Manager Selects a Status

The system performs two database operations:

#### 1. Update `attendance` table

```sql
UPDATE attendance
SET 
  status = <selected_status>,
  is_manager_action_taken = true,
  updated_by = <manager_id>,
  updated_at = NOW()
WHERE id = <attendance_id>
```

#### 2. Insert into `attendance_logs` table

```sql
INSERT INTO attendance_logs (
  attendance_id,
  employee_id,
  employee_name,
  organization_id,
  organization_name,
  manager_id,
  manager_name,
  manager_email,
  work_date,
  shift_type,
  shift_start_time,
  shift_end_time,
  late_arrival_grace_minutes,
  early_departure_grace_minutes,
  leave_request_status,
  clock_in_time,
  clock_out_time,
  import_status,      -- Old status (before manager action)
  status,             -- New status (selected by manager)
  expected_status,
  is_manager_action_taken,
  is_discrepancy,
  updated_by,
  logged_at
) VALUES (...)
```

## Template Button Mapping

The WhatsApp template `tcdemotemplate2` contains status buttons. These are mapped to the `AttendanceStatus` enum:

| Template Button Text | Enum Value | Database Value |
|---------------------|------------|----------------|
| Present | `present` | `present` |
| Absent | `absent` | `absent` |
| Late Coming | `late_coming` | `late_coming` |
| Early Leaving | `early_leaving` | `early_leaving` |
| Weekly Off / Holiday | `weekly_off` | `weekly_off` |
| Unscheduled Work | `unscheduled_work` | `unscheduled_work` |
| Incomplete Hours | `incomplete_hours` | `incomplete_hours` |
| On Approved Leave | `on_approved_leave` | `on_approved_leave` |
| Present (Overtime) | `present_overtime` | `present_overtime` |
| Unauthorized work | `unauthorized_work` | `unauthorized_work` |

## Implementation Files

### 1. `attendance-update.service.ts`

Service responsible for database operations:

- **`updateAttendanceStatus()`** - Updates attendance record
- **`createAttendanceLog()`** - Creates audit log entry

### 2. `status-mapper.ts`

Utility to map WhatsApp button payloads to enum values:

- **`mapButtonPayloadToStatus()`** - Maps button text to `AttendanceStatus`
- **`extractEmployeeIdFromPayload()`** - Extracts employee ID from payload (if present)

### 3. `webhook-handler.ts`

Updated to handle status selection:

- **`handleTemplateButtonReply()`** - Routes template button clicks
- **`handleStatusSelectionFromTemplate()`** - Processes status selection and updates database

## Example Log Output

When a manager selects a status, you'll see:

```
[Webhook] Received message from 916354438006, type: button
[Webhook] Template button payload: { "payload": "Present", "text": "Present" }
[Webhook] Template button clicked: Present (payload: Present) from 916354438006
[STATUS] Manager Roger Federer (2001) selected status: Present (present)
[STATUS] Employee: Adam Gilchrist (104)
[STATUS] Attendance ID: abc-123-def-456
[AttendanceUpdate] Updating attendance abc-123-def-456 to status: present by manager: 2001
[AttendanceUpdate] Updated attendance abc-123-def-456: null → present
[AttendanceUpdate] Created attendance log for abc-123-def-456
[STATUS] Successfully updated attendance abc-123-def-456 to present
[SessionManager] All employees processed for 916354438006
[WhatsApp] Sending completion message to Roger Federer
```

## Testing

### 1. Trigger the workflow

```bash
curl -X POST http://localhost:7000/api/whatsapp/trigger \
  -H "Content-Type: application/json" \
  -d '{
    "managerId": "2001",
    "managerName": "Roger Federer",
    "managerPhone": "916354438006"
  }'
```

### 2. In WhatsApp

1. Click on an employee name
2. Click "Resolve" button
3. Click a status button (e.g., "Present")

### 3. Verify Database

```sql
-- Check updated attendance
SELECT 
  id,
  employee_name,
  status,
  is_manager_action_taken,
  updated_by,
  updated_at
FROM attendance
WHERE employee_id = '104'
  AND work_date = '2025-11-23';

-- Check attendance log
SELECT 
  employee_name,
  import_status,
  status,
  updated_by,
  logged_at
FROM attendance_logs
WHERE attendance_id = '<attendance_id>'
ORDER BY logged_at DESC
LIMIT 1;
```

## Error Handling

- If attendance record not found → Error logged, workflow continues
- If database update fails → Error logged, workflow continues to next employee
- If unknown status button → Warning logged, no database update

## Notes

- Session is stored in-memory, so server restart will clear sessions
- Template buttons must match the exact text in the mapping
- The `import_status` in logs stores the old status before manager action
- All timestamps are in UTC
