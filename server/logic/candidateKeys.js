const { getClosure } = require('./closure');
const { getCombinations, setsEqual, isSubset } = require('./utils');

function getCandidateKeys(attributesArray, fds) {
    const attributesSet = new Set(attributesArray);
    
    let allRhs = new Set();
    let allLhs = new Set();
    
    for (const fd of fds) {
        for (const a of fd.rhs) allRhs.add(a);
        for (const a of fd.lhs) allLhs.add(a);
    }
    
    // Attributes that never appear on right MUST be in any candidate key.
    const mustBeInCK = new Set([...attributesSet].filter(x => !allRhs.has(x)));
    
    // Attributes only on Right Side will never be part of a candidate key.
    // Attributes on both sides (or neither, which are in mustBeInCK anyway) are "middle"
    const remainingAttrs = new Set([...attributesSet].filter(x => !mustBeInCK.has(x)));
    const remainingArray = [...remainingAttrs];
    
    let candidateKeys = [];
    
    // If mustBeInCK determines everything, it's the only CK
    if (setsEqual(getClosure(mustBeInCK, fds), attributesSet)) {
        return [[...mustBeInCK].sort()];
    }
    
    // Try combinations of remaining attributes
    for (let r = 1; r <= remainingArray.length; r++) {
        const combos = getCombinations(remainingArray, r);
        
        for (const combo of combos) {
            const testKey = new Set([...mustBeInCK, ...combo]);
            
            // Is it a superkey?
            if (setsEqual(getClosure(testKey, fds), attributesSet)) {
                
                // Is it minimal?
                let isMinimal = true;
                for (const ck of candidateKeys) {
                    const ckSet = new Set(ck);
                    if (isSubset(ckSet, testKey)) {
                        isMinimal = false;
                        break;
                    }
                }
                
                if (isMinimal) {
                    candidateKeys.push([...testKey].sort());
                }
            }
        }
    }
    
    if (candidateKeys.length === 0) {
        candidateKeys.push([...attributesSet].sort());
    }
    
    // Sort keys alphabetically/by length for stable output
    return candidateKeys.sort((a, b) => {
        if (a.length !== b.length) return a.length - b.length;
        return a.join(',').localeCompare(b.join(','));
    });
}

function getPrimeAttributes(candidateKeys) {
    const prime = new Set();
    for (const ck of candidateKeys) {
        for (const attr of ck) {
            prime.add(attr);
        }
    }
    return [...prime].sort();
}

module.exports = { getCandidateKeys, getPrimeAttributes };
