import { useEffect, useState } from "react"
import { supabase } from "../supabaseClient"

export default function Dashboard() {
  const [profile, setProfile] = useState(null)
  const [inputText, setInputText] = useState('')
  const [audioUrl, setAudioUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    const user = supabase.auth.getUser().then(res => res.data.user)
    if (!user) return
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    setProfile(data)
  }

  const handleGenerate = async () => {
    if (!inputText) return
    setLoading(true)
    setMessage('')
    try {
      const user = supabase.auth.getUser().then(res => res.data.user)
      const res = await fetch('/api/generate-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: profile.id, text: inputText, voice_id: 'voice_default' })
      })
      const data = await res.json()
      if (data.url) {
        setAudioUrl(data.url)
        setMessage(`Credits used: ${data.credits_used}`)
        fetchProfile() // refresh credits
      } else {
        setMessage(data.error)
      }
    } catch (err) {
      setMessage('Error generating content')
    }
    setLoading(false)
  }

  if (!profile) return <p>Loading...</p>

  return (
    <div className="min-h-screen p-8 bg-gray-100">
      <h1 className="text-3xl font-bold mb-4">Dashboard</h1>
      <p className="mb-2">Email: {profile.email}</p>
      <p className="mb-4">Credits: {profile.credits}</p>

      <textarea
        className="border p-2 w-full mb-2"
        rows="3"
        placeholder="Enter text to generate"
        value={inputText}
        onChange={e => setInputText(e.target.value)}
      ></textarea>

      <button
        onClick={handleGenerate}
        disabled={loading}
        className="bg-blue-500 text-white px-4 py-2 rounded mb-2"
      >
        {loading ? 'Generating...' : 'Generate Content'}
      </button>

      {message && <p className="mt-2">{message}</p>}
      {audioUrl && (
        <audio className="mt-4" controls src={audioUrl}></audio>
      )}
    </div>
  )
}
