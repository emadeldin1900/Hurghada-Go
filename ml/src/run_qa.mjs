/**
 * Hurghada Go — 50-Case Unseen Edge-Case QA & Latency Verification Runner
 * Runs via: npm run ml:qa
 *
 * Tests:
 *  - 16 Bilingual Sentiment cases (including Arabic & English negation traps)
 *  - 14 Multi-Label 10-Vibe detection cases (including negated-vibe suppression)
 *  - 10 Personalized RankNet Recommender cases (budget, category, vibe, area)
 *  -  5 Fair Price Valuation cases (sanity bounds & label integrity)
 *  -  5 Security / Anti-Spam / XSS / Vibe-Whitelist validation cases
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLACES_DATA } from '../../src/data/placesData.js';
import {
    analyzeReview,
    analyzeQueryIntent,
    estimatePlacePrice,
    recommendPlaces,
} from '../../src/services/ai/mlEngine.js';
import { validateReviewInput } from '../../src/utils/security.js';
import { chatAdvisorService } from '../../src/services/ai/chatAdvisorService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '../..');

async function main() {
    const suite = JSON.parse(fs.readFileSync(path.join(ROOT, 'ml/tests/qa_test_cases.json'), 'utf8'));
    const results = [];
    const latencies = [];

    // 1. Sentiment QA (16)
    for (const tc of suite.sentimentCases) {
        const out = analyzeReview(tc.text);
        latencies.push(out.latencyMs);
        const passed = out.sentiment === tc.expected;
        results.push({
            id: tc.id,
            group: 'sentiment',
            tag: tc.tag,
            passed,
            expected: tc.expected,
            actual: `${out.sentiment} (${Math.round(out.confidence * 100)}%)`,
        });
    }

    // 2. Multi-Label Vibe QA (14)
    for (const tc of suite.vibeCases) {
        const out = analyzeReview(tc.text);
        latencies.push(out.latencyMs);
        const hasAll = tc.mustInclude.every((v) => out.detectedVibes.includes(v));
        const excludesAll = tc.mustExclude.every((v) => !out.detectedVibes.includes(v));
        const passed = hasAll && excludesAll;
        results.push({
            id: tc.id,
            group: 'vibes',
            passed,
            expected: `include:[${tc.mustInclude.join(',')}] exclude:[${tc.mustExclude.join(',')}]`,
            actual: `[${out.detectedVibes.join(',')}]`,
        });
    }

    // 3. Recommender QA (10)
    for (const tc of suite.recommenderCases) {
        const out = recommendPlaces({ query: tc.query, catalog: PLACES_DATA, topK: 3 });
        latencies.push(out.latencyMs);
        const top3 = out.results;
        const top1 = top3[0];
        let passed = Boolean(top1);

        if (passed && tc.expectCategory) {
            passed = top1.category === tc.expectCategory;
        }
        if (passed && tc.expectMaxPrice) {
            passed = Number(top1.priceValue) <= tc.expectMaxPrice;
        }
        if (passed && tc.expectAreaSubstr) {
            const areaHit = top3.some((p) =>
                `${p.area || ''} ${p.location || ''}`.toLowerCase().includes(tc.expectAreaSubstr.toLowerCase())
            );
            passed = areaHit;
        }
        if (passed && tc.expectAnyVibe?.length) {
            passed = tc.expectAnyVibe.some((v) => (top1.vibes || []).includes(v));
        }

        results.push({
            id: tc.id,
            group: 'recommender',
            passed,
            expected: `${tc.expectCategory || 'any'} | max:${tc.expectMaxPrice || 'any'}`,
            actual: top1 ? `${top1.id} (${top1.category}, ${top1.priceValue} EGP, ${top1.matchScore}%)` : 'none',
        });
    }

    // 4. Price Valuation QA (5)
    for (const tc of suite.priceCases) {
        const place = PLACES_DATA.find((p) => p.id === tc.placeId);
        const t0 = performance.now();
        const evalOut = estimatePlacePrice(place);
        latencies.push(Number((performance.now() - t0).toFixed(2)));

        const inRange = evalOut.expectedPrice >= tc.expectMinExpected && evalOut.expectedPrice <= tc.expectMaxExpected;
        const validLabel = ['great_value', 'fair_price', 'premium'].includes(evalOut.priceLabel);
        const passed = Boolean(place) && inRange && validLabel && evalOut.valueScore >= 18 && evalOut.valueScore <= 99;
        results.push({
            id: tc.id,
            group: 'price',
            passed,
            expected: `${tc.expectMinExpected}-${tc.expectMaxExpected} EGP`,
            actual: `exp:${evalOut.expectedPrice} EGP | actual:${evalOut.actualPrice} | ${evalOut.priceLabel} (${evalOut.valueScore}/100)`,
        });
    }

    // 5. Security & Sanitization QA (5)
    for (const tc of suite.securityCases) {
        const res = validateReviewInput(tc.input);
        let passed = res.valid === tc.expectValid;
        if (passed && tc.expectReason) passed = res.reason === tc.expectReason;
        if (passed && tc.forbidSubstr) passed = !res.sanitized.text.toLowerCase().includes(tc.forbidSubstr);
        if (passed && tc.expectVibes) {
            passed = JSON.stringify(res.sanitized.vibes) === JSON.stringify(tc.expectVibes);
        }
        results.push({
            id: tc.id,
            group: 'security',
            passed,
            expected: tc.kind,
            actual: res.valid ? `valid (${res.sanitized.vibes.join(',')})` : `blocked:${res.reason}`,
        });
    }

    // 6. Exclusions, Adults-Only, Egyptian/MSA/EN/Arabizi & Intent QA (20)
    for (const tc of suite.exclusionAndIntentCases || []) {
        const nlu = analyzeQueryIntent(tc.query, PLACES_DATA);
        const rec = recommendPlaces({ query: tc.query, catalog: PLACES_DATA, topK: 4 });
        latencies.push(rec.latencyMs);

        let passed = true;
        if (tc.expectExcludedVibe && !nlu.excludedVibes.includes(tc.expectExcludedVibe)) passed = false;
        if (tc.expectAdultsOnly && !nlu.adultsOnly) passed = false;
        if (tc.expectNonSwimmer && !nlu.nonSwimmer) passed = false;
        if (tc.expectIntent && nlu.intent !== tc.expectIntent) passed = false;
        if (tc.expectIntentAny && !tc.expectIntentAny.includes(nlu.intent)) passed = false;
        if (tc.expectMentionedId && !nlu.mentionedPlaces.some((p) => p.id === tc.expectMentionedId)) passed = false;
        if (tc.forbidResultVibe) {
            const leak = rec.results.some((p) => (p.vibes || []).includes(tc.forbidResultVibe));
            if (leak) passed = false;
        }
        if (tc.expectAnyTopId && rec.results.length > 0) {
            if (!tc.expectAnyTopId.includes(rec.results[0].id)) passed = false;
        }

        results.push({
            id: tc.id,
            group: 'exclusions_intent',
            passed,
            expected: JSON.stringify({
                intent: tc.expectIntent || tc.expectIntentAny,
                excl: tc.expectExcludedVibe,
                adultsOnly: tc.expectAdultsOnly,
                nonSwim: tc.expectNonSwimmer,
                forbid: tc.forbidResultVibe,
            }),
            actual: `intent=${nlu.intent} excl=[${nlu.excludedVibes.join(',')}] adults=${nlu.adultsOnly} top1=${rec.results[0]?.id || 'none'}`,
        });
    }

    // 7. Granular Bilingual Booking Intelligence QA (25 unseen Egyptian AR + MSA + EN + Franco cases)
    for (const tc of suite.bookingCases || []) {
        const nlu = analyzeQueryIntent(tc.query, PLACES_DATA);
        const reply = await chatAdvisorService.askAdvisor({ query: tc.query, history: [], lang: 'ar', placesList: PLACES_DATA });
        latencies.push(nlu.latencyMs);

        let passed = true;
        if (tc.expectIntent && nlu.intent !== tc.expectIntent) passed = false;
        if (tc.expectGuests && nlu.guests !== tc.expectGuests) passed = false;
        if (tc.expectDays && nlu.days !== tc.expectDays) passed = false;
        if (tc.expectChildren && nlu.children !== tc.expectChildren) passed = false;
        if (tc.expectDate && nlu.bookingDate !== tc.expectDate) passed = false;
        if (tc.expectBoard && nlu.mealBoard !== tc.expectBoard) passed = false;
        if (tc.expectDayUse && !nlu.isDayUse) passed = false;
        if (tc.expectAdultsOnly && !nlu.adultsOnly) passed = false;
        if (tc.expectMentionedId && !nlu.mentionedPlaces.some((p) => p.id === tc.expectMentionedId)) passed = false;
        if (tc.forbidResultVibe && reply.places.some((p) => (p.vibes || []).includes(tc.forbidResultVibe))) passed = false;
        if (!reply.message || reply.message.length < 30 || reply.source !== 'custom-ml-v2') passed = false;

        results.push({
            id: tc.id,
            group: 'booking_nlu',
            passed,
            expected: JSON.stringify({
                intent: tc.expectIntent,
                guests: tc.expectGuests,
                days: tc.expectDays,
                children: tc.expectChildren,
                date: tc.expectDate,
                board: tc.expectBoard,
                dayUse: tc.expectDayUse,
                adultsOnly: tc.expectAdultsOnly,
            }),
            actual: `intent=${nlu.intent} guests=${nlu.guests} days=${nlu.days} kids=${nlu.children} date=${nlu.bookingDate} board=${nlu.mealBoard} dayUse=${nlu.isDayUse} places=${reply.places.length}`,
        });
    }

    const total = results.length;
    const passedCount = results.filter((r) => r.passed).length;
    const passRatePct = Number(((passedCount / total) * 100).toFixed(1));
    const avgLatencyMs = Number((latencies.reduce((a, b) => a + b, 0) / Math.max(1, latencies.length)).toFixed(2));
    const maxLatencyMs = Number(Math.max(...latencies).toFixed(2));

    const byGroup = {};
    for (const r of results) {
        if (!byGroup[r.group]) byGroup[r.group] = { passed: 0, total: 0 };
        byGroup[r.group].total += 1;
        if (r.passed) byGroup[r.group].passed += 1;
    }

    const summary = {
        runAt: new Date().toISOString(),
        totalCases: total,
        passedCases: passedCount,
        failedCases: total - passedCount,
        passRatePct,
        avgLatencyMs,
        maxLatencyMs,
        byGroup,
        failures: results.filter((r) => !r.passed),
    };

    fs.writeFileSync(path.join(ROOT, 'ml/qa_results.json'), JSON.stringify(summary, null, 2), 'utf8');

    console.log(`\n🧪 Hurghada Go ${total}-Case Unseen Edge-Case QA Results:`);
    console.log(`   Overall: ${passedCount}/${total} passed (${passRatePct}%) | Avg Latency: ${avgLatencyMs}ms (Max: ${maxLatencyMs}ms)`);
    for (const [grp, stats] of Object.entries(byGroup)) {
        console.log(`   • ${grp.padEnd(12)}: ${stats.passed}/${stats.total} (${Math.round((stats.passed / stats.total) * 100)}%)`);
    }

    if (summary.failures.length > 0) {
        console.log('\n   Failed Cases:');
        for (const f of summary.failures) {
            console.log(`     ✗ [${f.id}] (${f.group}) expected=${f.expected} | actual=${f.actual}`);
        }
    } else {
        console.log('\n   ✅ 100% of edge cases passed!');
    }

    if (passRatePct < 90) {
        process.exitCode = 1;
    }
}

main();
