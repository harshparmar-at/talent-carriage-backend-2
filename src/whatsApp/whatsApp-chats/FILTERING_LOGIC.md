# Employee Discrepancy Filtering Logic

## Overview

The WhatsApp workflow only shows employees with **unresolved discrepancies** to managers. Once a manager takes action (either "Ignore" or "Resolve"), that employee will not appear in future workflow triggers.

## Database Filters

### Query Conditions

When fetching employee discrepancies, the system applies these filters:

```typescript
{
  managerId: <manager_id>,
  workDate: <target_date>,
  isDiscrepancy: true,           // ✅ Must be a discrepancy
  isManagerActionTaken: false,   // ✅ Manager has NOT taken action yet
  deletedAt: null                // ✅ Not soft-deleted
}
```

### Implementation Location

**File:** `src/whatsApp/data-fetcher.service.ts`

**Method:** `getEmployeeDiscrepancies(managerId: string, date: Date)`

```typescript
const records = await prisma.attendance.findMany({
  where: {
    managerId,
    workDate: {
      gte: startOfDay,
      lte: endOfDay
    },
    isDiscrepancy: true,           // Only discrepancies
    isManagerActionTaken: false,   // Only unresolved
    deletedAt: null
  },
  orderBy: {
    employeeName: 'asc'
  }
});
```

## Manager Actions

### 1. Ignore Action

When a manager clicks **"Ignore"**:

**Database Update:**
```
NONE - No database changes
```

**Result:** 
- Employee is **skipped in current session**
- Employee **WILL appear** in future workflow triggers for this date
- Manager can review the same employee again later

**Implementation:** Just moves to next employee in session without any database update

---

### 2. Resolve Action → Status Selection

When a manager clicks **"Resolve"** and selects a status:

**Database Update:**
```sql
UPDATE attendance
SET 
  status = <selected_status>,
  is_manager_action_taken = true,
  updated_by = <manager_id>,
  updated_at = NOW()
WHERE id = <attendance_id>
```

**Result:** Employee will **NOT appear** in future workflow triggers for this date.

**Implementation:** `attendanceUpdateService.updateAttendanceStatus()`

---

## Workflow Behavior

### Dynamic List Refresh

**Important:** After each manager action (Ignore or Resolve), the system **refetches the employee list from the database** to ensure only unresolved employees are shown.

### First Trigger (No Actions Taken)

```
Manager: Roger Federer
Date: 2025-11-23

Employees with discrepancies:
1. Adam Gilchrist   (is_manager_action_taken: false)
2. Ricky Ponting    (is_manager_action_taken: false)
3. Shane Warne      (is_manager_action_taken: false)

→ All 3 employees shown in WhatsApp
```

### After Manager Takes Action (Ignore)

Manager clicks "Ignore" on Adam Gilchrist

```
No database update
→ Adam Gilchrist skipped in current session
→ Moves to next employee (Ricky Ponting)
```

### Second Trigger (After Ignore)

```
Manager: Roger Federer
Date: 2025-11-23

Employees with discrepancies:
1. Adam Gilchrist   (is_manager_action_taken: false) ✅ SHOWN AGAIN
2. Ricky Ponting    (is_manager_action_taken: false) ✅ SHOWN
3. Shane Warne      (is_manager_action_taken: false) ✅ SHOWN

→ All 3 employees shown again (Ignore doesn't persist)
```

### After Manager Resolves (Resolve → Status)

Manager resolves Adam Gilchrist → Sets status to "Present"

```sql
UPDATE attendance 
SET status = 'present', is_manager_action_taken = true
WHERE employee_id = '104' AND work_date = '2025-11-23'
```

**System immediately refetches list:**
```
[Webhook] Refetched employee list: 2 remaining (was 3)
```

**New list sent to manager (same session):**
```
Employees with discrepancies:
1. Ricky Ponting    (is_manager_action_taken: false) ✅ SHOWN
2. Shane Warne      (is_manager_action_taken: false) ✅ SHOWN

→ Adam automatically removed from list
```

### Third Trigger (After Resolve - New Session)

```
Manager: Roger Federer
Date: 2025-11-23

Employees with discrepancies:
1. Adam Gilchrist   (is_manager_action_taken: true)  ❌ FILTERED OUT
2. Ricky Ponting    (is_manager_action_taken: false) ✅ SHOWN
3. Shane Warne      (is_manager_action_taken: false) ✅ SHOWN

→ Only 2 employees shown (Adam resolved)
```

### After All Resolved

```
Manager: Roger Federer
Date: 2025-11-23

Employees with discrepancies:
1. Adam Gilchrist   (is_manager_action_taken: true)  ❌ FILTERED OUT
2. Ricky Ponting    (is_manager_action_taken: true)  ❌ FILTERED OUT
3. Shane Warne      (is_manager_action_taken: true)  ❌ FILTERED OUT

→ No employees shown
→ Workflow returns: "No discrepancies found for manager 2001"
```

## Testing

### Test Scenario 1: Initial Trigger

```bash
# Trigger workflow
curl -X POST http://localhost:7000/api/whatsapp/trigger \
  -H "Content-Type: application/json" \
  -d '{
    "managerId": "2001",
    "managerName": "Roger Federer",
    "managerPhone": "916354438006"
  }'

# Expected: Shows all employees with is_manager_action_taken = false
```

### Test Scenario 2: After Ignore

```bash
# Manager clicks "Ignore" on Adam Gilchrist

# Check database
SELECT employee_name, is_manager_action_taken, updated_by
FROM attendance
WHERE employee_id = '104' AND work_date = '2025-11-23';

# Expected:
# employee_name: Adam Gilchrist
# is_manager_action_taken: false  ← Still false!
# updated_by: null                ← No update
```

### Test Scenario 3: Re-trigger Workflow After Ignore

```bash
# Trigger workflow again
curl -X POST http://localhost:7000/api/whatsapp/trigger \
  -H "Content-Type: application/json" \
  -d '{
    "managerId": "2001",
    "managerName": "Roger Federer",
    "managerPhone": "916354438006"
  }'

# Expected: Adam Gilchrist STILL in the list (Ignore doesn't persist)
```

### Test Scenario 4: After Resolve

```bash
# Manager clicks "Resolve" → Selects "Present" for Ricky Ponting

# Check database
SELECT employee_name, status, is_manager_action_taken, updated_by
FROM attendance
WHERE employee_id = '105' AND work_date = '2025-11-23';

# Expected:
# employee_name: Ricky Ponting
# status: present
# is_manager_action_taken: true
# updated_by: 2001
```

### Test Scenario 5: Final Re-trigger

```bash
# Trigger workflow again
curl -X POST http://localhost:7000/api/whatsapp/trigger \
  -H "Content-Type: application/json" \
  -d '{
    "managerId": "2001",
    "managerName": "Roger Federer",
    "managerPhone": "916354438006"
  }'

# Expected: Neither Adam nor Ricky in the list
```

## Key Points

✅ **Dynamic list refresh** - After each action, the system refetches the employee list from database

✅ **Immediate update** - Resolved employees are removed from the list instantly (same session)

✅ **Filtering is automatic** - Already implemented in `data-fetcher.service.ts` with `isManagerActionTaken: false`

✅ **Ignore is session-only** - "Ignore" skips employee in current session but does NOT update database

✅ **Resolve persists** - "Resolve" → Status selection updates database and prevents future appearances

✅ **No duplicates after resolve** - Once resolved, employee won't appear again (even in same session)

✅ **Ignore allows re-review** - Ignored employees will appear in next workflow trigger

✅ **Date-specific** - Same employee can appear for different dates if they have discrepancies

✅ **Manager-specific** - Each manager only sees their own team's discrepancies

## Database Schema Reference

```typescript
model Attendance {
  id                   String             @id @default(uuid())
  employeeId           String
  managerId            String
  workDate             DateTime           @db.Date
  isDiscrepancy        Boolean            @default(false)
  isManagerActionTaken Boolean            @default(false)  // ← Key field
  status               AttendanceStatus?
  updatedBy            String?
  updatedAt            DateTime?
  // ... other fields
}
```
