/**
 * Parses relation schema string like R(A,B,C) or A, B, C into an array of attributes
 */
function parseSchema(schemaStr) {
    if (!schemaStr) return [];
    schemaStr = schemaStr.trim();
    
    // Extract everything inside parentheses if format is like R(A,B,C)
    const match = schemaStr.match(/\((.*?)\)/);
    if (match && match[1]) {
        schemaStr = match[1];
    }
        
    // Split by commas, trim, filter empty
    const attrs = schemaStr.split(',').map(a => a.trim()).filter(a => a.length > 0);
    // Remove duplicates while preserving order
    return [...new Set(attrs)];
}

/**
 * Parses functional dependency string
 */
function parseFDs(fdsStr, attributes = null) {
    if (!fdsStr || fdsStr.trim() === '') {
        return { parsedFDs: [], displayFDs: [] };
    }
    
    const lines = fdsStr.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    let parsedFDs = [];
    
    for (const line of lines) {
        if (!line.includes('->')) {
            throw new Error(`Invalid FD format (missing '->'): ${line}`);
        }
        
        const parts = line.split('->');
        if (parts.length > 2) {
             throw new Error(`Invalid FD format (multiple '->'): ${line}`);
        }
        
        const lhsStr = parts[0].trim();
        const rhsStr = parts[1].trim();
        
        if (!lhsStr || !rhsStr) {
            throw new Error(`Invalid FD (empty left or right side): ${line}`);
        }
        
        const extractAttrs = (str) => {
            if (str.includes(',')) {
                return str.split(',').map(s => s.trim()).filter(s => s.length > 0);
            }
            
            // If no commas, try to match known attributes or fallback to single characters
            let attrs = [];
            let unparsed = str.replace(/\s+/g, '');
            
            if (attributes && attributes.length > 0) {
                 // Sort attributes by length descending to match longest first (e.g. StudentID before S)
                 const sortedAttrs = [...attributes].sort((a, b) => b.length - a.length);
                 
                 while (unparsed.length > 0) {
                     let matched = false;
                     for (const a of sortedAttrs) {
                         if (unparsed.startsWith(a)) {
                             attrs.push(a);
                             unparsed = unparsed.substring(a.length);
                             matched = true;
                             break;
                         }
                     }
                     if (!matched) {
                         // Fallback
                         attrs.push(unparsed.charAt(0));
                         unparsed = unparsed.substring(1);
                     }
                 }
                 return attrs;
            } else {
                 return unparsed.split('');
            }
        };
        
        const lhs = extractAttrs(lhsStr);
        const rhs = extractAttrs(rhsStr);
        
        // Validation against schema
        if (attributes && attributes.length > 0) {
            for (const attr of [...lhs, ...rhs]) {
                if (!attributes.includes(attr)) {
                    throw new Error(`Attribute '${attr}' in FD '${line}' not found in relation schema.`);
                }
            }
        }
        
        // Split RHS: A -> BC becomes {lhs: [A], rhs: [B]}, {lhs: [A], rhs: [C]}
        for (const r of rhs) {
            // Store as arrays temporarily
            parsedFDs.push({
                lhs: [...new Set(lhs)].sort(), 
                rhs: [r]
            });
        }
    }
    
    // Remove exact duplicates
    const uniqueFDsStr = new Set();
    const finalFDs = [];
    for (const fd of parsedFDs) {
        const key = JSON.stringify(fd);
        if (!uniqueFDsStr.has(key)) {
            uniqueFDsStr.add(key);
            finalFDs.push(fd);
        }
    }
    
    // Generate canonical display strings
    // Group by LHS string
    const grouped = {};
    for (const fd of finalFDs) {
        const lStr = fd.lhs.join(',');
        if (!grouped[lStr]) grouped[lStr] = new Set();
        grouped[lStr].add(fd.rhs[0]);
    }
    
    const displayFDs = [];
    for (const lStr of Object.keys(grouped).sort()) {
        const rStr = [...grouped[lStr]].sort().join(',');
        displayFDs.push(`${lStr} -> ${rStr}`);
    }
    
    // Convert to Set representation for logic modules
    const logicFDs = finalFDs.map(fd => ({
        lhs: new Set(fd.lhs),
        rhs: new Set(fd.rhs)
    }));

    return { parsedFDs: logicFDs, displayFDs };
}

module.exports = { parseSchema, parseFDs };
