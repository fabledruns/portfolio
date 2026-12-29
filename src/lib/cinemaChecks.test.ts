import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import {
  ABOUT_STATEMENT,
  CHAPTER_SLABS,
  DISPLAY_STRINGS_FOR_AUDIT,
  EFFICIENCY_CONTENT,
  FORCEFIELD_CONTENT,
  HERMANN_CONTENT,
  SITE_META,
  SOCIAL_LINKS,
  SUPERPRIME_CONTENT,
} from '../data/cinemaData.ts';
import {
  collectAllCopy,
  findRestrictedTerms,
  getCopyrightYear,
  hasLowercaseLetters,
  isVerifiedHttpsUrl,
} from './cinemaChecks.ts';

describe('Site typography, SEO, and content integrity', () => {
  it('uses actual uppercase source text for every Unbounded display headline', () => {
    assert.ok(DISPLAY_STRINGS_FOR_AUDIT.length >= 10);
    for (const headline of DISPLAY_STRINGS_FOR_AUDIT) {
      assert.equal(
        hasLowercaseLetters(headline),
        false,
        `Display headline must be actual uppercase source text: "${headline}"`,
      );
    }
    assert.equal(SITE_META.heroDisplayLineOne, 'JEHOSHUA');
    assert.equal(SITE_META.heroDisplayLineTwo, 'M.');
  });

  it('contains zero restricted educational or age terms anywhere in copy or SEO metadata', () => {
    const html = fs.readFileSync('index.html', 'utf8');
    const allText = `${collectAllCopy({
      SITE_META,
      ABOUT_STATEMENT,
      CHAPTER_SLABS,
      HERMANN_CONTENT,
      FORCEFIELD_CONTENT,
      SUPERPRIME_CONTENT,
      EFFICIENCY_CONTENT,
      SOCIAL_LINKS,
    })} ${html}`;
    assert.deepEqual(findRestrictedTerms(allText), []);
  });

  it('links only to verified HTTPS domains and keeps superprime without a public site', () => {
    const urls = [
      SITE_META.siteUrl,
      HERMANN_CONTENT.url,
      FORCEFIELD_CONTENT.url,
      SUPERPRIME_CONTENT.url,
      ...SOCIAL_LINKS.map((s) => s.href),
    ];

    for (const url of urls) {
      assert.equal(isVerifiedHttpsUrl(url), true, `Unverified URL: ${url}`);
    }

    assert.equal(SUPERPRIME_CONTENT.url, 'https://github.com/superprimehq');
    const efficiencySlab = CHAPTER_SLABS.find((slab) => slab.id === 'efficiency');
    assert.equal(efficiencySlab?.externalUrl, undefined);
  });

  it('uses the verified email, current dynamic year, and valid SEO tags', () => {
    assert.equal(SITE_META.email, 'inquiries@jehoshua.me');
    assert.equal(getCopyrightYear(new Date('2026-06-15T00:00:00Z')), 2026);
    assert.ok(SITE_META.title.length >= 30 && SITE_META.title.length <= 60);
    assert.ok(
      SITE_META.description.length >= 120 && SITE_META.description.length <= 160,
    );

    const html = fs.readFileSync('index.html', 'utf8');
    assert.ok(html.includes('application/ld+json'));
    assert.ok(html.includes('og:site_name'));
    assert.ok(html.includes('rel="canonical"'));
    assert.ok(html.includes('rel="me"'));

    const ldMatch = html.match(
      /<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/,
    );
    assert.ok(ldMatch, 'Missing JSON-LD script block');
    const graph = JSON.parse(ldMatch[1])['@graph'] as Array<Record<string, unknown>>;
    const byType = (type: string) => graph.find((node) => node['@type'] === type);

    const person = byType('Person');
    const website = byType('WebSite');
    const org = byType('Organization');
    const hermann = byType('CreativeWork');
    const forcefield = byType('SoftwareSourceCode');
    const profilePage = byType('ProfilePage');

    assert.ok(person && website && org && hermann && forcefield && profilePage);
    const metaContent = (pattern: RegExp) => {
      const match = html.match(pattern);
      assert.ok(match, `Missing metadata matching ${pattern}`);
      return match[1].replaceAll('&amp;', '&');
    };
    const description = SITE_META.description;
    assert.equal(
      metaContent(/<title>([\s\S]*?)<\/title>/),
      SITE_META.title,
    );
    assert.equal(
      metaContent(/name="description"\s+content="([^"]+)"/),
      description,
    );
    assert.equal(
      metaContent(/property="og:title"\s+content="([^"]+)"/),
      SITE_META.title,
    );
    assert.equal(
      metaContent(/property="og:description"\s+content="([^"]+)"/),
      description,
    );
    assert.equal(
      metaContent(/name="twitter:title"\s+content="([^"]+)"/),
      SITE_META.title,
    );
    assert.equal(
      metaContent(/name="twitter:description"\s+content="([^"]+)"/),
      description,
    );
    assert.equal(website.description, description);
    assert.equal(profilePage.name, SITE_META.title);
    assert.equal(person.description, description);
    assert.equal(
      person.jobTitle,
      'Artificial Cognition Researcher, Engineer & Founder',
    );
    assert.deepEqual(person.knowsAbout, [
      'Artificial Cognition',
      'Non-Neural Computation',
      'Computational Reasoning',
      'Artificial Intelligence',
      'Agent Infrastructure',
      'Systems Engineering',
    ]);
    assert.equal(
      (profilePage.mainEntity as Record<string, string>)['@id'],
      person['@id'],
    );
    assert.equal(hermann.description, HERMANN_CONTENT.summary);
    assert.equal(hermann.url, HERMANN_CONTENT.url);
    assert.deepEqual(person.sameAs, [
      'https://github.com/fabledruns',
      'https://www.linkedin.com/in/jehoshua-m/',
      'https://www.youtube.com/@FabledRuns',
      'https://peerlist.io/jehoshuam',
      'https://www.instagram.com/jehoshua.m/',
      'https://x.com/JehoshuaM1',
    ]);
    assert.equal(org.name, 'superprime');
    assert.equal(
      (org.founder as Record<string, string>)['@id'],
      'https://jehoshua.me/#person',
    );
    assert.equal(
      (person.affiliation as Record<string, string>)['@id'],
      'https://github.com/superprimehq#org',
    );

    const robots = fs.readFileSync('public/robots.txt', 'utf8');
    const sitemap = fs.readFileSync('public/sitemap.xml', 'utf8');
    assert.ok(robots.includes('Sitemap: https://jehoshua.me/sitemap.xml'));
    assert.ok(sitemap.includes('<loc>https://jehoshua.me/</loc>'));
  });
});
