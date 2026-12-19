/**
 * Exercises can come from different sources. Not decided yet whether we build
 * our own exercise bank, use a public API, or both — so the app always works
 * with our own exercise id, and the source is just metadata.
 *
 *  - 'global'   : shared exercise bank maintained by us
 *  - 'custom'   : created by a PT, visible to that PT's clients
 *  - 'external' : imported from a public API, cached in our table on first use
 *
 * Schedules and logged workouts reference `Exercise.id` only, so switching or
 * adding a provider never touches existing schedules or history.
 */
export type ExerciseSource = 'global' | 'custom' | 'external';

export type Exercise = {
  id: string;
  name: string;
  source: ExerciseSource;
  /** Provider name for external exercises, e.g. 'some-api'. */
  externalProvider?: string | null;
  /** Id in the external provider. */
  externalId?: string | null;
  muscleGroups: string[];
  equipment: string[];
  instructions?: string | null;
  mediaUrl?: string | null;
};

/** Implemented once per source (our DB, a public API, ...). */
export interface ExerciseProvider {
  readonly name: string;
  search(query: string): Promise<Exercise[]>;
  getById(id: string): Promise<Exercise | null>;
}
