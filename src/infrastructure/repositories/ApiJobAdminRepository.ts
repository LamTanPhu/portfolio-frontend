import type { JobDTO } from '../../application/dtos/job/JobDTO'
import type { IApiClient } from '../../application/ports/IApiClient'
import type { Job } from '../../domain/entities/Job'
import type { IJobReadRepository } from '../../domain/repositories/job/IJobReadRepository'
import { JobMapper } from '../mappers/JobMapper'

// =============================================================================
// ApiJobAdminRepository
// =============================================================================
export class ApiJobAdminRepository implements IJobReadRepository {
    constructor(
        private readonly client: IApiClient,
        private readonly accessToken: string,
    ) {}

    async findAll(): Promise<Job[]> {
        const dtos = await this.client.get<JobDTO[]>('/jobs/admin', 0, { accessToken: this.accessToken })
        return dtos.map(JobMapper.toDomain)
    }
}
