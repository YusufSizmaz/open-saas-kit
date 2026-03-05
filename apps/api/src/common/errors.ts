export class EntityNotFoundError extends Error {
  constructor(
    public readonly entity: string,
    public readonly id: string,
  ) {
    super(`${entity} with id '${id}' not found`);
    this.name = 'EntityNotFoundError';
  }
}
