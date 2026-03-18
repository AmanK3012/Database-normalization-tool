# DBMS Schema Normalization Tool

A polished, full-stack MERN (MongoDB excluded) application for analyzing relational database schemas. This tool supports parsing functional dependencies, computing candidate keys, and normalizing schemas up to Boyce-Codd Normal Form (BCNF).

## Features
- **Parse Schemas & Dependencies**: Clean up and standardize raw inputs.
- **Candidate Key Calculation**: Automatically compute fully minimal candidate keys and identify prime attributes.
- **Step-by-Step Normalization**: Validate schema against 1NF, 2NF, 3NF, and BCNF, with detailed educational reasoning for violations.
- **Modern UI**: Polished glassmorphism frontend built with React.

## Project Structure
```text
dbms-normalization-tool/
├── client/         # React Frontend
└── server/         # Node.js + Express Backend
```

## Running the Application Locally

### 1. Start the Backend
Open a terminal in the `server` directory:
```bash
cd server
npm install
npm start
```
The server will run on port 5000.

### 2. Start the Frontend
Open a new terminal in the `client` directory:
```bash
cd client
npm install
npm start
```
The React app will open in your browser at `http://localhost:3000`.

## Architecture Details
- **Frontend**: React 18, standard CSS modules
- **Backend API**: ExpressJS REST API
- **Logic Module Structure**:
  - `parser.js`: Parses user schema input and FD sets
  - `candidateKeys.js`: Generates subsets and identifies valid candidate keys
  - `closure.js`: Validates dependencies using attribute closures
  - `normalizer.js`: Step-by-step evaluation against NF criteria
