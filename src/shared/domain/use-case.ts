/**
 * Generic UseCase interface following Clean Architecture principles.
 *
 * All use cases MUST implement this interface to ensure consistent
 * contract across the application layer.
 *
 * @template TRequest - The input data type for the use case
 * @template TResponse - The output data type from the use case
 */
export interface UseCase<TRequest = any, TResponse = any> {
	/**
	 * Execute the use case with the provided request data.
	 *
	 * @param request - The input data required for this use case
	 * @returns Promise resolving to the use case result
	 */
	execute(request: TRequest): Promise<TResponse>;
}
