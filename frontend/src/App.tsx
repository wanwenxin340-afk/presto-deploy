import { useEffect, useState } from 'react'
import { Routes, Route, Link, Navigate, useNavigate, useParams } from 'react-router-dom'

type Question = {
  id: number
  question: string
}

type Quiz = {
  id?: number
  quizId?: number
  name: string
  thumbnailUrl?: string
  questions?: Question[]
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

async function getStore(token: string) {
  const res = await fetch('http://localhost:5005/store', {
    method: 'GET',
    headers: {
      Authorization: token,
    },
  })

  const data = await res.json()

  if (data.error) {
    throw new Error(data.error)
  }

  return data.store || {}
}

async function saveStore(token: string, store: unknown) {
  const res = await fetch('http://localhost:5005/store', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: token,
    },
    body: JSON.stringify({ store }),
  })

  const data = await res.json()

  if (data.error) {
    throw new Error(data.error)
  }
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
    const token = localStorage.getItem('token') || ''

    try {
      const store = await getStore(token)
      setQuizzes(store.quizzes || [])
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to load store')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateQuiz = async () => {
    const token = localStorage.getItem('token') || ''
    const name = window.prompt('Enter quiz name')

    if (!name || !name.trim()) {
      return
    }

    try {
      const newQuiz: Quiz = {
        id: Date.now(),
        name: name.trim(),
        thumbnailUrl: '',
        questions: [],
      }

      const updatedQuizzes = [...quizzes, newQuiz]
      const store = await getStore(token)

      await saveStore(token, {
        ...store,
        quizzes: updatedQuizzes,
      })

      setQuizzes(updatedQuizzes)
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to create quiz')
    }
  }

  const handleDeleteQuiz = async (quizToDelete: Quiz, indexToDelete: number) => {
    const token = localStorage.getItem('token') || ''
    const confirmed = window.confirm(`Delete "${quizToDelete.name}"?`)

    if (!confirmed) {
      return
    }

    try {
      const updatedQuizzes = quizzes.filter((quiz, index) => {
        const quizKey = quiz.id ?? quiz.quizId ?? index
        const deleteKey = quizToDelete.id ?? quizToDelete.quizId ?? indexToDelete
        return quizKey !== deleteKey
      })

      const store = await getStore(token)

      await saveStore(token, {
        ...store,
        quizzes: updatedQuizzes,
      })

      setQuizzes(updatedQuizzes)
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to delete quiz')
    }
  }

  const handleRenameQuiz = async (quizToRename: Quiz, indexToRename: number) => {
    const token = localStorage.getItem('token') || ''
    const newName = window.prompt('Enter new quiz name', quizToRename.name)

    if (!newName || !newName.trim()) {
      return
    }

    try {
      const updatedQuizzes = quizzes.map((quiz, index) => {
        const quizKey = quiz.id ?? quiz.quizId ?? index
        const renameKey = quizToRename.id ?? quizToRename.quizId ?? indexToRename

        if (quizKey === renameKey) {
          return {
            ...quiz,
            name: newName.trim(),
          }
        }

        return quiz
      })

      const store = await getStore(token)

      await saveStore(token, {
        ...store,
        quizzes: updatedQuizzes,
      })

      setQuizzes(updatedQuizzes)
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to rename quiz')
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
          {quizzes.map((quiz, index) => {
            const quizKey = String(quiz.id ?? quiz.quizId ?? index)

            return (
              <li key={quizKey}>
                {quiz.name}{' '}
                <button onClick={() => navigate(`/quiz/${quizKey}`)}>Edit</button>{' '}
                <button onClick={() => handleRenameQuiz(quiz, index)}>Rename</button>{' '}
                <button onClick={() => handleDeleteQuiz(quiz, index)}>Delete</button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function QuizDetailsPage() {
  const navigate = useNavigate()
  const { quizId } = useParams()
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [loading, setLoading] = useState(true)
  const [thumbnailInput, setThumbnailInput] = useState('')

  const fetchQuiz = async () => {
    const token = localStorage.getItem('token') || ''

    try {
      const store = await getStore(token)
      const quizzes: Quiz[] = store.quizzes || []

      const foundQuiz =
        quizzes.find((item, index) => String(item.id ?? item.quizId ?? index) === quizId) || null

      setQuiz(foundQuiz)
      setThumbnailInput(foundQuiz?.thumbnailUrl || '')
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to load quiz')
    } finally {
      setLoading(false)
    }
  }

  const handleAddQuestion = async () => {
    const token = localStorage.getItem('token') || ''
    const questionText = window.prompt('Enter question text')

    if (!questionText || !questionText.trim()) {
      return
    }

    try {
      const store = await getStore(token)
      const quizzes: Quiz[] = store.quizzes || []

      const updatedQuizzes = quizzes.map((item, index) => {
        const currentId = String(item.id ?? item.quizId ?? index)

        if (currentId === quizId) {
          const currentQuestions = item.questions || []

          const newQuestion: Question = {
            id: Date.now(),
            question: questionText.trim(),
          }

          return {
            ...item,
            questions: [...currentQuestions, newQuestion],
          }
        }

        return item
      })

      await saveStore(token, {
        ...store,
        quizzes: updatedQuizzes,
      })

      const updatedQuiz =
        updatedQuizzes.find((item, index) => String(item.id ?? item.quizId ?? index) === quizId) ||
        null

      setQuiz(updatedQuiz)
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to add question')
    }
  }

  const handleRenameQuestion = async (questionToRename: Question) => {
    const token = localStorage.getItem('token') || ''
    const newText = window.prompt('Enter new question text', questionToRename.question)

    if (!newText || !newText.trim()) {
      return
    }

    try {
      const store = await getStore(token)
      const quizzes: Quiz[] = store.quizzes || []

      const updatedQuizzes = quizzes.map((item, index) => {
        const currentId = String(item.id ?? item.quizId ?? index)

        if (currentId === quizId) {
          const updatedQuestions = (item.questions || []).map((question) => {
            if (question.id === questionToRename.id) {
              return {
                ...question,
                question: newText.trim(),
              }
            }
            return question
          })

          return {
            ...item,
            questions: updatedQuestions,
          }
        }

        return item
      })

      await saveStore(token, {
        ...store,
        quizzes: updatedQuizzes,
      })

      const updatedQuiz =
        updatedQuizzes.find((item, index) => String(item.id ?? item.quizId ?? index) === quizId) ||
        null

      setQuiz(updatedQuiz)
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to rename question')
    }
  }

  const handleDeleteQuestion = async (questionToDelete: Question) => {
    const token = localStorage.getItem('token') || ''
    const confirmed = window.confirm(`Delete question "${questionToDelete.question}"?`)

    if (!confirmed) {
      return
    }

    try {
      const store = await getStore(token)
      const quizzes: Quiz[] = store.quizzes || []

      const updatedQuizzes = quizzes.map((item, index) => {
        const currentId = String(item.id ?? item.quizId ?? index)

        if (currentId === quizId) {
          const updatedQuestions = (item.questions || []).filter(
            (question) => question.id !== questionToDelete.id
          )

          return {
            ...item,
            questions: updatedQuestions,
          }
        }

        return item
      })

      await saveStore(token, {
        ...store,
        quizzes: updatedQuizzes,
      })

      const updatedQuiz =
        updatedQuizzes.find((item, index) => String(item.id ?? item.quizId ?? index) === quizId) ||
        null

      setQuiz(updatedQuiz)
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to delete question')
    }
  }

  const handleSaveThumbnail = async () => {
    const token = localStorage.getItem('token') || ''

    try {
      const store = await getStore(token)
      const quizzes: Quiz[] = store.quizzes || []

      const updatedQuizzes = quizzes.map((item, index) => {
        const currentId = String(item.id ?? item.quizId ?? index)

        if (currentId === quizId) {
          return {
            ...item,
            thumbnailUrl: thumbnailInput.trim(),
          }
        }

        return item
      })

      await saveStore(token, {
        ...store,
        quizzes: updatedQuizzes,
      })

      const updatedQuiz =
        updatedQuizzes.find((item, index) => String(item.id ?? item.quizId ?? index) === quizId) ||
        null

      setQuiz(updatedQuiz)
      window.alert('Thumbnail saved')
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Failed to save thumbnail')
    }
  }

  useEffect(() => {
    fetchQuiz()
  }, [quizId])

  return (
    <div>
      <h1>Quiz Details</h1>
      <button onClick={() => navigate('/dashboard')}>Back to Dashboard</button>

      {loading ? (
        <p>Loading...</p>
      ) : !quiz ? (
        <p>Quiz not found.</p>
      ) : (
        <div>
          <h2>{quiz.name}</h2>
          <p>Quiz ID: {String(quiz.id ?? quiz.quizId ?? '')}</p>
          <p>Questions count: {quiz.questions?.length || 0}</p>

          <h3>Thumbnail</h3>
          <input
            type="text"
            placeholder="Enter thumbnail URL"
            value={thumbnailInput}
            onChange={(e) => setThumbnailInput(e.target.value)}
          />
          <button onClick={handleSaveThumbnail}>Save Thumbnail</button>

          <div>
            {quiz.thumbnailUrl ? (
              <img src={quiz.thumbnailUrl} alt="Quiz thumbnail" width="200" />
            ) : (
              <p>No thumbnail yet.</p>
            )}
          </div>

          <button onClick={handleAddQuestion}>Add Question</button>

          <h3>Questions</h3>
          {!quiz.questions || quiz.questions.length === 0 ? (
            <p>No questions yet.</p>
          ) : (
            <ul>
              {quiz.questions.map((question) => (
                <li key={question.id}>
                  {question.question}{' '}
                  <button onClick={() => handleRenameQuestion(question)}>Rename</button>{' '}
                  <button onClick={() => handleDeleteQuestion(question)}>Delete</button>
                </li>
              ))}
            </ul>
          )}
        </div>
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
      <Route
        path="/quiz/:quizId"
        element={
          <ProtectedRoute>
            <QuizDetailsPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}