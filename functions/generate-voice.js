import { createClient } from '@supabase/supabase-js'
import fetch from 'node-fetch'

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const { user_id, text, voice_id } = req.body
  if (!user_id || !text) return res.status(400).json({ error: 'missing' })

  // fetch user credits
  const { data: profile } = await supabase.from('profiles').select('credits').eq('id', user_id).single()
  const cost = 1
  if (profile.credits < cost) return res.status(402).json({ error: 'insufficient_credits' })

  try {
    // ElevenLabs API call
    const elevenResp = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice_id}`, {
      method: 'POST',
      headers: {
        'xi-api-key': process.env.ELEVENLABS_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text })
    })
    const audioBuffer = await elevenResp.arrayBuffer()
    const filePath = `voices/${user_id}/${Date.now()}.mp3`
    const upload = await supabase.storage.from('generated').upload(filePath, Buffer.from(audioBuffer), { upsert: false })
    const { publicURL } = supabase.storage.from('generated').getPublicUrl(filePath)

    // Deduct credits & log request
    await supabase.rpc('deduct_credits_and_log', { p_user_id: user_id, p_cost: cost, p_input: text, p_output_url: publicURL })

    res.json({ url: publicURL, credits_used: cost })
  } catch (err) {
    res.status(500).json({ error: 'server_error', detail: err.message })
  }
}
