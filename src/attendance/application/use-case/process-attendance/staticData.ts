export const attendanceData: any = [
  // =====================================================================
  // MANAGER 1001 - Nirali (5 employees)
  // =====================================================================
  
  // Good status employee - Present
  {
    "employeeId": "1011",
    "employeeName": "Ravi Kumar",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "1001",
    "managerName": "Nirali",
    "managerEmail": "nirali@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:00:00Z"),
    "clockOutTime": new Date("2025-10-28T17:00:00Z"),
    "status": "present"
  },
  
  // Discrepancy 1 - Late Coming
  {
    "employeeId": "1012",
    "employeeName": "Priya Singh",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "1001",
    "managerName": "Nirali",
    "managerEmail": "nirali@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:16:00Z"),
    "clockOutTime": new Date("2025-10-28T17:00:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 2 - Early Leaving
  {
    "employeeId": "1013",
    "employeeName": "Amit Patel",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "1001",
    "managerName": "Nirali",
    "managerEmail": "nirali@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:00:00Z"),
    "clockOutTime": new Date("2025-10-28T16:00:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 3 - Incomplete Hours
  {
    "employeeId": "1014",
    "employeeName": "Sneha Desai",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "1001",
    "managerName": "Nirali",
    "managerEmail": "nirali@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T10:00:00Z"),
    "clockOutTime": new Date("2025-10-28T13:30:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 4 - Absent
  {
    "employeeId": "1015",
    "employeeName": "Rohan Mehta",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "1001",
    "managerName": "Nirali",
    "managerEmail": "nirali@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "absent"
  },

  // =====================================================================
  // MANAGER 2001 - Mauleeka (5 employees)
  // =====================================================================
  
  // Good status employee - On Approved Leave
  {
    "employeeId": "2011",
    "employeeName": "Neha Sharma",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "2001",
    "managerName": "Mauleeka",
    "managerEmail": "mauleeka@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "approved",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "on_approved_leave"
  },
  
  // Discrepancy 1 - Pending Leave
  {
    "employeeId": "2012",
    "employeeName": "Karan Verma",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "2001",
    "managerName": "Mauleeka",
    "managerEmail": "mauleeka@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "pending",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "absent"
  },
  
  // Discrepancy 2 - Late Coming
  {
    "employeeId": "2013",
    "employeeName": "Divya Joshi",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "2001",
    "managerName": "Mauleeka",
    "managerEmail": "mauleeka@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:30:00Z"),
    "clockOutTime": new Date("2025-10-28T17:00:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 3 - Early Leaving
  {
    "employeeId": "2014",
    "employeeName": "Arjun Reddy",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "2001",
    "managerName": "Mauleeka",
    "managerEmail": "mauleeka@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:00:00Z"),
    "clockOutTime": new Date("2025-10-28T16:30:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 4 - Incomplete Hours
  {
    "employeeId": "2015",
    "employeeName": "Pooja Agarwal",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "2001",
    "managerName": "Mauleeka",
    "managerEmail": "mauleeka@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T11:00:00Z"),
    "clockOutTime": new Date("2025-10-28T14:00:00Z"),
    "status": "absent"
  },

  // =====================================================================
  // MANAGER 3001 - Ashish (5 employees)
  // =====================================================================
  
  // Good status employee - Weekly Off
  {
    "employeeId": "3011",
    "employeeName": "Sanjay Gupta",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "3001",
    "managerName": "Ashish",
    "managerEmail": "ashish@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "weekly_off"
  },
  
  // Discrepancy 1 - Unscheduled Work on Weekly Off
  {
    "employeeId": "3012",
    "employeeName": "Anita Kapoor",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "3001",
    "managerName": "Ashish",
    "managerEmail": "ashish@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T10:00:00Z"),
    "clockOutTime": new Date("2025-10-28T14:00:00Z"),
    "status": "weekly_off"
  },
  
  // Discrepancy 2 - Absent
  {
    "employeeId": "3013",
    "employeeName": "Rajiv Malhotra",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "3001",
    "managerName": "Ashish",
    "managerEmail": "ashish@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "absent"
  },
  
  // Discrepancy 3 - Late Coming
  {
    "employeeId": "3014",
    "employeeName": "Kavita Nair",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "3001",
    "managerName": "Ashish",
    "managerEmail": "ashish@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-11-04T09:20:00Z"),
    "clockOutTime": new Date("2025-11-04T17:00:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 4 - Early Leaving
  {
    "employeeId": "3015",
    "employeeName": "Vikas Bhatia",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "3001",
    "managerName": "Ashish",
    "managerEmail": "ashish@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-11-04T09:00:00Z"),
    "clockOutTime": new Date("2025-11-04T16:00:00Z"),
    "status": "absent"
  },

  // =====================================================================
  // MANAGER 4001 - Harsh (5 employees)
  // =====================================================================
  
  // Good status employee - Holiday
  {
    "employeeId": "4011",
    "employeeName": "Manish Rao",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "4001",
    "managerName": "Harsh",
    "managerEmail": "harsh@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "holiday"
  },
  
  // Discrepancy 1 - Unscheduled Work on Holiday
  {
    "employeeId": "4012",
    "employeeName": "Deepika Iyer",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "4001",
    "managerName": "Harsh",
    "managerEmail": "harsh@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T10:00:00Z"),
    "clockOutTime": new Date("2025-10-28T14:00:00Z"),
    "status": "holiday"
  },
  
  // Discrepancy 2 - Incomplete Hours
  {
    "employeeId": "4013",
    "employeeName": "Suresh Menon",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "4001",
    "managerName": "Harsh",
    "managerEmail": "harsh@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-11-04T09:00:00Z"),
    "clockOutTime": new Date("2025-11-04T12:30:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 3 - Pending Leave
  {
    "employeeId": "4014",
    "employeeName": "Ritika Choudhary",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "4001",
    "managerName": "Harsh",
    "managerEmail": "harsh@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "pending",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "absent"
  },
  
  // Discrepancy 4 - Late Coming
  {
    "employeeId": "4015",
    "employeeName": "Akash Pandey",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "4001",
    "managerName": "Harsh",
    "managerEmail": "harsh@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-11-04T09:25:00Z"),
    "clockOutTime": new Date("2025-11-04T17:00:00Z"),
    "status": "absent"
  },

  // =====================================================================
  // MANAGER 5001 - Vinay (5 employees)
  // =====================================================================
  
  // Good status employee - Present
  {
    "employeeId": "5011",
    "employeeName": "Shruti Dubey",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "5001",
    "managerName": "Vinay",
    "managerEmail": "vinay@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:00:00Z"),
    "clockOutTime": new Date("2025-10-28T17:00:00Z"),
    "status": "present"
  },
  
  // Discrepancy 1 - Early Leaving
  {
    "employeeId": "5012",
    "employeeName": "Mohit Saxena",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "5001",
    "managerName": "Vinay",
    "managerEmail": "vinay@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:00:00Z"),
    "clockOutTime": new Date("2025-10-28T16:20:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 2 - Late Coming
  {
    "employeeId": "5013",
    "employeeName": "Tanvi Bhatt",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "5001",
    "managerName": "Vinay",
    "managerEmail": "vinay@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:35:00Z"),
    "clockOutTime": new Date("2025-10-28T17:00:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 3 - Absent
  {
    "employeeId": "5014",
    "employeeName": "Prakash Sinha",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "5001",
    "managerName": "Vinay",
    "managerEmail": "vinay@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "absent"
  },
  
  // Discrepancy 4 - Incomplete Hours
  {
    "employeeId": "5015",
    "employeeName": "Megha Kulkarni",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "5001",
    "managerName": "Vinay",
    "managerEmail": "vinay@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T10:30:00Z"),
    "clockOutTime": new Date("2025-10-28T13:45:00Z"),
    "status": "absent"
  },

  // =====================================================================
  // MANAGER 6001 - Yash (5 employees)
  // =====================================================================
  
  // Good status employee - On Approved Leave
  {
    "employeeId": "6011",
    "employeeName": "Rahul Khanna",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "6001",
    "managerName": "Yash",
    "managerEmail": "yash@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "approved",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "on_approved_leave"
  },
  
  // Discrepancy 1 - Pending Leave
  {
    "employeeId": "6012",
    "employeeName": "Simran Kohli",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "6001",
    "managerName": "Yash",
    "managerEmail": "yash@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "pending",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "absent"
  },
  
  // Discrepancy 2 - Absent
  {
    "employeeId": "6013",
    "employeeName": "Varun Thakur",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "6001",
    "managerName": "Yash",
    "managerEmail": "yash@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "absent"
  },
  
  // Discrepancy 3 - Late Coming
  {
    "employeeId": "6014",
    "employeeName": "Ishita Bansal",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "6001",
    "managerName": "Yash",
    "managerEmail": "yash@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:40:00Z"),
    "clockOutTime": new Date("2025-10-28T17:00:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 4 - Early Leaving
  {
    "employeeId": "6015",
    "employeeName": "Gaurav Tiwari",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "6001",
    "managerName": "Yash",
    "managerEmail": "yash@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:00:00Z"),
    "clockOutTime": new Date("2025-10-28T16:15:00Z"),
    "status": "absent"
  },

  // =====================================================================
  // MANAGER 7001 - Aakash (5 employees)
  // =====================================================================
  
  // Good status employee - Weekly Off
  {
    "employeeId": "7011",
    "employeeName": "Nidhi Mathur",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "7001",
    "managerName": "Aakash",
    "managerEmail": "aakash@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "weekly_off"
  },
  
  // Discrepancy 1 - Incomplete Hours
  {
    "employeeId": "7012",
    "employeeName": "Piyush Garg",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "7001",
    "managerName": "Aakash",
    "managerEmail": "aakash@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-11-04T11:00:00Z"),
    "clockOutTime": new Date("2025-11-04T14:30:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 2 - Absent
  {
    "employeeId": "7013",
    "employeeName": "Sonali Luthra",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "7001",
    "managerName": "Aakash",
    "managerEmail": "aakash@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "absent"
  },
  
  // Discrepancy 3 - Late Coming
  {
    "employeeId": "7014",
    "employeeName": "Tarun Bajaj",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "7001",
    "managerName": "Aakash",
    "managerEmail": "aakash@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-11-04T09:45:00Z"),
    "clockOutTime": new Date("2025-11-04T17:00:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 4 - Early Leaving
  {
    "employeeId": "7015",
    "employeeName": "Anjali Rawat",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "7001",
    "managerName": "Aakash",
    "managerEmail": "aakash@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-11-04T09:00:00Z"),
    "clockOutTime": new Date("2025-11-04T16:20:00Z"),
    "status": "absent"
  },

  // =====================================================================
  // MANAGER 8001 - Rutu (5 employees)
  // =====================================================================
  
  // Good status employee - Holiday
  {
    "employeeId": "8011",
    "employeeName": "Chirag Modi",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "8001",
    "managerName": "Rutu",
    "managerEmail": "rutu@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "holiday"
  },
  
  // Discrepancy 1 - Late Coming
  {
    "employeeId": "8012",
    "employeeName": "Ritu Dhawan",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "8001",
    "managerName": "Rutu",
    "managerEmail": "rutu@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-11-04T09:50:00Z"),
    "clockOutTime": new Date("2025-11-04T17:00:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 2 - Early Leaving
  {
    "employeeId": "8013",
    "employeeName": "Harsh Chopra",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "8001",
    "managerName": "Rutu",
    "managerEmail": "rutu@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-11-04T09:00:00Z"),
    "clockOutTime": new Date("2025-11-04T15:45:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 3 - Pending Leave
  {
    "employeeId": "8014",
    "employeeName": "Pallavi Ranade",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "8001",
    "managerName": "Rutu",
    "managerEmail": "rutu@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "pending",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "absent"
  },
  
  // Discrepancy 4 - Absent
  {
    "employeeId": "8015",
    "employeeName": "Shashank Dixit",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "8001",
    "managerName": "Rutu",
    "managerEmail": "rutu@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-11-04T09:00:00Z"),
    "shiftEndTime": new Date("2025-11-04T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "absent"
  },

  // =====================================================================
  // MANAGER 9001 - Vivek (5 employees)
  // =====================================================================
  
  // Good status employee - Present
  {
    "employeeId": "9011",
    "employeeName": "Swati Jain",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "9001",
    "managerName": "Vivek",
    "managerEmail": "vivek@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:05:00Z"),
    "clockOutTime": new Date("2025-10-28T17:00:00Z"),
    "status": "present"
  },
  
  // Discrepancy 1 - Incomplete Hours
  {
    "employeeId": "9012",
    "employeeName": "Karthik Menon",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "9001",
    "managerName": "Vivek",
    "managerEmail": "vivek@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T13:00:00Z"),
    "clockOutTime": new Date("2025-10-28T16:00:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 2 - Late Coming
  {
    "employeeId": "9013",
    "employeeName": "Aarti Pillai",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "9001",
    "managerName": "Vivek",
    "managerEmail": "vivek@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:55:00Z"),
    "clockOutTime": new Date("2025-10-28T17:00:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 3 - Early Leaving
  {
    "employeeId": "9014",
    "employeeName": "Vishal Sethi",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "9001",
    "managerName": "Vivek",
    "managerEmail": "vivek@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": new Date("2025-10-28T09:00:00Z"),
    "clockOutTime": new Date("2025-10-28T15:30:00Z"),
    "status": "absent"
  },
  
  // Discrepancy 4 - Absent
  {
    "employeeId": "9015",
    "employeeName": "Preeti Dutta",
    "organizationId": "ORG001",
    "organizationName": "Innovate Solutions",
    "managerId": "9001",
    "managerName": "Vivek",
    "managerEmail": "vivek@example.com",
    "workDate": new Date("2025-10-28"),
    "shiftType": "general",
    "shiftStartTime": new Date("2025-01-01T09:00:00Z"),
    "shiftEndTime": new Date("2025-01-01T17:00:00Z"),
    "lateArrivalGraceMinutes": 15,
    "earlyDepartureGraceMinutes": 15,
    "leaveRequestStatus": "no_leave",
    "clockInTime": null,
    "clockOutTime": null,
    "status": "absent"
  }
];