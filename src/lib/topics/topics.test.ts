import { describe, it, expect } from 'vitest';
import { allTopics, findTopic, topicForMode, topicPath, TOPICS } from './index';

describe('topic pages', () => {
  it('have unique paths and a page for every module section', () => {
    const paths = allTopics().map(topicPath);
    expect(new Set(paths).size).toBe(paths.length);
    for (const mode of ['generator', 'sine', 'load', 'threephase'])
      expect(topicForMode('ac', mode)).toBeDefined();
    for (const mode of ['ohm', 'network', 'divider', 'thevenin', 'mesh'])
      expect(topicForMode('circuits', mode)).toBeDefined();
    for (const mode of ['pn', 'diode', 'bjt', 'amp'])
      expect(topicForMode('electronics', mode)).toBeDefined();
    expect(topicForMode('actuators', 'relay')).toBeDefined();
    // The DC motor and stepping motor moved to Electrical machines.
    for (const mode of ['dcmotor', 'stepper'])
      expect(topicForMode('actuators', mode)).toBeUndefined();
    for (const mode of ['transformer', 'induction', 'dc', 'stepper', 'synchronous'])
      expect(topicForMode('machines', mode)).toBeDefined();
    expect(findTopic('machines', 'dc-machine')?.mode).toBe('dc');
    expect(findTopic('machines', 'stepper-motor')?.mode).toBe('stepper');
    expect(findTopic('machines', 'synchronous-machine')?.mode).toBe('synchronous');
    expect(findTopic('ac', 'three-phase')?.mode).toBe('threephase');
    expect(findTopic('actuators', 'relay')?.mode).toBe('relay');
    expect(findTopic('ac', 'nope')).toBeUndefined();
  });

  it('keep the Thai article the same shape as the English one', () => {
    for (const t of allTopics()) {
      const { en, th } = t.text;
      const where = topicPath(t);
      expect(th.sections.length, `${where} sections`).toBe(en.sections.length);
      en.sections.forEach((s, i) => {
        expect(th.sections[i].body.length, `${where} §${i} body`).toBe(s.body.length);
        expect(th.sections[i].formulas?.length, `${where} §${i} formulas`).toBe(s.formulas?.length);
        expect(th.sections[i].bullets?.length, `${where} §${i} bullets`).toBe(s.bullets?.length);
      });
      expect(th.example.steps.length, `${where} example`).toBe(en.example.steps.length);
      expect(th.mistakes.length, `${where} mistakes`).toBe(en.mistakes.length);
      expect(th.faq.length, `${where} faq`).toBe(en.faq.length);
    }
  });

  it('fit search results: titles ≤ 60 characters, descriptions 120–170', () => {
    for (const t of allTopics()) {
      expect(t.seo.title.length, t.seo.title).toBeLessThanOrEqual(60);
      expect(t.seo.description.length, t.seo.description).toBeGreaterThanOrEqual(120);
      expect(t.seo.description.length, t.seo.description).toBeLessThanOrEqual(170);
    }
  });

  it('cover every module that has sections', () => {
    expect(TOPICS.ac.length).toBe(4);
    expect(TOPICS.circuits.length).toBe(5);
    expect(TOPICS.electronics.length).toBe(4);
    expect(TOPICS.actuators.length).toBe(1);
    expect(TOPICS.machines.length).toBe(5);
  });
});
