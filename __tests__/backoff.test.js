// Unit tests for backoff tracker (invisible perf optimization)
import { BackoffTracker, getBackoffTracker, getBackoffHealthSummary } from '../src/utils/backoff';

describe('BackoffTracker', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('allows first attempt immediately', () => {
    const tracker = new BackoffTracker('test');
    expect(tracker.canAttempt()).toBe(true);
  });

  test('records success and resets consecutive failures', () => {
    const tracker = new BackoffTracker('test');
    tracker.recordFailure();
    tracker.recordFailure();
    expect(tracker.consecutiveFailures).toBe(2);

    tracker.recordSuccess('provider-a');
    expect(tracker.consecutiveFailures).toBe(0);
    expect(tracker.provider).toBe('provider-a');
  });

  test('calculates exponential backoff delay', () => {
    const tracker = new BackoffTracker('test', { baseDelayMs: 1000, maxDelayMs: 10000 });

    expect(tracker.getBackoffDelay()).toBe(0); // no failures yet

    tracker.recordFailure();
    expect(tracker.getBackoffDelay()).toBe(1000); // 1st failure: base delay

    tracker.recordFailure();
    expect(tracker.getBackoffDelay()).toBe(2000); // 2nd failure: 2x

    tracker.recordFailure();
    expect(tracker.getBackoffDelay()).toBe(4000); // 3rd failure: 4x

    tracker.recordFailure();
    tracker.recordFailure();
    tracker.recordFailure();
    expect(tracker.getBackoffDelay()).toBe(10000); // capped at maxDelay
  });

  test('respects backoff delay before allowing next attempt', () => {
    const tracker = new BackoffTracker('test', { baseDelayMs: 1000 });

    tracker.recordFailure();
    expect(tracker.canAttempt()).toBe(false);

    jest.advanceTimersByTime(999);
    expect(tracker.canAttempt()).toBe(false);

    jest.advanceTimersByTime(1);
    expect(tracker.canAttempt()).toBe(true);
  });

  test('getHealth returns correct status', () => {
    const tracker = new BackoffTracker('fx', { baseDelayMs: 2000 });

    const initialHealth = tracker.getHealth();
    expect(initialHealth.healthy).toBe(true);
    expect(initialHealth.consecutiveFailures).toBe(0);

    tracker.recordFailure();
    const failedHealth = tracker.getHealth();
    expect(failedHealth.healthy).toBe(false);
    expect(failedHealth.consecutiveFailures).toBe(1);
    expect(failedHealth.backoffDelay).toBe(2000);
  });

  test('singleton getBackoffTracker returns same instance', () => {
    const t1 = getBackoffTracker('fx');
    const t2 = getBackoffTracker('fx');
    expect(t1).toBe(t2);
  });

  test('getBackoffHealthSummary aggregates all trackers', () => {
    const fx = getBackoffTracker('fx');
    const news = getBackoffTracker('news');

    fx.recordSuccess('provider-x');
    news.recordFailure();

    const summary = getBackoffHealthSummary();
    expect(summary.fx.healthy).toBe(true);
    expect(summary.news.healthy).toBe(false);
  });
});
