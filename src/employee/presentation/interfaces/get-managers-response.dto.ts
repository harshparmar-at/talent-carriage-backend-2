export interface ManagerDto {
	id: string;
	name: string;
	code: string;
}

export interface GetManagersResponseDto {
	managers: ManagerDto[];
	total: number;
}
