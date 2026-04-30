'use client'
import { useEffect, useState } from "react"

const SUPABASE_URL = "https://odmhzesfqplomnppbycp.supabase.co"
const SUPABASE_KEY = "sb_publishable_8KqzCSrkoaWH4fnfygiuqA_QIBq13cm"

const PASSWORD_READ = "sobrero2026"
const PASSWORD_EDIT = "adminsobrero2026"

export default function Home() {
  const [access, setAccess] = useState(null)
  const [password, setPassword] = useState("")
  const [campos, setCampos] = useState([])
  const [nombre, setNombre] = useState("")
  const [provincia, setProvincia] = useState("")
  const [localidad, setLocalidad] = useState("")
  const [coords, setCoords] = useState("")
  const [hectareas, setHectareas] = useState("")
  const [titular, setTitular] = useState("")
  const [observaciones, setObservaciones] = useState("")

  async function cargarCampos() {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/campos?select=*&order=created_at.desc`, {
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
    if (password === PASSWORD_EDIT) setAccess("edit")
    else if (password === PASSWORD_READ) setAccess("read")
    else alert("Clave incorrecta")
  }

  async function agregarCampo() {
    if (!nombre || !coords) {
      alert("Nombre y coordenadas son obligatorios")
      return
    }

    await fetch(`${SUPABASE_URL}/rest/v1/campos`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=representation"
      },
      body: JSON.stringify({
        nombre,
        provincia,
        localidad,
        coordenadas: coords,
        hectareas,
        titular,
        observaciones
      })
    })

    setNombre("")
    setProvincia("")
    setLocalidad("")
    setCoords("")
    setHectareas("")
    setTitular("")
    setObservaciones("")
    cargarCampos()
  }

  if (!access) {
    return (
      <main style={{fontFamily:"Arial", padding:40, maxWidth:700, margin:"auto"}}>
        <h1>Catastro Digital Flia Sobrero</h1>
        <p>Acceso privado</p>
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={e=>setPassword(e.target.value)}
          style={{padding:10, width:"100%", marginBottom:10}}
        />
        <button onClick={login} style={{padding:12, width:"100%"}}>
          Ingresar
        </button>
        <p style={{fontSize:12, marginTop:20}}>
          Lectura: sobrero2026 | Edición: adminsobrero2026
        </p>
      </main>
    )
  }

  return (
    <main style={{fontFamily:"Arial", padding:30, maxWidth:1000, margin:"auto"}}>
      <h1>Catastro Digital Flia Sobrero</h1>
      <p>Modo: {access === "edit" ? "Edición" : "Lectura"}</p>

      {access === "edit" && (
        <section style={{border:"1px solid #ddd", padding:20, borderRadius:10, marginBottom:30}}>
          <h2>Nuevo campo</h2>

          <input placeholder="Nombre del campo *" value={nombre} onChange={e=>setNombre(e.target.value)} style={input}/>
          <input placeholder="Provincia" value={provincia} onChange={e=>setProvincia(e.target.value)} style={input}/>
          <input placeholder="Localidad / zona" value={localidad} onChange={e=>setLocalidad(e.target.value)} style={input}/>
          <input placeholder="Coordenadas GPS * Ej: -32.628900, -62.481200" value={coords} onChange={e=>setCoords(e.target.value)} style={input}/>
          <input placeholder="Hectáreas" value={hectareas} onChange={e=>setHectareas(e.target.value)} style={input}/>
          <input placeholder="Titular" value={titular} onChange={e=>setTitular(e.target.value)} style={input}/>
          <textarea placeholder="Observaciones" value={observaciones} onChange={e=>setObservaciones(e.target.value)} style={{...input, height:90}} />

          <button onClick={agregarCampo} style={{padding:12}}>
            Guardar campo
          </button>
        </section>
      )}

      <h2>Campos cargados</h2>

      {campos.length === 0 && <p>No hay campos cargados.</p>}

      {campos.map(c => (
        <div key={c.id} style={{border:"1px solid #ddd", padding:15, borderRadius:10, marginBottom:15}}>
          <h3>{c.nombre}</h3>
          <p><b>Provincia:</b> {c.provincia || "-"}</p>
          <p><b>Localidad:</b> {c.localidad || "-"}</p>
          <p><b>Hectáreas:</b> {c.hectareas || "-"}</p>
          <p><b>Titular:</b> {c.titular || "-"}</p>
          <p><b>Coordenadas:</b> {c.coordenadas}</p>
          <p><b>Observaciones:</b> {c.observaciones || "-"}</p>

          <a
            href={`https://www.google.com/maps?q=${encodeURIComponent(c.coordenadas)}`}
            target="_blank"
            style={{display:"inline-block", padding:10, background:"#111", color:"#fff", borderRadius:8, textDecoration:"none"}}
          >
            Abrir en Google Maps
          </a>
        </div>
      ))}
    </main>
  )
}

const input = {
  display:"block",
  width:"100%",
  padding:10,
  marginBottom:10,
  boxSizing:"border-box"
}
