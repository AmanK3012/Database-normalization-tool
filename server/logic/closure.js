const { isSubset } = require('./utils');

/**
 * Computes closure for a set of attributes over a set of FDs
 * @param {Set} attributesSet 
 * @param {Array} fds Array of objects {lhs: Set, rhs: Set}
 * @returns {Set}
 */
function getClosure(attributesSet, fds) {
    let closure = new Set(attributesSet);
    let changed = true;
    
    while (changed) {
        changed = false;
        for (const fd of fds) {
            // If LHS is subset of closure, and RHS is NOT entirely in closure
            if (isSubset(fd.lhs, closure) && !isSubset(fd.rhs, closure)) {
                // Add RHS to closure
                for (const attr of fd.rhs) {
                    if (!closure.has(attr)) {
                        closure.add(attr);
                        changed = true;
                    }
                }
            }
        }
    }
    return closure;
}

module.exports = { getClosure };
