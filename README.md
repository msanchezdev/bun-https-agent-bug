# bun-bug

A test project to compare HTTP client behavior between Node.js and Bun when connecting to Docker daemon API with TLS certificates.

## Prerequisites

- [Docker](https://docker.com) and Docker Compose
- [Bun](https://bun.com) runtime
- [Node.js](https://nodejs.org) (for npx tsx comparison)

## Setup

1. **Install dependencies:**
   ```bash
   bun install
   ```

2. **Start Docker daemon with TLS:**
   ```bash
   docker-compose up
   ```
   This will start a Docker daemon configured with TLS certificates on port 2376.

## Running the Test

The script tests HTTP requests to the Docker API using both Axios and native `https.request` methods.

### Option 1: Run with Bun
```bash
bun run index.ts
```

### Option 2: Run with Node.js (via tsx)
```bash
npx tsx index.ts
```

## Expected Behavior

- **With Node.js**: Both Axios and `https.request` should work
- **With Bun**: Both Axios and `https.request` may fail, but they should work as with Node.js

The script includes comprehensive logging to help identify differences in behavior between the two runtimes.
