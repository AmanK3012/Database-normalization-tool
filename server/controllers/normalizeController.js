const { parseSchema, parseFDs } = require('../logic/parser');
const { getCandidateKeys, getPrimeAttributes } = require('../logic/candidateKeys');
const { determineNormalForms } = require('../logic/normalizer');

exports.parseInput = (req, res) => {
    try {
        const { schema, fds } = req.body;
        
        if (!schema) {
            return res.status(400).json({ error: "Schema definition cannot be empty." });
        }
        
        const attributes = parseSchema(schema);
        if (!attributes || attributes.length === 0) {
            return res.status(400).json({ error: "Could not extract any attributes. Please ensure format is e.g. R(A,B,C) or A,B,C" });
        }
        
        const { parsedFDs, displayFDs } = parseFDs(fds, attributes);
        
        res.json({
            attributes,
            displayFDs
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.findKeys = (req, res) => {
    try {
        const { schema, fds } = req.body;
        
        const attributes = parseSchema(schema);
        const { parsedFDs, displayFDs } = parseFDs(fds, attributes);
        
        const candidateKeys = getCandidateKeys(attributes, parsedFDs);
        const primeAttributes = getPrimeAttributes(candidateKeys);
        
        res.json({
            attributes,
            displayFDs,
            candidateKeys,
            primeAttributes
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

exports.normalize = (req, res) => {
    try {
        const { schema, fds } = req.body;
        
        const attributes = parseSchema(schema);
        const { parsedFDs, displayFDs } = parseFDs(fds, attributes);
        
        const candidateKeys = getCandidateKeys(attributes, parsedFDs);
        const primeAttributes = getPrimeAttributes(candidateKeys);
        
        const normalForms = determineNormalForms(attributes, parsedFDs, candidateKeys, primeAttributes);
        
        res.json({
            attributes,
            displayFDs,
            candidateKeys,
            primeAttributes,
            normalForms
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
