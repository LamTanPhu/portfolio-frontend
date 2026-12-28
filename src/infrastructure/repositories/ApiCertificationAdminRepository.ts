import type { CertificationDTO } from '../../application/dtos/certification/CertificationDTO'
import type { IApiClient } from '../../application/ports/IApiClient'
import type { Certification } from '../../domain/entities/Certification'
import type { ICertificationReadRepository } from '../../domain/repositories/certification/ICertificationReadRepository'
import { CertificationMapper } from '../mappers/CertificationMapper'

// =============================================================================
// ApiCertificationAdminRepository
// GET /certifications route (same controller as the admin POST/PATCH/DELETE)
// rather than the /about/certifications aggregator ApiCertificationRepository
// private" admin route for certifications — but keeps admin reads colocated
// with admin writes on their own resource controller. Used only by admin
// list/edit pages.
// =============================================================================
export class ApiCertificationAdminRepository implements ICertificationReadRepository {
    constructor(
        private readonly client: IApiClient,
        private readonly accessToken: string,
    ) {}

    async findAll(): Promise<Certification[]> {
        const dtos = await this.client.get<CertificationDTO[]>('/certifications/admin', 0, { accessToken: this.accessToken })
        return dtos.map(CertificationMapper.toDomain)
    }
}
