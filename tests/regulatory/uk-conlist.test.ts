/**
 * UK ConList.csv parsing (OFSI 2022 layout).
 */

import { describe, it, expect } from 'vitest';

import { parseUkCsv } from '../../services/regulatory/providers/list-downloader';

const HEADER =
  'Name 6,Name 1,Name 2,Name 3,Name 4,Name 5,Title,Name Non-Latin Script,Non-Latin Script Type,Non-Latin Script Language,DOB,Town of Birth,Country of Birth,Nationality,Passport Number,Passport Details,National Identification Number,National Identification Details,Position,Address 1,Address 2,Address 3,Address 4,Address 5,Address 6,Post/Zip Code,Country,Other Information,Group Type,Alias Type,Alias Quality,Regime,Listed On,UK Sanctions List Date Designated,Last Updated,Group ID';

const FILE = [
  'Last Updated,14/12/2026',
  HEADER,
  'KONY,Joseph,,,,,,,,,00/00/1959,"(1) Palaro Village, Palaro Parish (2) Odek",Uganda,,,,,,Commander,,,,,,Basse-Kotto,,Central African Republic,"(UK Sanctions List Ref):CAF0010. (UN Ref):CFi.009.",Individual,Primary name,,Central African Republic,07/03/2016,07/03/2016,01/02/2021,13344',
  'HAJI KHAIRULLAH HAJI SATTAR MONEY EXCHANGE,,,,,,,,,,,,,,,,,,,Branch Office 12,Sarafi Market,Wesh,,Spin Boldak District,,,Afghanistan,"(UK Sanctions List Ref):AFG0001. (UN Ref):TAe.010.",Entity,Primary name,,Afghanistan,29/06/2012,29/06/2012,04/08/2026,12703',
  '',
].join('\r\n');

describe('parseUkCsv', () => {
  it('skips the Last Updated line and the header', () => {
    const entries = parseUkCsv(FILE);
    expect(entries.map((e) => e.entityName)).toEqual([
      'KONY Joseph',
      'HAJI KHAIRULLAH HAJI SATTAR MONEY EXCHANGE',
    ]);
  });

  it('reads the entity type from Group Type, not Title', () => {
    const entries = parseUkCsv(FILE);
    expect(entries.map((e) => e.entityType)).toEqual(['individual', 'entity']);
  });

  it('reads Listed On as DD/MM/YYYY', () => {
    const entries = parseUkCsv(FILE);
    expect(entries[0].sanctionedSince.toISOString().slice(0, 10)).toBe('2016-03-07');
    expect(entries[1].sanctionedSince.toISOString().slice(0, 10)).toBe('2012-06-29');
  });
});
