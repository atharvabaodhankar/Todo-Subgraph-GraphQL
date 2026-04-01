import { useState, useEffect } from 'react'
import { ethers } from 'ethers'

const CONTRACT_ADDRESS = "0x9D25Ebc4a5a8949731F63651e97570C7125b8eC6"

const ABI = [
  "function createTodo(string memory _text) public",
  "function completeTodo(uint256 _id) public",
  "function deleteTodo(uint256 _id) public",
]

// Get this from Studio — your subgraph page URL has the ID
// Format: https://api.studio.thegraph.com/query/XXXXX/todo-practice/v0.0.1
const GRAPH_URL = "https://api.studio.thegraph.com/query/1745627/todo-practice/version/latest"

const AMOY_CHAIN_ID = 80002

const fetchTodosQuery = `{
  todos(
    orderBy: createdAt
    orderDirection: desc
    where: { deleted: false }
  ) {
    id
    text
    completed
    deleted
    createdAt
    owner
  }
}`

export default function App() {
  const [todos, setTodos] = useState([])
  const [input, setInput] = useState('')
  const [account, setAccount] = useState(null)
  const [loading, setLoading] = useState(false)
  const [txLoading, setTxLoading] = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  const connectWallet = async () => {
    try {
      if (!window.ethereum) {
        alert('Please install MetaMask')
        return
      }

      const provider = new ethers.BrowserProvider(window.ethereum)
      await provider.send("eth_requestAccounts", [])

      // Switch to Amoy if needed
      const network = await provider.getNetwork()
      if (Number(network.chainId) !== AMOY_CHAIN_ID) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x' + AMOY_CHAIN_ID.toString(16) }]
          })
        } catch (e) {
          // Chain not added yet — add it
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: '0x' + AMOY_CHAIN_ID.toString(16),
              chainName: 'Polygon Amoy Testnet',
              rpcUrls: ['https://rpc-amoy.polygon.technology'],
              nativeCurrency: { name: 'POL', symbol: 'POL', decimals: 18 },
              blockExplorerUrls: ['https://amoy.polygonscan.com']
            }]
          })
        }
      }

      const signer = await provider.getSigner()
      setAccount(await signer.getAddress())
    } catch (e) {
      console.error(e)
    }
  }

  const fetchTodos = async () => {
    try {
      const res = await fetch(GRAPH_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: fetchTodosQuery })
      })
      const { data } = await res.json()
      setTodos(data?.todos || [])
      setLastUpdated(new Date().toLocaleTimeString())
    } catch (e) {
      console.error('Graph fetch error:', e)
    }
  }

  const getContract = async () => {
    const provider = new ethers.BrowserProvider(window.ethereum)
    const signer = await provider.getSigner()
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, signer)
  }

  const createTodo = async () => {
    if (!input.trim() || !account) return
    setLoading(true)
    try {
      const contract = await getContract()
      const tx = await contract.createTodo(input)
      console.log('Tx sent:', tx.hash)
      await tx.wait()
      console.log('Tx confirmed')
      setInput('')
      // Wait for The Graph to index then refetch
      setTimeout(fetchTodos, 3000)
      setTimeout(fetchTodos, 8000)
    } catch (e) {
      console.error(e)
      alert('Transaction failed: ' + e.message)
    }
    setLoading(false)
  }

  const completeTodo = async (id) => {
    setTxLoading(id + '-complete')
    try {
      const contract = await getContract()
      const tx = await contract.completeTodo(id)
      await tx.wait()
      setTimeout(fetchTodos, 3000)
    } catch (e) {
      console.error(e)
    }
    setTxLoading(null)
  }

  const deleteTodo = async (id) => {
    setTxLoading(id + '-delete')
    try {
      const contract = await getContract()
      const tx = await contract.deleteTodo(id)
      await tx.wait()
      setTimeout(fetchTodos, 3000)
    } catch (e) {
      console.error(e)
    }
    setTxLoading(null)
  }

  useEffect(() => {
    fetchTodos()
    const interval = setInterval(fetchTodos, 15000)
    return () => clearInterval(interval)
  }, [])

  const myTodos = todos.filter(t =>
    account && t.owner.toLowerCase() === account.toLowerCase()
  )
  const otherTodos = todos.filter(t =>
    !account || t.owner.toLowerCase() !== account.toLowerCase()
  )

  return (
    <div style={{
      maxWidth: 640,
      margin: '40px auto',
      fontFamily: 'system-ui, sans-serif',
      padding: '0 20px'
    }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ margin: 0 }}>📝 Todo on Polygon Amoy</h1>
        <p style={{ color: '#888', margin: '4px 0 0' }}>
          Data served from The Graph — not directly from blockchain
        </p>
      </div>

      {/* Wallet */}
      {!account ? (
        <button
          onClick={connectWallet}
          style={{
            background: '#7b3fe4',
            color: '#fff',
            border: 'none',
            padding: '10px 20px',
            borderRadius: 8,
            cursor: 'pointer',
            marginBottom: 24,
            fontSize: 14
          }}
        >
          Connect MetaMask
        </button>
      ) : (
        <div style={{
          background: '#f0f0f0',
          padding: '8px 12px',
          borderRadius: 8,
          marginBottom: 24,
          fontSize: 13
        }}>
          🟢 {account.slice(0,6)}...{account.slice(-4)} on Polygon Amoy
        </div>
      )}

      {/* Create Todo */}
      {account && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 32 }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && createTodo()}
            placeholder="What needs to be done?"
            style={{
              flex: 1,
              padding: '10px 12px',
              border: '1px solid #ddd',
              borderRadius: 8,
              fontSize: 14
            }}
          />
          <button
            onClick={createTodo}
            disabled={loading || !input.trim()}
            style={{
              background: loading ? '#ccc' : '#7b3fe4',
              color: '#fff',
              border: 'none',
              padding: '10px 16px',
              borderRadius: 8,
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: 14,
              whiteSpace: 'nowrap'
            }}
          >
            {loading ? 'Adding...' : '+ Add'}
          </button>
        </div>
      )}

      {/* Refresh bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12
      }}>
        <span style={{ fontWeight: 600 }}>
          All Todos ({todos.length})
        </span>
        <button
          onClick={fetchTodos}
          style={{
            background: 'none',
            border: '1px solid #ddd',
            padding: '4px 10px',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 12
          }}
        >
          🔄 Refresh {lastUpdated && `· ${lastUpdated}`}
        </button>
      </div>

      {/* Todo list */}
      {todos.length === 0 && (
        <p style={{ color: '#888', textAlign: 'center', padding: 40 }}>
          No todos yet. Connect wallet and create one!
        </p>
      )}

      {/* My todos first */}
      {myTodos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          isOwner={true}
          txLoading={txLoading}
          onComplete={completeTodo}
          onDelete={deleteTodo}
        />
      ))}

      {/* Others' todos */}
      {otherTodos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          isOwner={false}
          txLoading={txLoading}
          onComplete={completeTodo}
          onDelete={deleteTodo}
        />
      ))}

      {/* Footer */}
      <div style={{ marginTop: 40, padding: '16px 0', borderTop: '1px solid #eee' }}>
        <p style={{ fontSize: 12, color: '#aaa', margin: 0 }}>
          ⛓️ Contract on Polygon Amoy →{' '}
          <a
            href={`https://amoy.polygonscan.com/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noreferrer"
            style={{ color: '#7b3fe4' }}
          >
            View on Polygonscan
          </a>
        </p>
        <p style={{ fontSize: 12, color: '#aaa', margin: '4px 0 0' }}>
          📊 Indexed by The Graph — auto-refreshes every 15 seconds
        </p>
      </div>
    </div>
  )
}

function TodoItem({ todo, isOwner, txLoading, onComplete, onDelete }) {
  return (
    <div style={{
      padding: '12px 16px',
      margin: '8px 0',
      border: `1px solid ${isOwner ? '#e0d4f7' : '#eee'}`,
      borderRadius: 10,
      background: isOwner ? '#faf7ff' : '#fff',
      opacity: todo.completed ? 0.6 : 1,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 12
    }}>
      <div style={{ flex: 1 }}>
        <div style={{
          textDecoration: todo.completed ? 'line-through' : 'none',
          fontSize: 15,
          marginBottom: 4
        }}>
          {todo.completed ? '✅ ' : '⬜ '}{todo.text}
        </div>
        <div style={{ fontSize: 11, color: '#aaa' }}>
          #{todo.id} · {todo.owner.slice(0,6)}...{todo.owner.slice(-4)}
          {' · '}
          {new Date(Number(todo.createdAt) * 1000).toLocaleDateString()}
          {isOwner && ' · 👤 You'}
        </div>
      </div>

      {isOwner && !todo.completed && (
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            onClick={() => onComplete(todo.id)}
            disabled={txLoading === todo.id + '-complete'}
            style={{
              background: '#22c55e',
              color: '#fff',
              border: 'none',
              padding: '6px 10px',
              borderRadius: 6,
              cursor: 'pointer',
              fontSize: 12
            }}
          >
            {txLoading === todo.id + '-complete' ? '...' : 'Done'}
          </button>
          <button
            onClick={() => onDelete(todo.id)}
            disabled={txLoading === todo.id + '-delete'}
            style={{
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              padding: '6px 10px',
              borderRadius: 6,
              cursor: 'pointer',
              fontSize: 12
            }}
          >
            {txLoading === todo.id + '-delete' ? '...' : 'Del'}
          </button>
        </div>
      )}
    </div>
  )
}