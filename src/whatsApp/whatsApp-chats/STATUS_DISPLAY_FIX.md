# Status Display Fix

## Issues Fixed

### 1. Employee Current Status showing "Not Set"
**Problem:** The WhatsApp message was showing "Employee Current Status: Not Set" even though the employee had a status in the `attendance_imports` table.

**Root Cause:** The `attendance.status` field is `null` for unresolved discrepancies. The original imported status is stored in `attendance_imports.status`, which is linked via the `attendance_mapping` table.

**Solution:** 
- Updated `data-fetcher.service.ts` to include the `attendanceMappings` relation
- Fetched the `status` from `attendance_imports` via the mapping
- Added `importStatus` field to `EmployeeDiscrepancy` type
- Updated `whatsapp.service.ts` to use `importStatus` (or fallback to `status`)

### 2. Employee Expected Status showing snake_case
**Problem:** The WhatsApp message was showing "Employee Expected Status: early_leaving" in snake_case format instead of human-readable "Early Leaving".

**Root Cause:** The `AttendanceStatus` enum values are stored in snake_case in the database, and were being sent directly to WhatsApp without formatting.

**Solution:**
- Created `status-formatter.ts` utility with `formatStatusToHumanReadable()` function
- Maps all `AttendanceStatus` enum values to human-readable strings
- Updated `whatsapp.service.ts` to format both current and expected status

## Database Schema

```
attendance_imports (original imported data)
  ├── status (AttendanceStatus) ← Original status
  └── ...

attendance_mapping (links imports to attendance)
  ├── attendance_import_id → attendance_imports.id
  └── attendance_id → attendance.id

attendance (processed data with discrepancies)
  ├── status (AttendanceStatus?) ← NULL until manager resolves
  ├── expected_status (AttendanceStatus) ← Calculated expected status
  └── ...
```

## Implementation

### Files Created

**`status-formatter.ts`**
```typescript
export function formatStatusToHumanReadable(status: AttendanceStatus | null | undefined): string {
  if (!status) return 'Not Set';
  
  const statusMap: Record<AttendanceStatus, string> = {
    present: 'Present',
    absent: 'Absent',
    late_coming: 'Late Coming',
    early_leaving: 'Early Leaving',
    weekly_off: 'Weekly Off / Holiday',
    // ... all status mappings
  };
  
  return statusMap[status] || status;
}
```

### Files Modified

**`types.ts`**
- Added `importStatus?: AttendanceStatus` field to `EmployeeDiscrepancy` interface

**`data-fetcher.service.ts`**
- Updated `getEmployeeDiscrepancies()` to include `attendanceMappings` relation
- Extracted `status` from `attendance_imports` via mapping
- Added `importStatus` to returned employee data

**`whatsapp.service.ts`**
- Imported `formatStatusToHumanReadable` utility
- Updated current status to use: `formatStatusToHumanReadable(employee.importStatus || employee.status)`
- Updated expected status to use: `formatStatusToHumanReadable(employee.expectedStatus)`

**`index.ts`**
- Exported `formatStatusToHumanReadable` utility

## Status Mapping

| Enum Value | Human-Readable Format |
|------------|----------------------|
| `present` | Present |
| `absent` | Absent |
| `on_approved_leave` | On Approved Leave |
| `pending_approval` | Pending Approval |
| `weekly_off` | Weekly Off / Holiday |
| `holiday` | Holiday |
| `unscheduled_work` | Unscheduled Work |
| `incomplete_hours` | Incomplete Hours |
| `late_coming` | Late Coming |
| `early_leaving` | Early Leaving |
| `present_overtime` | Present (Overtime) |
| `unauthorized_work` | Unauthorized Work |

## Before vs After

### Before
```
Employee Current Status: Not Set
Employee Expected Status: early_leaving
```

### After
```
Employee Current Status: Present
Employee Expected Status: Early Leaving
```

## Testing

To verify the fix:

1. **Trigger workflow:**
```bash
curl -X POST http://localhost:7000/api/whatsapp/trigger \
  -H "Content-Type: application/json" \
  -d '{
    "managerId": "2001",
    "managerName": "Roger Federer",
    "managerPhone": "916354438006"
  }'
```

2. **Check WhatsApp message:**
   - Current Status should show the actual status from `attendance_imports` (e.g., "Present", "Absent")
   - Expected Status should show in human-readable format (e.g., "Early Leaving", not "early_leaving")

3. **Verify database query:**
```sql
SELECT 
  a.employee_name,
  a.status as attendance_status,
  a.expected_status,
  ai.status as import_status
FROM attendance a
JOIN attendance_mapping am ON a.id = am.attendance_id
JOIN attendance_imports ai ON am.attendance_import_id = ai.id
WHERE a.is_discrepancy = true
  AND a.is_manager_action_taken = false
LIMIT 5;
```

## Notes

- `importStatus` is the **original status** from the import (what the system detected)
- `status` in `attendance` table is **NULL** until manager resolves the discrepancy
- `expectedStatus` is the **calculated expected status** based on business rules
- All statuses are now displayed in human-readable format in WhatsApp messages
