'use client'
import { useEffect, useState } from "react"

const SUPABASE_URL = "https://odmhzesfqplomnppbycp.supabase.co"
const SUPABASE_KEY = "sb_publishable_8KqzCSrkoaWH4fnfygiuqA_QIBq13cm"

export default function Home() {
  const [access, setAccess] = useState(null)
  const [password, setPassword] = useState("")
  const [campos, setCampos] = useState([])
  const [nombre, setNombre] = useState("")
  const [coords, setCoords] = useState("")
  const [mensaje, setMensaje] = useState("")

  async function cargarCampos() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/campos?select=*&order=created_at.desc`, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`
      }
    })

    const data = await res.json()

    if (!res.ok) {
      setMensaje("Error leyendo Supabase: " + JSON.stringify(data))
      return
    }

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

  async function guardarCampo() {
    setMensaje("Guardando...")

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

    if (!res.ok) {
      setMensaje("Error al guardar: " + JSON.stringify(data))
      return
    }

    setMensaje("Campo guardado correctamente")
    setNombre("")
    setCoords("")
    cargarCampos()
  }

  if (!access) {
    return (
      <main style={{fontFamily:"Arial", padding:40}}>
        <h1>Catastro Digital Flia Sobrero</h1>
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={e => setPassword(e.target.value)}
          style={{padding:10, marginRight:10}}
        />
        <button onClick={login} style={{padding:10}}>Ingresar</button>
      </main>
    )
  }

  return (
    <main style={{fontFamily:"Arial", padding:40}}>
      <h1>Catastro Digital Flia Sobrero</h1>
      <p>Modo: {access === "edit" ? "Edición" : "Lectura"}</p>

      {access === "edit" && (
        <div style={{border:"1px solid #ddd", padding:20, marginBottom:20}}>
          <h2>Nuevo campo</h2>
          <input
            placeholder="Nombre del campo"
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            style={{padding:10, display:"block", marginBottom:10, width:"300px"}}
          />
          <input
            placeholder="Coordenadas GPS"
            value={coords}
            onChange={e => setCoords(e.target.value)}
            style={{padding:10, display:"block", marginBottom:10, width:"300px"}}
          />
          <button onClick={guardarCampo} style={{padding:10}}>Guardar campo</button>
        </div>
      )}

      {mensaje && <p><b>{mensaje}</b></p>}

      <h2>Campos</h2>

      {campos.map(c => (
        <div key={c.id} style={{border:"1px solid #ddd", padding:15, marginBottom:10}}>
          <h3>{c.nombre}</h3>
          <p>{c.coordenadas}</p>
          <a target="_blank" href={`https://www.google.com/maps?q=${encodeURIComponent(c.coordenadas)}`}>
            Abrir en Google Maps
          </a>
        </div>
      ))}
    </main>
  )
}
