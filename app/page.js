'use client'
import { useEffect, useState } from "react"

const SUPABASE_URL = "https://odmhzesfqplomnppbycp.supabase.co"
const SUPABASE_KEY = "sb_publishable_8KqzCSrkoaWH4fnfygiuqA_QIBq13cm"

export default function Home() {
  const [password, setPassword] = useState("")
  const [access, setAccess] = useState(null)
  const [campos, setCampos] = useState([])
  const [nombre, setNombre] = useState("")
  const [coords, setCoords] = useState("")

  async function cargarCampos() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/campos?select=*`, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`
      }
    })
    const data = await res.json()
    setCampos(data)
  }

  useEffect(() => {
    if (access) cargarCampos()
  }, [access])

  function login() {
    if (password === "adminsobrero2026") setAccess("edit")
    else if (password === "sobrero2026") setAccess("read")
    else alert("Clave incorrecta")
  }

  async function agregarCampo() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/campos`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=representation"
      },
      body: JSON.stringify({
        nombre,
        coordenadas: coords
      })
    })

    const data = await res.json()
    console.log(data)

    if (!res.ok) {
      alert("Error al guardar")
      return
    }

    setNombre("")
    setCoords("")
    cargarCampos()
  }

  if (!access) {
    return (
      <div style={{padding:40}}>
        <h1>Catastro Sobrero</h1>
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={e=>setPassword(e.target.value)}
        />
        <button onClick={login}>Ingresar</button>
      </div>
    )
  }

  return (
    <div style={{padding:40}}>
      <h1>Catastro Sobrero</h1>

      {access === "edit" && (
        <>
          <input
            placeholder="Nombre"
            value={nombre}
            onChange={e=>setNombre(e.target.value)}
          />
          <input
            placeholder="Coordenadas"
            value={coords}
            onChange={e=>setCoords(e.target.value)}
          />
          <button onClick={agregarCampo}>Guardar</button>
        </>
      )}

      <h2>Campos</h2>
      {campos.map(c => (
        <div key={c.id}>
          {c.nombre} - {c.coordenadas}
        </div>
      ))}
    </div>
  )
}
