import type { EducationDTO } from '../../application/dtos/education/EducationDTO'
import type { IApiClient } from '../../application/ports/IApiClient'
import type { Education } from '../../domain/entities/Education'
import type { IEducationReadRepository } from '../../domain/repositories/education/IEducationReadRepository'
import { EducationMapper } from '../mappers/EducationMapper'

// =============================================================================
// ApiEducationAdminRepository
// route (same controller as the admin POST/PATCH/DELETE) rather than the
// /about/education aggregator ApiEducationRepository uses. Same data — the
// education — but keeps admin reads colocated with admin writes on their
// own resource controller. Used only by admin list/edit pages.
// =============================================================================
export class ApiEducationAdminRepository implements IEducationReadRepository {
    constructor(
        private readonly client: IApiClient,
        private readonly accessToken: string,
    ) {}

    async findAll(): Promise<Education[]> {
        const dtos = await this.client.get<EducationDTO[]>('/education/admin', 0, { accessToken: this.accessToken })
        return dtos.map(EducationMapper.toDomain)
    }
}
