import test from 'node:test';
import assert from 'node:assert/strict';
import {lookupConvention, identifyConvention, conventionCatalogInfo} from '../src/conventions.js';
import {detectPayrollSector} from '../src/forecast.js';
test('référentiel national exhaustif des codes du fichier source, pas de calcul',()=>{
 assert.equal(conventionCatalogInfo.count,786);assert.equal(conventionCatalogInfo.publishedAt,'2026-11-25');
 assert.equal(lookupConvention(16,'2026-12').idcc,'0016');
 assert.match(lookupConvention('0016','2026-12').title,/transports routiers/i);
 assert.equal(lookupConvention('9999','2026-12').status,'code-technique');
 assert.equal(lookupConvention('9998','2026-12').status,'code-technique');
 assert.equal(lookupConvention('0016','2026-12').status,'referentiel');
 assert.equal(lookupConvention('0016','1940-12').status,'hors-periode');
});
test('IDCC explicite, nom complet unique, conflit ou APE seul',()=>{
 assert.equal(identifyConvention('IDCC 1979','2026-12').entry.idcc,'1979');
 assert.equal(identifyConvention('Convention collective HCR','2026-12').code,'1979');
 assert.equal(identifyConvention('Convention collective Syntec','2026-12').code,'1486');
 assert.equal(identifyConvention('Code APE: 5610A\nEmploi: cuisinier','2026-12').status,'non-identifie');
 assert.equal(identifyConvention('IDCC 1979\nIDCC 1501','2026-12').status,'ambigu');
 assert.equal(identifyConvention('CCN commerce','2026-12').status,'non-identifie');
});
test('aucune nouvelle règle conventionnelle appliquée automatiquement',()=>{
 assert.equal(detectPayrollSector('IDCC 1979','2026-12').rule,null);
 assert.match(detectPayrollSector('IDCC 1979','2026-12').label,/restaurants/i);
 assert.equal(detectPayrollSector('Convention collective Sécurité\nClassif: AEXP11\nEmploi: opérateur sûreté qualifié','2026-12').rule,'airport');
 assert.equal(detectPayrollSector('IDCC 1351\nIDCC 1501\nEmploi: opérateur sûreté aéroportuaire','2026-12').rule,null);
});
