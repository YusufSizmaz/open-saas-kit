# ADR-004: Cursor Pagination Over Offset

## Status
Accepted

## Context
List endpoints need pagination. The two main approaches are offset-based (`OFFSET/LIMIT`) and cursor-based (`WHERE id > cursor LIMIT n`).

## Decision
Use cursor-based pagination for all list endpoints.

## Alternatives Considered
- **Offset pagination**: Simpler but inconsistent with concurrent inserts/deletes, and performance degrades on deep pages (`OFFSET 10000` scans 10000 rows).
- **Keyset/cursor pagination**: Consistent results, O(1) page navigation via indexed cursor column.

## Consequences
- **Positive**: Stable pagination under concurrent writes, consistent performance regardless of page depth, naturally integrates with infinite scroll UIs.
- **Negative**: Cannot jump to arbitrary page numbers (e.g., "page 5"), slightly more complex query construction.
- **Mitigation**: The `paginate()` method in BaseRepository abstracts cursor logic. UI uses "Load More" pattern instead of page numbers.
