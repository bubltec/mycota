import { describe, expect, it } from 'vitest';
import {
  CONNECTOR_PLATFORMS,
  SOCIAL_CONNECTORS,
  connectorForPlatform,
  platformsForConnector,
  worstConnectionHealth,
} from './connectors.js';

describe('social connectors', () => {
  it('groups Instagram and Facebook Page under Meta OAuth, not Threads', () => {
    expect(CONNECTOR_PLATFORMS.meta).toEqual(['instagram', 'facebook']);
    expect(connectorForPlatform('instagram')).toBe('meta');
    expect(connectorForPlatform('facebook')).toBe('meta');
    expect(connectorForPlatform('tiktok')).toBe('tiktok');
    expect(platformsForConnector('instagram')).toEqual(['instagram']);
    expect(platformsForConnector('meta')).toEqual(['instagram', 'facebook']);
  });

  it('agrees in both directions for every connector and destination', () => {
    expect(CONNECTOR_PLATFORMS).toEqual({ meta: ['instagram', 'facebook'], tiktok: ['tiktok'], x: ['x'] });
    expect(SOCIAL_CONNECTORS).toEqual(['meta', 'tiktok', 'x']);
    for (const connector of SOCIAL_CONNECTORS) {
      expect(platformsForConnector(connector)).toEqual(CONNECTOR_PLATFORMS[connector]);
      for (const platform of CONNECTOR_PLATFORMS[connector]) {
        expect(connectorForPlatform(platform)).toBe(connector);
        expect(platformsForConnector(platform)).toEqual([platform]);
      }
    }
  });

  it('hands out a copy, and refuses an id it does not know', () => {
    platformsForConnector('meta').pop();
    expect(platformsForConnector('meta')).toEqual(['instagram', 'facebook']);
    expect(() => platformsForConnector('threads')).toThrow('unknown social connector threads');
    expect(() => platformsForConnector('constructor')).toThrow(/unknown/);
  });

  it('treats a connector as connected when any destination is live', () => {
    expect(worstConnectionHealth(['ok', 'needs_reauth'])).toBe('ok');
    expect(worstConnectionHealth(['ok', 'degraded'])).toBe('ok');
    expect(worstConnectionHealth(['needs_reauth'])).toBe('needs_reauth');
    expect(worstConnectionHealth(['ok'])).toBe('ok');
  });
});
