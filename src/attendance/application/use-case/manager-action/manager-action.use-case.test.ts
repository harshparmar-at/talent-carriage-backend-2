describe('ManagerActionUseCase', () => {
	describe('Manager takes action on leave request', () => {
		it('should mark employee status as On leave when they have applied for leave and manager approves it', async () => {});
		it('should mark employee status as absent when they have applied for leave and manager rejects it', async () => {});
		it('should mark employee status as On half-day leave when they have applied for half-day leave and manager approves it', async () => {});
		it('should mark employee status as incomplete hours when they have applied for half-day leave and manager rejects it', async () => {});
	});

	describe('Manager takes action on system detected discrepancy', () => {
		it('should mark employee status as present when employee status is late coming and manager approved it', async () => {});
		it('should mark employee status as late coming when employee status is late coming and manager rejected it', async () => {});
		it('should mark employee status as present when employee status is early leave and manager approved it', async () => {});
		it('should mark employee status as early leaving when employee status is early leave and manager rejected it', async () => {});
		it('should mark employee status as Present when employee status is incomplete hours and manager approved it', async () => {});
		it('should mark employee status as incomplete hours when employee status is incomplete hours and manager rejected it', async () => {});
		it('should mark employee status as present overtime when employee status is unscheduled work and manager approved it', async () => {});
		it('should mark employee status as unauthorized work when employee status is unscheduled work and manager rejected it', async () => {});
	});
});
