import type { SkillDTO } from '../../application/dtos/skill/SkillDTO'
import type { IApiClient } from '../../application/ports/IApiClient'
import { Skill } from '../../domain/entities/Skill'
import type { ISkillReadRepository } from '../../domain/repositories/skill/ISkillReadRepository'
import { SkillMapper } from '../mappers/SkillMapper'

// =============================================================================
// ApiSkillAdminRepository
// (same controller as ApiSkillWriteRepository's POST/PATCH/DELETE) rather
// than the /about/skills aggregator ApiSkillRepository uses. Same data —
// for skills — but keeps admin reads colocated with admin writes on their
// own resource controller, instead of depending on a controller meant for
// the public About page. Used only by admin list/edit pages.
// =============================================================================
export class ApiSkillAdminRepository implements ISkillReadRepository {
    constructor(
        private readonly client: IApiClient,
        private readonly accessToken: string,
    ) {}

    async findPublished(): Promise<Skill[]> {
        const dtos = await this.client.get<SkillDTO[]>('/skills/admin', 0, { accessToken: this.accessToken })
        return dtos.map(SkillMapper.toDomain)
    }
}
