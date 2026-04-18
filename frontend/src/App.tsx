import { useEffect, useState } from 'react'
import { Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom'

type Quiz = {
  id?: number
  quizId?: number
  name: string
}

function LandingPage() {
  return (
    <div>
      <h1>Presto</h1>
      <p>Welcome to Presto</p>
      <div>
        <Link to="/login">Login</Link>
      </div>
      <div>
        <Link to="/register">Register</Link>
      </div>
    </div>
  )
}

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const res = await fetch('http://localhost:5005/admin/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await res.json()

      if (data.error) {
        window.alert(data.error)
        return
      }

      localStorage.setItem('token', data.token)
      navigate('/dashboard')
    } catch {
      window.alert('Network error')
    }
  }

  return (
    <div>
      <h1>Login</h1>
      <form onSubmit={handleLogin}>
        <div>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit">Login</button>
      </form>
      <br />
      <Link to="/">Back to Home</Link>
    </div>
  )
}

function RegisterPage() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const navigate = useNavigate()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()

    if (password !== confirmPassword) {
      window.alert('Passwords do not match')
      return
    }

    try {
      const res = await fetch('http://localhost:5005/admin/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name }),
      })

      const data = await res.json()

      if (data.error) {
        window.alert(data.error)
        return
      }

      localStorage.setItem('token', data.token)
      navigate('/dashboard')
    } catch {
      window.alert('Network error')
    }
  }

  return (
    <div>
      <h1>Register</h1>
      <form onSubmit={handleRegister}>
        <div>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div>
          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
        <button type="submit">Register</button>
      </form>
      <br />
      <Link to="/">Back to Home</Link>
    </div>
  )
}

function DashboardPage() {
  const navigate = useNavigate()
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [loading, setLoading] = useState(true)

  const handleLogout = () => {
    localStorage.removeItem('token')
    navigate('/')
  }

  const fetchStore = async () => {
    const token = localStorage.getItem('token')

    try {
      const res = await fetch('http://localhost:5005/store', {
        method: 'GET',
        headers: {
          Authorization: token || '',
        },
      })

      const data = await res.json()

      if (data.error) {
        window.alert(data.error)
        setLoading(false)
        return
      }

      const store = data.store || {}
      setQuizzes(store.quizzes || [])
    } catch {
      window.alert('Failed to load store')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateQuiz = async () => {
    const token = localStorage.getItem('token')
    const name = window.prompt('Enter quiz name')

    if (!name || !name.trim()) {
      return
    }

    try {
      const getRes = await fetch('http://localhost:5005/store', {
        method: 'GET',
        headers: {
          Authorization: token || '',
        },
      })

      const getData = await getRes.json()

      if (getData.error) {
        window.alert(getData.error)
        return
      }

      const store = getData.store || {}
      const currentQuizzes = store.quizzes || []

      const newQuiz: Quiz = {
        id: Date.now(),
        name: name.trim(),
      }

      const updatedStore = {
        ...store,
        quizzes: [...currentQuizzes, newQuiz],
      }

      const putRes = await fetch('http://localhost:5005/store', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token || '',
        },
        body: JSON.stringify({ store: updatedStore }),
      })

      const putData = await putRes.json()

      if (putData.error) {
        window.alert(putData.error)
        return
      }

      setQuizzes([...currentQuizzes, newQuiz])
    } catch {
      window.alert('Failed to create quiz')
    }
  }

  const handleDeleteQuiz = async (quizToDelete: Quiz) => {
    const token = localStorage.getItem('token')
    const confirmed = window.confirm(`Delete "${quizToDelete.name}"?`)

    if (!confirmed) {
      return
    }

    try {
      const getRes = await fetch('http://localhost:5005/store', {
        method: 'GET',
        headers: {
          Authorization: token || '',
        },
      })

      const getData = await getRes.json()

      if (getData.error) {
        window.alert(getData.error)
        return
      }

      const store = getData.store || {}
      const currentQuizzes: Quiz[] = store.quizzes || []

      const updatedQuizzes = currentQuizzes.filter((quiz, index) => {
        const quizKey = quiz.id ?? quiz.quizId ?? index
        const deleteKey = quizToDelete.id ?? quizToDelete.quizId
        return quizKey !== deleteKey
      })

      const updatedStore = {
        ...store,
        quizzes: updatedQuizzes,
      }

      const putRes = await fetch('http://localhost:5005/store', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token || '',
        },
        body: JSON.stringify({ store: updatedStore }),
      })

      const putData = await putRes.json()

      if (putData.error) {
        window.alert(putData.error)
        return
      }

      setQuizzes(updatedQuizzes)
    } catch {
      window.alert('Failed to delete quiz')
    }
  }

  useEffect(() => {
    fetchStore()
  }, [])

  return (
    <div>
      <h1>Dashboard</h1>
      <p>You are logged in.</p>
      <button onClick={handleLogout}>Logout</button>

      <h2>Your Quizzes</h2>
      <button onClick={handleCreateQuiz}>Create Quiz</button>

      {loading ? (
        <p>Loading...</p>
      ) : quizzes.length === 0 ? (
        <p>No quizzes yet.</p>
      ) : (
        <ul>
          {quizzes.map((quiz, index) => (
            <li key={quiz.id ?? quiz.quizId ?? index}>
              {quiz.name}{' '}
              <button onClick={() => handleDeleteQuiz(quiz)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('token')

  if (!token) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}