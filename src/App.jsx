import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import axios from 'axios'

function App() {
const [question, setQuestion] = useState("")
const [answer, setAnswer] = useState("")

  async function generateAnswer() {
    setAnswer("Generating answer...");
   const response = await axios({
      url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyDGL7X9rgqSZvMAyFC0zZkFiF0yZQuryoU",
      method: "POST",
      data:{
    "contents": [
      {
        "parts": [
          {
            "text": question
          }
        ]
      }
    ]
  }
   })
    
      setAnswer(response["data"]["candidates"][0]["content"]["parts"][0]["text"])
  }

  return (
    <>
      <h1>Chat AI</h1>
      <textarea  value={question} onChange={(e) => setQuestion(e.target.value)} rows="4" cols="50"></textarea>
      <button onClick={generateAnswer}>Generate Answer</button>
      <pre>{answer}</pre>
    </>
  )
}

export default App
