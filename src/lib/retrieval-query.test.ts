import { describe, expect, it } from 'vitest';
import { retrievalQuery } from './retrieval-query';

describe('retrievalQuery', () => {
  it('anchors a bare fragment to the owner', () => {
    expect(retrievalQuery('chess rating', 'Ada')).toBe('Ada: chess rating');
  });
  it('expands pronouns to the owner instead of prefixing', () => {
    expect(retrievalQuery('what does he do at work?', 'Ada')).toBe('what does Ada do at work?');
    expect(retrievalQuery('his chess rating', 'Ada')).toBe("Ada's chess rating");
  });
  it('leaves a question that already names the owner alone', () => {
    expect(retrievalQuery('is ada working on AI?', 'Ada')).toBe('is ada working on AI?');
  });
  it('does not treat a name inside another word as named', () => {
    expect(retrievalQuery('adamant about tabs?', 'Ada')).toBe('Ada: adamant about tabs?');
  });
});
