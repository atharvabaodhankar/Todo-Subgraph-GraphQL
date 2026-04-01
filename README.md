# Todo dApp — Polygon Amoy + The Graph

A full-stack decentralized todo app. Transactions go on-chain to Polygon Amoy, events are indexed by The Graph, and the frontend reads data via GraphQL — no direct contract reads for display.

## How it works

```
User action (create/complete/delete)
  → MetaMask signs tx
  → TodoContract on Polygon Amoy emits event
  → The Graph indexes the event
  → Frontend queries The Graph via GraphQL
  → UI updates
```

## Project structure

```
├── contracts/
│   └── ToDoContract.sol        # Solidity contract (Hardhat 3)
├── scripts/
│   ├── deploy.js               # Deploy to Polygon Amoy
│   └── test.js                 # Seed some todos on-chain
├── todo-practice/              # The Graph subgraph
│   ├── subgraph.yaml           # Subgraph manifest
│   ├── schema.graphql          # GraphQL entity schema
│   └── src/to-do-contract.ts  # Event handlers (AssemblyScript)
├── todo-frontend/              # React + Vite frontend
│   └── src/App.jsx
├── hardhat.config.js
└── .env
```

## Contract

`TodoContract.sol` deployed on Polygon Amoy at:
`0x9D25Ebc4a5a8949731F63651e97570C7125b8eC6`

Three functions, three events:
- `createTodo(text)` → emits `TodoCreated`
- `completeTodo(id)` → emits `TodoCompleted`
- `deleteTodo(id)` → emits `TodoDeleted`

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Create a `.env` file in the root:

```env
AMOY_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_wallet_private_key
```

### 3. Compile and deploy

```bash
npx hardhat compile
npx hardhat run scripts/deploy.js --network amoy
```

Note the contract address and start block from the output.

### 4. Seed test data (optional)

```bash
npx hardhat run scripts/test.js --network amoy
```

## Subgraph

Located in `todo-practice/`. Indexes `TodoCreated`, `TodoCompleted`, and `TodoDeleted` events into `Todo` and `UserStats` entities.

```bash
cd todo-practice
graph codegen
graph build
graph deploy todo-practice
```

Update `subgraph.yaml` with your contract address and start block before deploying.

### GraphQL schema

```graphql
type Todo @entity(immutable: false) {
  id: ID!
  owner: Bytes!
  text: String!
  completed: Boolean!
  deleted: Boolean!
  createdAt: BigInt!
  completedAt: BigInt
}

type UserStats @entity(immutable: false) {
  id: ID!
  totalCreated: BigInt!
  totalCompleted: BigInt!
  totalDeleted: BigInt!
}
```

### Example query

```graphql
{
  todos(orderBy: createdAt, orderDirection: desc, where: { deleted: false }) {
    id
    text
    completed
    owner
    createdAt
  }
}
```

## Frontend

Located in `todo-frontend/`. Built with React + Vite + ethers.js.

```bash
cd todo-frontend
npm install
npm run dev
```

Update `GRAPH_URL` in `App.jsx` with your deployed subgraph endpoint from The Graph Studio.

Features:
- Connect MetaMask (auto-switches to Polygon Amoy)
- Create, complete, and delete todos on-chain
- Reads all data from The Graph — auto-refreshes every 15 seconds
- Shows your todos separately from others'

## Tech stack

- Solidity 0.8.19 / Hardhat 3
- Polygon Amoy testnet
- The Graph (subgraph + AssemblyScript handlers)
- React + Vite + ethers.js v6
