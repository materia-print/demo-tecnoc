/* Capa de datos de Tecno C: lee y escribe en Supabase (esquema "catalogo").
   La página (index.html) y el panel (admin.html) usan solo estas funciones. */
(function(){
/* ===== CONFIGURACIÓN ===== */
const SUPABASE_URL = "https://vxmijowqzvxiztrspdrz.supabase.co";
const SUPABASE_KEY = "sb_publishable_mksDMdzuFJwAPeLM5Gyovw_g5knnWON";   // clave publishable (NUNCA la secret)
const SLUG = "tecnoc";                       // qué negocio muestra esta página
const DOMINIO_USUARIOS = "materia-print.com.ar";   // el usuario "tecnoc" entra como tecnoc@materia-print.com.ar
/* ========================= */

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const db = sb.schema("catalogo");
const BUCKET = "catalogo";
const CATS_DEF = ["iPhone","Android","Consolas","Accesorios","Audio","Varios"];
let negocio = null;

const uid=()=>Math.random().toString(36).slice(2,10);
const iconoSugerido=t=>/naranja/i.test(t)?"🟠":/tarjeta|bancariz|cr[eé]dito|d[eé]bito/i.test(t)?"💳":/canje|usado/i.test(t)?"🔁":/usdt|cripto|bitcoin/i.test(t)?"🪙":/d[oó]lar/i.test(t)?"💵":/mercado ?pago|qr/i.test(t)?"📲":/peso|transf|efectivo/i.test(t)?"🏦":"✅";
const err=(e)=>{ if(e) throw e; };

/* --- lectura: el público recibe solo los visibles; el dueño conectado recibe todos los suyos --- */
async function cargar(){
  const {data:n,error:e1}=await db.from("negocios").select("id,slug,nombre,config,owner_id").eq("slug",SLUG).single(); err(e1);
  negocio=n;
  const {data:ps,error:e2}=await db.from("productos").select("*").eq("negocio_id",n.id)
    .order("destacado",{ascending:false}).order("creado",{ascending:false}); err(e2);
  const c=n.config||{};
  return {
    config:{ nombre:n.nombre, whatsapp:c.whatsapp||"",
      pagos:(c.pagos||[]).map(p=>typeof p==="string"?{icono:iconoSugerido(p),texto:p}:p),
      encargues:c.encargues||[] },
    categorias:(c.categorias&&c.categorias.length)?c.categorias:CATS_DEF,
    productos:ps||[]
  };
}

/* --- escritura (solo funciona con el dueño conectado: lo controla la base) --- */
const CAMPOS=["nombre","cat","estado","color","bateria","precio","moneda","etiqueta","detalle","fotos","visible","destacado"];
async function guardarProducto(p){
  const fila={}; CAMPOS.forEach(k=>{ if(k in p) fila[k]=p[k]; });
  if(p.id){ const {data,error}=await db.from("productos").update(fila).eq("id",p.id).select().single(); err(error); return data; }
  fila.negocio_id=negocio.id;
  const {data,error}=await db.from("productos").insert(fila).select().single(); err(error); return data;
}
async function borrarProducto(p){
  const {error}=await db.from("productos").delete().eq("id",p.id); err(error);
  (p.fotos||[]).forEach(borrarFoto);
}
async function guardarConfig(S){
  const config={ whatsapp:S.config.whatsapp, pagos:S.config.pagos, encargues:S.config.encargues, categorias:S.categorias };
  const {error}=await db.from("negocios").update({config}).eq("id",negocio.id); err(error);
}

/* --- fotos: van a Storage, en la carpeta del negocio --- */
async function subirFoto(blob){
  const ruta=`${SLUG}/${Date.now()}-${uid()}.jpg`;
  const {error}=await sb.storage.from(BUCKET).upload(ruta,blob,{contentType:"image/jpeg",upsert:false}); err(error);
  return sb.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
}
async function borrarFoto(url){   // las fotos de la carpeta img/ (las de ejemplo) no se tocan
  const marca=`/storage/v1/object/public/${BUCKET}/`, i=String(url).indexOf(marca);
  if(i<0) return; try{ await sb.storage.from(BUCKET).remove([decodeURIComponent(url.slice(i+marca.length))]); }catch(e){}
}

/* --- usuario del dueño --- */
const emailDe=u=>{ u=String(u||"").trim().toLowerCase(); return u.includes("@")?u:`${u}@${DOMINIO_USUARIOS}`; };
async function entrar(usuario,clave){ const {data,error}=await sb.auth.signInWithPassword({email:emailDe(usuario),password:clave}); err(error); return data.user; }
async function salir(){ await sb.auth.signOut(); }
async function usuario(){ const {data}=await sb.auth.getSession(); return data.session?data.session.user:null; }
async function cambiarClave(nueva){ const {error}=await sb.auth.updateUser({password:nueva,data:{pass_temporal:false}}); err(error); }
async function esDuenio(u){   // dueño del negocio o administrador de Materia Print (lo decide la base)
  if(!u) return false; if(negocio&&negocio.owner_id===u.id) return true;
  const {data,error}=await db.rpc("puede_editar",{p_slug:SLUG}); return !error&&data===true; }

/* --- utilidades de presentación --- */
const fmtPrecio=p=>p.precio==null||p.precio===""?"Consultar":(p.moneda==="USD"?"US$ ":"$ ")+Number(p.precio).toLocaleString("es-AR");
function waLink(tel,msg){ let d=String(tel||"").replace(/\D/g,""); if(d.startsWith("0")) d=d.slice(1); if(!d.startsWith("54")) d="549"+d; return `https://wa.me/${d}?text=${encodeURIComponent(msg)}`; }
const resumen=p=>[p.estado,p.color,p.bateria?`batería ${p.bateria}%`:""].filter(Boolean).join(" · ");
const textoEstado=p=>`📱 ${p.nombre}${p.color?" "+p.color:""}${p.bateria?` · ${p.bateria}% batería`:""}${p.estado?` · ${p.estado}`:""}\n${p.precio!=null&&p.precio!==""?fmtPrecio(p)+" 🔥":"Consultá precio 📲"}${p.etiqueta?`\n${p.etiqueta}`:""}`;

window.Store={SLUG,uid,iconoSugerido,cargar,guardarProducto,borrarProducto,guardarConfig,subirFoto,borrarFoto,
  entrar,salir,usuario,cambiarClave,esDuenio,fmtPrecio,waLink,resumen,textoEstado};
})();
