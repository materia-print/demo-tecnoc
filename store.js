/* Capa de datos de la demo de Tecno C.
   En la demo todo se guarda en este navegador (localStorage): el catálogo y el panel comparten
   los productos en el mismo dispositivo. En la versión real estas funciones pasan a leer y
   escribir en una base de datos (Supabase) y el resto de la página no cambia. */
(function(){
const KEY="tecnoc_demo_v1";
const uid=()=>Math.random().toString(36).slice(2,10);

function seed(){
  return {
    config:{
      nombre:"Tecno C", lema:"Venta de celulares y accesorios",
      whatsapp:"5493543626280",            // ← cambiar por el WhatsApp del negocio
      instagram:"", direccion:"",
      pagos:[{icono:"🟠",texto:"Naranja X en Plan Z (6 cuotas)"},{icono:"💳",texto:"Tarjetas bancarizadas"},{icono:"🔁",texto:"Plan canje: tomamos tu usado"},
             {icono:"🏦",texto:"Pesos en efectivo o transferencia"},{icono:"💵",texto:"Dólar físico (billetes de $50 y $100 en buen estado)"},{icono:"🪙",texto:"USDT"}],
      encargues:["iPhone sellados y usados","Android sellados","MacBook","Tablets","PS3, PS4 y PS5","Joysticks","Parlantes JBL","Cargadores 20W y 40W originales"]
    },
    categorias:["iPhone","Android","Consolas","Accesorios","Audio","Varios"],
    productos:[
      {id:uid(),nombre:"iPhone 17 Pro 256 GB",cat:"iPhone",estado:"Usado",color:"Blue",bateria:93,precio:1070,moneda:"USD",etiqueta:"🔥 Imperdible",detalle:"Impecable, con caja.",fotos:["img/iphone17pro.jpg"],visible:true,destacado:true},
      {id:uid(),nombre:"iPhone 16",cat:"iPhone",estado:"Sellado",color:"Rosa y negro",bateria:null,precio:null,moneda:"USD",etiqueta:"Tomando pedidos",detalle:"Sellados en caja. Consultá capacidad y colores disponibles.",fotos:["img/iphone16.jpg"],visible:true,destacado:true},
      {id:uid(),nombre:"iPhone 14 128 GB",cat:"iPhone",estado:"Usado",color:"Azul oscuro",bateria:85,precio:null,moneda:"USD",etiqueta:"",detalle:"Batería al 85% o al 100% cambiada.",fotos:["img/iphone14.jpg"],visible:true,destacado:false},
      {id:uid(),nombre:"PlayStation 5 Slim Digital",cat:"Consolas",estado:"Sellado",color:"",bateria:null,precio:null,moneda:"USD",etiqueta:"Últimas unidades",detalle:"La semana que viene sube el precio.",fotos:["img/ps5.jpg"],visible:true,destacado:true},
      {id:uid(),nombre:"Grip de cámara Moca Arco para iPhone",cat:"Accesorios",estado:"Nuevo",color:"Blanco",bateria:null,precio:null,moneda:"ARS",etiqueta:"Últimas 2 unidades",detalle:"Empuñadura con disparador y luz. Ideal para regalar en las fiestas.",fotos:["img/moca-caja.jpg","img/moca-mano.jpg"],visible:true,destacado:false},
      {id:uid(),nombre:"Cargador Apple 40W Dynamic (60W máx.)",cat:"Accesorios",estado:"Nuevo",color:"",bateria:null,precio:null,moneda:"ARS",etiqueta:"Original",detalle:"Cargador USB-C original. También cargadores de 20W.",fotos:["img/cargador-40w.jpg"],visible:true,destacado:false},
      {id:uid(),nombre:"Kit de herramientas 9 piezas",cat:"Varios",estado:"Nuevo",color:"",bateria:null,precio:null,moneda:"ARS",etiqueta:"",detalle:"Martillo, pinza, destornilladores, cinta métrica, trincheta y cinta aisladora, en valija.",fotos:["img/kit-herramientas.jpg"],visible:true,destacado:false}
    ]
  };
}
/* ícono sugerido para una forma de pago según el texto (se usa si no eligieron uno) */
const iconoSugerido=t=>/naranja/i.test(t)?"🟠":/tarjeta|bancariz|cr[eé]dito|d[eé]bito/i.test(t)?"💳":/canje|usado/i.test(t)?"🔁":/usdt|cripto|bitcoin/i.test(t)?"🪙":/d[oó]lar/i.test(t)?"💵":/mercado ?pago|qr/i.test(t)?"📲":/peso|transf|efectivo/i.test(t)?"🏦":"✅";
function load(){
  let s=null; try{ const v=localStorage.getItem(KEY); if(v) s=JSON.parse(v); }catch(e){}
  if(!s){ s=seed(); save(s); }
  s.config.pagos=(s.config.pagos||[]).map(p=>typeof p==="string"?{icono:iconoSugerido(p),texto:p}:p);   // formato viejo: solo texto
  return s;
}
function save(s){ try{ localStorage.setItem(KEY,JSON.stringify(s)); return true; }catch(e){ return false; } }   // false = no entra (fotos muy pesadas)
function reset(){ try{ localStorage.removeItem(KEY); }catch(e){} return load(); }

const fmtPrecio=p=>p.precio==null||p.precio===""?"Consultar":(p.moneda==="USD"?"US$ ":"$ ")+Number(p.precio).toLocaleString("es-AR");
function waLink(tel,msg){ let d=String(tel||"").replace(/\D/g,""); if(d.startsWith("0")) d=d.slice(1); if(!d.startsWith("54")) d="549"+d; return `https://wa.me/${d}?text=${encodeURIComponent(msg)}`; }
const resumen=p=>[p.estado,p.color,p.bateria?`batería ${p.bateria}%`:""].filter(Boolean).join(" · ");
/* texto listo para pegar en un estado de WhatsApp */
const textoEstado=p=>`📱 ${p.nombre}${p.color?" "+p.color:""}${p.bateria?` · ${p.bateria}% batería`:""}${p.estado?` · ${p.estado}`:""}\n${p.precio!=null&&p.precio!==""?fmtPrecio(p)+" 🔥":"Consultá precio 📲"}${p.etiqueta?`\n${p.etiqueta}`:""}`;
window.Store={KEY,uid,iconoSugerido,load,save,reset,fmtPrecio,waLink,resumen,textoEstado};
})();
