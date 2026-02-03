import { AttendanceStatus } from '@/attendance/domain/interface/types';

export interface ManagerSession {
	managerId: string;
	managerName: string;
	currentEmployeeIndex: number;
	employees: EmployeeDiscrepancy[];
	currentStep: 'employee_list' | 'employee_detail' | 'status_selection';
}

export interface EmployeeDiscrepancy {
	id: string;
	employeeId: string;
	employeeName: string;
	workDate: string;
	shiftType: string;
	shiftStart: string;
	shiftEnd: string;
	lateGrace?: number;
	earlyGrace?: number;
	inTime?: string;
	outTime?: string;
	expectedStatus: AttendanceStatus;
	status: AttendanceStatus | null;
	importStatus?: AttendanceStatus; // Status from attendance_imports table
	timeSpent?: string;
}

export interface WhatsAppButtonPayload {
	type: 'employee_selection' | 'action_selection' | 'status_selection';
	employeeId?: string;
	action?: 'ignore' | 'resolve';
	status?: AttendanceStatus;
}

export interface WhatsAppInteractiveMessage {
	messaging_product: 'whatsapp';
	recipient_type: 'individual';
	to: string;
	type: 'interactive';
	interactive: {
		type: 'button' | 'list';
		header?: {
			type: 'text';
			text: string;
		};
		body: {
			text: string;
		};
		footer?: {
			text: string;
		};
		action: ButtonAction | ListAction;
	};
}

interface ButtonAction {
	buttons: Array<{
		type: 'reply';
		reply: {
			id: string;
			title: string;
		};
	}>;
}

interface ListAction {
	button: string;
	sections: Array<{
		title?: string;
		rows: Array<{
			id: string;
			title: string;
			description?: string;
		}>;
	}>;
}
