import { Employee } from '@/employee/domain/entities/employee.entity';
import { GetManagersResponseDto } from '@/employee/presentation/interfaces/get-managers-response.dto';

export class GetManagersMapper {
	static toDto(managers: Employee[], total: number): GetManagersResponseDto {
		return {
			managers: managers.map((manager) => ({
				id: manager.id,
				name: manager.name,
				code: manager.code
			})),
			total
		};
	}
}
