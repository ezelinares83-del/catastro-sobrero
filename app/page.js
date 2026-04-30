'use client';

import { useEffect, useMemo, useState } from 'react';
import './styles.css';

const PASSWORD_READ = 'sobrero2026';
const PASSWORD_EDIT = 'adminsobrero2026';
const STORAGE_KEY = 'catastro_digital_flia_sobrero_campos_v1';

const CAMPO_VACIO = {
  nombre: '',
  alias: '',
  provincia: 'Córdoba',
  localidad: '',
  coordenadas: '',
  accesoCamino: '',
  hectareasTotal: '',
  hectareasUtiles: '',
  tipo: 'Mixto',
  titular: '',
  otrosTitulares: '',
  sociedad: '',
  matricula: '',
  nomenclatura: '',
  partida: '',
  estadoLegal: 'Propio',
  observaciones: '',
  documentos: []
};

const CAMPO_EJEMPLO = {
  id: 'campo-ejemplo-1',
  nombre: 'Campo La Esperanza',
  alias: '',
  provincia: 'Córdoba',
  localidad: 'Zona rural',
  coordenadas: '-32.628900, -62.481200',
  accesoCamino: 'Ingreso principal por camino rural. Completar con referencia real.',
  hectareasTotal: '250',
  hectareasUtiles: '220',
  tipo: 'Mixto',
  titular: 'Familia Sobrero',
  otrosTitulares: 'Completar titulares y porcentajes.',
  sociedad: '',
  matricula: '',
  nomenclatura: '',
  partida: '',
  estadoLegal: 'Propio',
  observaciones: 'Ficha inicial de ejemplo. Reemplazar por datos reales.',
  documentos: ['Escritura_ejemplo.pdf', 'Plano_ejemplo.pdf'],
  fechaActualizacion: new Date().toISOString()
};

function mapsUrl(coordenadas) {
  if (!coordenadas || !coordenadas.trim()) return '';
  return `https://www.google.com/maps?q=${encodeURIComponent(coordenadas.trim())}`;
}

function coordenadasValidas(coordenadas) {
  const partes = String(coordenadas || '').split(',').map((p) => Number(p.trim()));
  if (partes.length !== 2 || partes.some(Number.isNaN)) return false;
  const [lat, lng] = partes;
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

function nuevoId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `campo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function Home() {
  const [access, setAccess] = useState(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [campos, setCampos] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [seleccionado, setSeleccionado] = useState(null);
  const [editando, setEditando] = useState(null);

  const puedeEditar = access === 'edit';

  useEffect(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY);
      if (guardado) {
        const parsed = JSON.parse(guardado);
        setCampos(Array.isArray(parsed) && parsed.length ? parsed : [CAMPO_EJEMPLO]);
      } else {
        setCampos([CAMPO_EJEMPLO]);
      }
    } catch {
      setCampos([CAMPO_EJEMPLO]);
    }
  }, []);

  useEffect(() => {
    if (campos.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(campos));
  }, [campos]);

  const camposFiltrados = useMemo(() => {
    const q = busqueda.toLowerCase();
    return campos.filter((c) => [c.nombre, c.localidad, c.provincia, c.titular, c.matricula, c.estadoLegal].join(' ').toLowerCase().includes(q));
  }, [campos, busqueda]);

  const resumen = useMemo(() => {
    const hectareas = campos.reduce((acc, c) => acc + (Number(String(c.hectareasTotal).replace(',', '.')) || 0), 0);
    const docs = campos.reduce((acc, c) => acc + (c.documentos?.length || 0), 0);
    const sinCoords = campos.filter((c) => !coordenadasValidas(c.coordenadas)).length;
    return { hectareas, docs, sinCoords };
  }, [campos]);

  function login(e) {
    e.preventDefault();
    if (password === PASSWORD_EDIT) {
      setAccess('edit');
      setError('');
      return;
    }
    if (password === PASSWORD_READ) {
      setAccess('read');
      setError('');
      return;
    }
    setError('Contraseña incorrecta.');
  }

  function guardarCampo(campo) {
    if (!campo.nombre.trim()) return alert('El nombre del campo es obligatorio.');
    if (!campo.coordenadas.trim()) return alert('Las coordenadas son obligatorias.');
    if (!coordenadasValidas(campo.coordenadas)) return alert('Formato de coordenadas inválido. Usá: -32.628900, -62.481200');

    const payload = { ...campo, fechaActualizacion: new Date().toISOString() };
    if (payload.id) {
      setCampos((prev) => prev.map((c) => (c.id === payload.id ? payload : c)));
      setSeleccionado(payload);
    } else {
      const nuevo = { ...payload, id: nuevoId() };
      setCampos((prev) => [nuevo, ...prev]);
      setSeleccionado(nuevo);
    }
    setEditando(null);
  }

  function eliminarCampo(id) {
    if (!confirm('¿Eliminar este campo?')) return;
    setCampos((prev) => prev.filter((c) => c.id !== id));
    if (seleccionado?.id === id) setSeleccionado(null);
  }

  function exportarBackup() {
    const blob = new Blob([JSON.stringify(campos, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'catastro_digital_flia_sobrero_backup.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!access) {
    return (
      <main className="loginPage">
        <section className="hero">
          <div className="pill">Acceso web privado</div>
          <h1>Catastro Digital<br />Flia Sobrero</h1>
          <p>Archivo digital para identificar campos, titulares, hectáreas, documentación y ubicación exacta en Google Maps.</p>
          <div className="heroCards">
            <div><strong>Link web</strong><span>PC y celular</span></div>
            <div><strong>2 claves</strong><span>lectura / edición</span></div>
            <div><strong>Maps</strong><span>ubicación automática</span></div>
          </div>
        </section>

        <form className="loginCard" onSubmit={login}>
          <h2>Ingreso</h2>
          <p>Ingresá la contraseña de lectura o edición.</p>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Contraseña" autoFocus />
          {error && <div className="error">{error}</div>}
          <button type="submit">Ingresar</button>
          <div className="help">
            <p><strong>Clave lectura:</strong> sobrero2026</p>
            <p><strong>Clave edición:</strong> adminsobrero2026</p>
          </div>
        </form>
      </main>
    );
  }

  return (
    <main className="app">
      <header className="topbar">
        <div>
          <h1>Catastro Digital Flia Sobrero</h1>
          <p>Modo: {access === 'edit' ? 'Edición' : 'Lectura'}</p>
        </div>
        <div className="topActions">
          {puedeEditar && <button onClick={() => { setEditando({ ...CAMPO_VACIO }); setSeleccionado(null); }}>+ Nuevo campo</button>}
          {puedeEditar && <button className="secondary" onClick={exportarBackup}>Backup</button>}
          <button className="secondary" onClick={() => setAccess(null)}>Salir</button>
        </div>
      </header>

      <section className="stats">
        <div><span>Campos cargados</span><strong>{campos.length}</strong></div>
        <div><span>Hectáreas totales</span><strong>{resumen.hectareas.toLocaleString('es-AR')}</strong></div>
        <div><span>Documentos</span><strong>{resumen.docs}</strong></div>
        <div><span>Sin coordenadas válidas</span><strong>{resumen.sinCoords}</strong></div>
      </section>

      <section className="layout">
        <aside className="panel listPanel">
          <h2>Campos</h2>
          <p className="muted">Objetivo inicial: 10 campos aprox.</p>
          <input className="search" placeholder="Buscar campo, titular, matrícula..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          <div className="fieldList">
            {camposFiltrados.map((campo) => (
              <button key={campo.id} className={`fieldItem ${seleccionado?.id === campo.id ? 'active' : ''}`} onClick={() => { setSeleccionado(campo); setEditando(null); }}>
                <strong>{campo.nombre}</strong>
                <span>{campo.localidad || 'Sin localidad'}, {campo.provincia || 'Sin provincia'}</span>
                <small>{campo.hectareasTotal || '—'} ha · {campo.titular || 'Sin titular'}</small>
              </button>
            ))}
          </div>
        </aside>

        <section className="panel detailPanel">
          {editando ? (
            <FormularioCampo campo={editando} puedeEditar={puedeEditar} onCancel={() => setEditando(null)} onSave={guardarCampo} />
          ) : seleccionado ? (
            <DetalleCampo campo={seleccionado} puedeEditar={puedeEditar} onEdit={() => setEditando(seleccionado)} onDelete={() => eliminarCampo(seleccionado.id)} />
          ) : (
            <div className="empty">
              <h2>Seleccioná un campo</h2>
              <p>Desde acá vas a poder ver la ficha completa, abrir Google Maps y revisar documentación adjunta.</p>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

function DetalleCampo({ campo, puedeEditar, onEdit, onDelete }) {
  const mapa = mapsUrl(campo.coordenadas);
  const coordsOk = coordenadasValidas(campo.coordenadas);

  return (
    <div>
      <div className="detailHeader">
        <div>
          <span className="pill light">Ficha de campo</span>
          <h2>{campo.nombre}</h2>
          <p className="muted">{campo.localidad || 'Sin localidad'}, {campo.provincia || 'Sin provincia'}</p>
          {campo.alias && <p className="muted">Alias: {campo.alias}</p>}
        </div>
        <div className="actions">
          {coordsOk && <a className="button" href={mapa} target="_blank">Abrir en Google Maps</a>}
          {puedeEditar && <button className="secondary" onClick={onEdit}>Editar</button>}
          {puedeEditar && <button className="danger" onClick={onDelete}>Eliminar</button>}
        </div>
      </div>

      {!coordsOk && <div className="warning">Las coordenadas no parecen válidas. Usar formato: -32.628900, -62.481200</div>}

      <div className="infoGrid">
        <Info title="Superficie total" value={`${campo.hectareasTotal || '—'} ha`} />
        <Info title="Superficie útil" value={`${campo.hectareasUtiles || '—'} ha`} />
        <Info title="Tipo" value={campo.tipo || '—'} />
        <Info title="Titular principal" value={campo.titular || '—'} />
        <Info title="Estado legal" value={campo.estadoLegal || '—'} />
        <Info title="Matrícula" value={campo.matricula || '—'} />
      </div>

      <div className="twoCols">
        <Block title="Titularidad">
          <p><strong>Otros titulares / porcentajes:</strong> {campo.otrosTitulares || '—'}</p>
          <p><strong>Sociedad:</strong> {campo.sociedad || '—'}</p>
        </Block>
        <Block title="Datos catastrales">
          <p><strong>Nomenclatura:</strong> {campo.nomenclatura || '—'}</p>
          <p><strong>Partida inmobiliaria:</strong> {campo.partida || '—'}</p>
        </Block>
      </div>

      <div className="twoCols">
        <Block title="Ubicación">
          <p><strong>Coordenadas:</strong> {campo.coordenadas || '—'}</p>
          {mapa && <p className="break">{mapa}</p>}
        </Block>
        <Block title="Acceso / camino">
          <p>{campo.accesoCamino || '—'}</p>
        </Block>
      </div>

      <Block title="Documentación">
        {campo.documentos?.length ? (
          <div className="docs">
            {campo.documentos.map((doc, idx) => <span key={`${doc}-${idx}`}>📎 {doc}</span>)}
          </div>
        ) : <p className="muted">Sin documentos cargados.</p>}
      </Block>

      <Block title="Observaciones">
        <p>{campo.observaciones || '—'}</p>
        {campo.fechaActualizacion && <small className="muted">Última actualización: {new Date(campo.fechaActualizacion).toLocaleString('es-AR')}</small>}
      </Block>
    </div>
  );
}

function FormularioCampo({ campo, puedeEditar, onSave, onCancel }) {
  const [form, setForm] = useState(campo);
  const coordsOk = coordenadasValidas(form.coordenadas);

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function addDocs(files) {
    const names = Array.from(files || []).map((file) => file.name);
    setForm((prev) => ({ ...prev, documentos: [...(prev.documentos || []), ...names] }));
  }

  function removeDoc(index) {
    setForm((prev) => ({ ...prev, documentos: prev.documentos.filter((_, i) => i !== index) }));
  }

  function submit(e) {
    e.preventDefault();
    onSave(form);
  }

  return (
    <form onSubmit={submit}>
      <h2>{form.id ? 'Editar campo' : 'Nuevo campo'}</h2>
      <p className="muted">Los campos con coordenadas generan automáticamente el link a Google Maps.</p>

      <div className="formGrid">
        <Input label="Nombre del campo" required value={form.nombre} onChange={(v) => update('nombre', v)} disabled={!puedeEditar} />
        <Input label="Alias / nombre histórico" value={form.alias} onChange={(v) => update('alias', v)} disabled={!puedeEditar} />
        <Input label="Provincia" value={form.provincia} onChange={(v) => update('provincia', v)} disabled={!puedeEditar} />
        <Input label="Localidad / zona" value={form.localidad} onChange={(v) => update('localidad', v)} disabled={!puedeEditar} />
        <Input label="Coordenadas GPS" required value={form.coordenadas} onChange={(v) => update('coordenadas', v)} disabled={!puedeEditar} placeholder="Ej: -32.628900, -62.481200" />
        <div className="generatedLink">
          <strong>Link generado</strong>
          {coordsOk ? <a href={mapsUrl(form.coordenadas)} target="_blank">{mapsUrl(form.coordenadas)}</a> : <span>Cargar coordenadas válidas.</span>}
        </div>
        <Input label="Acceso / camino" value={form.accesoCamino} onChange={(v) => update('accesoCamino', v)} disabled={!puedeEditar} />
        <Input label="Superficie total (ha)" value={form.hectareasTotal} onChange={(v) => update('hectareasTotal', v)} disabled={!puedeEditar} />
        <Input label="Superficie útil (ha)" value={form.hectareasUtiles} onChange={(v) => update('hectareasUtiles', v)} disabled={!puedeEditar} />
        <Select label="Tipo de campo" value={form.tipo} onChange={(v) => update('tipo', v)} disabled={!puedeEditar} options={['Tambo', 'Agrícola', 'Mixto', 'Ganadero', 'Otro']} />
        <Input label="Titular principal" value={form.titular} onChange={(v) => update('titular', v)} disabled={!puedeEditar} />
        <Input label="Otros titulares / porcentajes" value={form.otrosTitulares} onChange={(v) => update('otrosTitulares', v)} disabled={!puedeEditar} />
        <Input label="Sociedad vinculada" value={form.sociedad} onChange={(v) => update('sociedad', v)} disabled={!puedeEditar} />
        <Input label="Matrícula" value={form.matricula} onChange={(v) => update('matricula', v)} disabled={!puedeEditar} />
        <Input label="Nomenclatura catastral" value={form.nomenclatura} onChange={(v) => update('nomenclatura', v)} disabled={!puedeEditar} />
        <Input label="Partida inmobiliaria" value={form.partida} onChange={(v) => update('partida', v)} disabled={!puedeEditar} />
        <Select label="Estado legal" value={form.estadoLegal} onChange={(v) => update('estadoLegal', v)} disabled={!puedeEditar} options={['Propio', 'Arrendado', 'Sucesión', 'Condominio', 'Otro']} />
      </div>

      <label className="field textarea">
        <span>Observaciones</span>
        <textarea value={form.observaciones || ''} disabled={!puedeEditar} onChange={(e) => update('observaciones', e.target.value)} />
      </label>

      <div className="uploadBox">
        <strong>Documentos</strong>
        <input type="file" multiple disabled={!puedeEditar} onChange={(e) => addDocs(e.target.files)} />
        <div className="docs chips">
          {(form.documentos || []).map((doc, index) => (
            <span key={`${doc}-${index}`}>📎 {doc} <button type="button" onClick={() => removeDoc(index)}>×</button></span>
          ))}
        </div>
        <small>En esta primera versión se guardan nombres de archivo en el navegador. En producción se conecta a almacenamiento real en la nube.</small>
      </div>

      <div className="formActions">
        <button type="button" className="secondary" onClick={onCancel}>Cancelar</button>
        <button type="submit">Guardar campo</button>
      </div>
    </form>
  );
}

function Info({ title, value }) {
  return <div className="info"><span>{title}</span><strong>{value}</strong></div>;
}

function Block({ title, children }) {
  return <section className="block"><h3>{title}</h3>{children}</section>;
}

function Input({ label, value, onChange, disabled, placeholder, required }) {
  return (
    <label className="field">
      <span>{label}{required ? ' *' : ''}</span>
      <input value={value || ''} disabled={disabled} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Select({ label, value, onChange, disabled, options }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value || ''} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
