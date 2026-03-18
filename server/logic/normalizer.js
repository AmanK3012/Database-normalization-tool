/**
 * normalizer.js
 *
 * Academically correct normalization + decomposition for 2NF, 3NF, BCNF.
 * Works for arbitrary schemas and FD sets.
 */

const { isSubset, setsEqual } = require('./utils');
const { getClosure }          = require('./closure');
const { getCandidateKeys, getPrimeAttributes } = require('./candidateKeys');

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Sorted, comma-separated string for a Set or Array */
const fmt = (s) => [...s].sort().join(', ');

/** True if lhs → rhs is trivial (rhs ⊆ lhs) */
const isTrivial = (lhs, rhs) => isSubset(rhs, lhs);

/**
 * Filter FDs whose LHS and RHS attributes all belong to the given relation.
 * @param {Set} relAttrs
 * @param {Array<{lhs:Set,rhs:Set}>} allFds
 */
const projectFDs = (relAttrs, allFds) =>
    allFds.filter(fd => isSubset(fd.lhs, relAttrs) && isSubset(fd.rhs, relAttrs));

/**
 * Is `attrSet` a superkey of `relAttrs` under `fds`?
 * We compute the closure of attrSet restricted to relAttrs.
 */
const isSuperkey = (attrSet, relAttrs, fds) => {
    const relevant = projectFDs(relAttrs, fds);
    const closure  = getClosure(attrSet, relevant);
    return isSubset(relAttrs, closure);
};

/**
 * Find candidate keys of a relation (attrArray) under given fds.
 * Re-uses the existing getCandidateKeys which takes an array + fds.
 */
const getRelationKeys = (relAttrs, allFds) => {
    const projected = projectFDs(relAttrs, allFds);
    return getCandidateKeys([...relAttrs], projected);
};

/**
 * Deduplicate and remove strict subsets from a list of Sets.
 * Keeps maximal sets (none of which is a proper subset of another).
 */
const deduplicateRelations = (relations) => {
    const strs = relations.map(r => fmt(r));
    const unique = relations.filter((r, i) =>
        strs.indexOf(strs[i]) === i         // deduplicate exact duplicates
    );
    return unique.filter((r, i) => {
        for (let j = 0; j < unique.length; j++) {
            if (i !== j && isSubset(unique[j], r) && !setsEqual(unique[j], r)) {
                // r is a proper SUPERSET of unique[j] — wait, isSubset(j, i) means j ⊆ i
                // We remove r if another relation is a proper superset of it
                return true; // keep r — it's not a subset of anything
            }
        }
        return true;
    }).filter((r, i) => {
        // Remove r if it is a strict subset of any other relation
        for (let j = 0; j < unique.length; j++) {
            if (i !== j && isSubset(r, unique[j]) && !setsEqual(r, unique[j])) {
                return false; // r is strict subset of unique[j], drop it
            }
        }
        return true;
    });
};

// ─── Main export ──────────────────────────────────────────────────────────────

function determineNormalForms(attributes, fds, candidateKeys, primeAttributes) {
    const primeSet = new Set(primeAttributes);
    const attrSet  = new Set(attributes);

    const results = {
        '1NF':  { status: true,  violations: [], reason: '', decompositions: [] },
        '2NF':  { status: true,  violations: [], reason: '', decompositions: [] },
        '3NF':  { status: true,  violations: [], reason: '', decompositions: [] },
        'BCNF': { status: true,  violations: [], reason: '', decompositions: [] }
    };

    // 1NF — assumed satisfied for a valid relational schema
    results['1NF'].reason = 'Satisfied: Assuming a valid relational schema with atomic, single-valued attributes.';

    // ── Canonical grouping of FDs: merge RHS for same LHS ────────────────────
    const grouped = new Map();
    for (const fd of fds) {
        const key = [...fd.lhs].sort().join(',');
        if (!grouped.has(key)) grouped.set(key, { lhs: new Set(fd.lhs), rhs: new Set() });
        for (const a of fd.rhs) grouped.get(key).rhs.add(a);
    }
    const groupedFDs = [...grouped.values()];

    // ── Superkey helper (global / original relation) ──────────────────────────
    const isGlobalSuperkey = (lhs) => {
        for (const ck of candidateKeys) {
            if (isSubset(new Set(ck), lhs)) return true;
        }
        return false;
    };

    // ─────────────────────────────────────────────────────────────────────────
    // 2NF CHECK
    // A relation is in 2NF if there are NO partial dependencies:
    //   a non-prime attribute Y is partially dependent on a candidate key K
    //   if there exists a proper subset X ⊂ K such that X → Y.
    // 2NF only matters when at least one CK is composite.
    // ─────────────────────────────────────────────────────────────────────────
    const hasCompositeCK = candidateKeys.some(ck => ck.length > 1);

    const twoNfViolations = []; // { lhs, rhs (only non-primes), fdStr, ckStr }

    if (hasCompositeCK) {
        for (const g of groupedFDs) {
            const lhs = g.lhs;
            const rhs = g.rhs;
            const nonTrivialRhs = new Set([...rhs].filter(a => !lhs.has(a)));
            if (nonTrivialRhs.size === 0) continue;

            const nonPrimeRhs = new Set([...nonTrivialRhs].filter(a => !primeSet.has(a)));
            if (nonPrimeRhs.size === 0) continue;

            for (const ck of candidateKeys) {
                const ckSet = new Set(ck);
                // lhs must be a PROPER subset of this CK
                if (isSubset(lhs, ckSet) && lhs.size < ckSet.size) {
                    results['2NF'].status = false;
                    const fdStr = `${fmt(lhs)} → ${fmt(nonPrimeRhs)}`;
                    const vMsg = `${fmt(lhs)} → ${fmt(rhs)} ` +
                        `(Partial dependency: '${fmt(lhs)}' is a proper subset of ` +
                        `CK {${fmt(ckSet)}} and determines non-prime '${fmt(nonPrimeRhs)}')`;
                    if (!results['2NF'].violations.includes(vMsg)) {
                        results['2NF'].violations.push(vMsg);
                    }
                    // Avoid duplicate violations for same LHS
                    if (!twoNfViolations.some(v => fmt(v.lhs) === fmt(lhs))) {
                        twoNfViolations.push({ lhs, rhs: nonPrimeRhs, ckStr: fmt(ckSet) });
                    }
                    break;
                }
            }
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 3NF CHECK
    // A non-trivial FD X → Y violates 3NF if:
    //   X is not a superkey AND at least one attribute in Y is non-prime.
    // ─────────────────────────────────────────────────────────────────────────
    const threeNfViolations = []; // { lhs, rhs (non-prime part only) }

    for (const g of groupedFDs) {
        const lhs = g.lhs;
        const rhs = g.rhs;
        const nonTrivialRhs = new Set([...rhs].filter(a => !lhs.has(a)));
        if (nonTrivialRhs.size === 0) continue;

        if (!isGlobalSuperkey(lhs)) {
            const nonPrimeRhs = new Set([...nonTrivialRhs].filter(a => !primeSet.has(a)));
            if (nonPrimeRhs.size > 0) {
                results['3NF'].status = false;
                const vMsg = `${fmt(lhs)} → ${fmt(rhs)} ` +
                    `(Transitive/partial dep: '${fmt(lhs)}' is not a superkey and ` +
                    `determines non-prime '${fmt(nonPrimeRhs)}')`;
                if (!results['3NF'].violations.includes(vMsg)) {
                    results['3NF'].violations.push(vMsg);
                }
                if (!threeNfViolations.some(v => fmt(v.lhs) === fmt(lhs))) {
                    threeNfViolations.push({ lhs, rhs: nonPrimeRhs });
                }
            }
        }

        // BCNF violation: determinant not a superkey
        if (!isGlobalSuperkey(lhs)) {
            results['BCNF'].status = false;
            const vMsg = `${fmt(lhs)} → ${fmt(rhs)} (Determinant '${fmt(lhs)}' is not a superkey)`;
            if (!results['BCNF'].violations.includes(vMsg)) {
                results['BCNF'].violations.push(vMsg);
            }
        }
    }

    // Cascade: if not 2NF, cannot be 3NF or BCNF; if not 3NF, cannot be BCNF
    if (!results['2NF'].status) {
        results['3NF'].status = false;
        results['BCNF'].status = false;
    }
    if (!results['3NF'].status) {
        results['BCNF'].status = false;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // SUMMARY REASONS
    // ─────────────────────────────────────────────────────────────────────────
    results['2NF'].reason = results['2NF'].status
        ? 'Satisfied: No partial dependencies — all non-prime attributes are fully dependent on every candidate key.'
        : 'Violated: Partial dependency found — a proper subset of a candidate key determines a non-prime attribute.';

    results['3NF'].reason = results['3NF'].status
        ? 'Satisfied: No transitive dependencies of non-prime attributes on candidate keys.'
        : 'Violated: Transitive dependency found — a non-superkey determinant determines a non-prime attribute.';

    results['BCNF'].reason = results['BCNF'].status
        ? 'Satisfied: Every non-trivial FD determinant is a superkey.'
        : 'Violated: At least one non-trivial FD has a determinant that is not a superkey.';

    // ─────────────────────────────────────────────────────────────────────────
    // 2NF DECOMPOSITION
    //
    // Standard decomposition:
    //   For each partial dependency X → Y (non-prime Y):
    //     New relation Ri = X ∪ Y    (with X as the key)
    //   Remaining relation = original attributes − (all non-prime Y that moved out)
    //   (We keep X in the remaining so its key still holds.)
    // ─────────────────────────────────────────────────────────────────────────
    if (!results['2NF'].status) {
        // Track which non-prime attributes are pulled out
        const removedFromMain = new Set();

        for (const v of twoNfViolations) {
            for (const a of v.rhs) removedFromMain.add(a);
        }

        // Remaining: original − removed non-primes
        // The determinants (X) remain in the original to preserve the key structure
        const remaining2NF = new Set([...attrSet].filter(a => !removedFromMain.has(a)));

        let rc = 1;
        for (const v of twoNfViolations) {
            const relAttrs = new Set([...v.lhs, ...v.rhs]);
            results['2NF'].decompositions.push(
                `Violating FD: ${fmt(v.lhs)} → ${fmt(v.rhs)}\n` +
                `  Reason: '${fmt(v.lhs)}' is a proper subset of CK and determines non-prime '${fmt(v.rhs)}'\n` +
                `  New Relation R${rc++}(${fmt(relAttrs)})\n` +
                `    Key: {${fmt(v.lhs)}}`
            );
        }
        results['2NF'].decompositions.push(
            `Remaining Relation R${rc}(${fmt(remaining2NF)})\n` +
            `  (Contains the full candidate key structure)`
        );
    } else {
        results['2NF'].decompositions.push('Relation is already in 2NF. No decomposition needed.');
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 3NF DECOMPOSITION  — Synthesis Algorithm (Bernstein's)
    //
    // 1. Find a minimal cover (canonical cover) of the FD set.
    // 2. For each FD X → Y in the cover, create a relation R(X ∪ Y).
    // 3. If no relation contains a candidate key of the original schema,
    //    add one relation that consists of a candidate key.
    // 4. Remove any relation that is a proper subset of another.
    //
    // This guarantees: lossless join + dependency preservation + 3NF.
    // ─────────────────────────────────────────────────────────────────────────
    if (!results['3NF'].status) {
        // Step 1 — canonical cover
        const canonFDs = canonicalCover(fds, attrSet);

        // Step 2 — one relation per FD in cover
        const synthRelations = canonFDs.map(fd => new Set([...fd.lhs, ...fd.rhs]));

        // Step 3 — ensure at least one relation contains a candidate key
        const ckCovered = candidateKeys.some(ck => {
            const ckSet = new Set(ck);
            return synthRelations.some(r => isSubset(ckSet, r));
        });
        if (!ckCovered) {
            // Add the smallest candidate key as a relation
            const smallestCK = candidateKeys.reduce((a, b) => a.length <= b.length ? a : b);
            synthRelations.push(new Set(smallestCK));
        }

        // Step 4 — remove strict subsets
        const final3NF = deduplicateRelations(synthRelations);

        let rc = 1;
        // Show the synthesis steps
        results['3NF'].decompositions.push(`Applying 3NF Synthesis (Bernstein's Algorithm):`);
        results['3NF'].decompositions.push(
            `Canonical cover FDs:\n` +
            canonFDs.map(f => `  ${fmt(f.lhs)} → ${fmt(f.rhs)}`).join('\n')
        );
        for (const rel of final3NF) {
            // Find the key of this relation
            const relKeys = getRelationKeys(rel, fds);
            const keyStr = relKeys.map(k => `{${k.join(', ')}}`).join(' or ');
            results['3NF'].decompositions.push(
                `R${rc++}(${fmt(rel)})\n  Key: ${keyStr}`
            );
        }
        results['3NF'].decompositions.push(
            `Final 3NF Relations (${final3NF.length} total — lossless-join, dependency-preserving)`
        );
    } else {
        results['3NF'].decompositions.push('Relation is already in 3NF. No decomposition needed.');
    }

    // ─────────────────────────────────────────────────────────────────────────
    // BCNF DECOMPOSITION — Iterative / Recursive approach
    //
    // Standard rule: for each relation R with violating FD X → Y (X not superkey):
    //   R1 = X ∪ Y           (X is key of R1)
    //   R2 = R − (Y − X)     (keeps X so the join attribute is preserved)
    // Recurse on R1 and R2.
    // ─────────────────────────────────────────────────────────────────────────
    if (!results['BCNF'].status) {
        const bcnfSteps   = [];
        let   relCounter  = { n: 1 };
        const finalRelations = bcnfDecompose(attrSet, fds, bcnfSteps, relCounter);

        for (const step of bcnfSteps) {
            results['BCNF'].decompositions.push(step);
        }

        let finalStr = `Final BCNF Relations (${finalRelations.length} total):\n`;
        let bc = 1;
        for (const rel of finalRelations) {
            const relKeys = getRelationKeys(rel, fds);
            const keyStr = relKeys.map(k => `{${k.join(', ')}}`).join(' or ');
            finalStr += `  R${bc++}(${fmt(rel)})  —  Key: ${keyStr}\n`;
        }
        results['BCNF'].decompositions.push(finalStr.trim());
    } else {
        results['BCNF'].decompositions.push('Relation is already in BCNF. No decomposition needed.');
    }

    return results;
}

// ─── BCNF Decompose (recursive) ───────────────────────────────────────────────

function bcnfDecompose(relAttrs, allFds, steps, counter) {
    // Project FDs onto this relation
    const projected = projectFDs(relAttrs, allFds);

    // Find a violating FD: X → Y where X is not a superkey of relAttrs under projected FDs
    let violating = null;
    for (const fd of projected) {
        const nonTrivRhs = new Set([...fd.rhs].filter(a => !fd.lhs.has(a)));
        if (nonTrivRhs.size === 0) continue;
        if (!isSuperkey(fd.lhs, relAttrs, allFds)) {
            violating = { lhs: fd.lhs, rhs: nonTrivRhs };
            break;
        }
    }

    if (!violating) {
        // No violation — this relation already satisfies BCNF
        return [relAttrs];
    }

    // Decompose
    const X = violating.lhs;
    const Y = violating.rhs;

    // R1 = X ∪ Y
    const r1 = new Set([...X, ...Y]);
    // R2 = R − (Y − X)   i.e. remove from R those attrs in Y that are not in X
    const yMinusX = new Set([...Y].filter(a => !X.has(a)));
    const r2 = new Set([...relAttrs].filter(a => !yMinusX.has(a)));

    const n1 = counter.n++;
    const n2 = counter.n++;

    steps.push(
        `Relation: (${fmt(relAttrs)})\n` +
        `  Violating FD: ${fmt(X)} → ${fmt(Y)}\n` +
        `  Decomposition:\n` +
        `    R${n1}(${fmt(r1)})  ← contains key {${fmt(X)}}\n` +
        `    R${n2}(${fmt(r2)})  ← remaining`
    );

    const part1 = bcnfDecompose(r1, allFds, steps, counter);
    const part2 = bcnfDecompose(r2, allFds, steps, counter);

    return deduplicateRelations([...part1, ...part2]);
}

// ─── Canonical Cover ──────────────────────────────────────────────────────────
/**
 * Compute a canonical (minimal) cover for a set of FDs.
 * Steps:
 *   1. Split RHS into singletons.
 *   2. Remove extraneous attributes from LHS.
 *   3. Remove redundant FDs.
 *
 * Returns Array<{lhs: Set, rhs: Set}> (each rhs is a singleton Set).
 */
function canonicalCover(fds, attrSet) {
    // Step 1: split RHS
    let cover = [];
    for (const fd of fds) {
        for (const b of fd.rhs) {
            if (!fd.lhs.has(b)) { // skip trivial
                cover.push({ lhs: new Set(fd.lhs), rhs: new Set([b]) });
            }
        }
    }

    // Step 2: remove extraneous LHS attributes
    let changed = true;
    while (changed) {
        changed = false;
        for (const fd of cover) {
            for (const a of [...fd.lhs]) {
                if (fd.lhs.size === 1) break; // can't shrink a singleton LHS
                const reducedLhs = new Set([...fd.lhs].filter(x => x !== a));
                // Check if reducedLhs → fd.rhs is derivable from cover
                const cl = getClosure(reducedLhs, cover);
                if (isSubset(fd.rhs, cl)) {
                    fd.lhs = reducedLhs;
                    changed = true;
                }
            }
        }
    }

    // Step 3: remove redundant FDs
    let result = [];
    for (let i = 0; i < cover.length; i++) {
        const withoutI = cover.filter((_, idx) => idx !== i);
        const cl = getClosure(cover[i].lhs, withoutI);
        if (!isSubset(cover[i].rhs, cl)) {
            result.push(cover[i]); // not redundant
        }
        // else: redundant — drop it
    }

    // Merge FDs with same LHS back together (for readability in steps)
    const merged = new Map();
    for (const fd of result) {
        const key = [...fd.lhs].sort().join(',');
        if (!merged.has(key)) merged.set(key, { lhs: new Set(fd.lhs), rhs: new Set() });
        for (const b of fd.rhs) merged.get(key).rhs.add(b);
    }

    return [...merged.values()];
}

module.exports = { determineNormalForms };
