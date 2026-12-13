import type { ClubSummary } from '../../types/football';
import { discoveryLeagues, type DiscoveryLeague } from './leagues';

export type DiscoverySelection = 'all' | DiscoveryLeague;
export type LeagueRequester = (
  league: DiscoveryLeague,
  force: boolean,
  signal: AbortSignal,
) => Promise<readonly ClubSummary[]>;

export interface DiscoveryState {
  selection: DiscoverySelection;
  clubs: readonly ClubSummary[];
  loadedLeagues: readonly DiscoveryLeague[];
  nextLeagueIndex: number;
  phase: 'idle' | 'initial' | 'more' | 'refresh';
  failedLeague: DiscoveryLeague | null;
  error: string | null;
  exhausted: boolean;
  lastAddedCount: number | null;
}

export function appendUniqueClubs(
  current: readonly ClubSummary[],
  incoming: readonly ClubSummary[],
): ClubSummary[] {
  const seen = new Set(current.map((club) => club.id));
  const result = [...current];
  for (const club of incoming) {
    if (!seen.has(club.id)) {
      seen.add(club.id);
      result.push(club);
    }
  }
  return result;
}

function initialState(selection: DiscoverySelection): DiscoveryState {
  return {
    selection,
    clubs: [],
    loadedLeagues: [],
    nextLeagueIndex: 0,
    phase: 'idle',
    failedLeague: null,
    error: null,
    exhausted: false,
    lastAddedCount: null,
  };
}

/** Screen-local orchestration. Club objects remain immutable RTK Query result references.
 * No second Redux server-data slice or persisted feed is maintained. */
export class ProgressiveDiscovery {
  private state = initialState('all');
  private listeners = new Set<() => void>();
  private generation = 0;
  private requestAbort: AbortController | null = null;
  private disposed = false;
  private scrollAllowed = false;
  private retryForce = false;

  constructor(
    private readonly request: LeagueRequester,
    private readonly errorMessage: (error: unknown) => string,
  ) {}

  getSnapshot = (): DiscoveryState => this.state;
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private publish(state: DiscoveryState): void {
    this.state = state;
    this.listeners.forEach((listener) => listener());
  }
  private sequence(): readonly DiscoveryLeague[] {
    return this.state.selection === 'all'
      ? discoveryLeagues.map((league) => league.query)
      : [this.state.selection];
  }
  start = (): Promise<void> => {
    this.disposed = false;
    return this.reset(this.state.selection, false);
  };
  select = (selection: DiscoverySelection): Promise<void> => {
    if (selection === this.state.selection || this.disposed) return Promise.resolve();
    return this.reset(selection, false);
  };
  refresh = (): Promise<void> => {
    if (this.disposed || this.state.phase === 'refresh') return Promise.resolve();
    return this.reset(this.state.selection, true);
  };
  private reset(selection: DiscoverySelection, force: boolean): Promise<void> {
    this.generation++;
    this.requestAbort?.abort();
    this.scrollAllowed = false;
    this.retryForce = force;
    this.state = initialState(selection);
    return this.load(force ? 'refresh' : 'initial', force);
  }
  /** Called once after meaningful forward scrolling in a user gesture. */
  allowScrollLoad = (): void => {
    if (this.state.phase === 'idle' && !this.state.error) this.scrollAllowed = true;
  };
  onEndReached = (): Promise<void> => {
    if (!this.scrollAllowed) return Promise.resolve();
    this.scrollAllowed = false;
    return this.loadMore();
  };
  /** Explicit button is also usable for short/empty datasets that cannot scroll. */
  loadMore = (): Promise<void> => {
    if (
      this.disposed ||
      this.state.phase !== 'idle' ||
      this.state.error ||
      this.state.exhausted ||
      this.state.selection !== 'all' ||
      !this.state.loadedLeagues.length
    ) {
      return Promise.resolve();
    }
    return this.load('more', false);
  };
  retry = (): Promise<void> => {
    if (this.disposed || this.state.phase !== 'idle' || !this.state.failedLeague)
      return Promise.resolve();
    return this.load(this.state.loadedLeagues.length ? 'more' : 'initial', this.retryForce);
  };
  private async load(phase: DiscoveryState['phase'], force: boolean): Promise<void> {
    const league = this.sequence()[this.state.nextLeagueIndex];
    if (!league || this.disposed) return;
    const generation = this.generation;
    const controller = new AbortController();
    this.requestAbort = controller;
    this.retryForce = force;
    this.scrollAllowed = false;
    // Synchronous state change protects against repeated events before React renders.
    this.publish({ ...this.state, phase, failedLeague: null, error: null });
    try {
      const incoming = await this.request(league, force, controller.signal);
      if (this.disposed || generation !== this.generation) return;
      const clubs = appendUniqueClubs(this.state.clubs, incoming);
      const nextLeagueIndex = this.state.nextLeagueIndex + 1;
      this.publish({
        ...this.state,
        clubs,
        loadedLeagues: [...this.state.loadedLeagues, league],
        nextLeagueIndex,
        phase: 'idle',
        exhausted: nextLeagueIndex >= this.sequence().length,
        lastAddedCount: clubs.length - this.state.clubs.length,
      });
    } catch (error: unknown) {
      if (this.disposed || generation !== this.generation) return;
      this.publish({
        ...this.state,
        phase: 'idle',
        failedLeague: league,
        error: this.errorMessage(error),
      });
    } finally {
      if (generation === this.generation) this.requestAbort = null;
    }
  }
  dispose = (): void => {
    this.disposed = true;
    this.generation++;
    this.scrollAllowed = false;
    this.requestAbort?.abort();
  };
}
