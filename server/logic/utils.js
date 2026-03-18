/**
 * Check if A is subset of B
 * @param {Set} setA 
 * @param {Set} setB 
 */
function isSubset(setA, setB) {
    for (let elem of setA) {
        if (!setB.has(elem)) {
            return false;
        }
    }
    return true;
}

/**
 * Check if A == B
 */
function setsEqual(setA, setB) {
    return setA.size === setB.size && isSubset(setA, setB);
}

/**
 * Returns all combinations of size k from array arr
 */
function getCombinations(arr, k) {
    let result = [];

    function combine(start, path) {
        if (path.length === k) {
            result.push([...path]);
            return;
        }
        for (let i = start; i < arr.length; i++) {
            path.push(arr[i]);
            combine(i + 1, path);
            path.pop();
        }
    }

    combine(0, []);
    return result;
}

module.exports = { isSubset, setsEqual, getCombinations };
