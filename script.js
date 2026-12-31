/* =====================================================================
   DATOS QUE PUEDES CAMBIAR: fotos, frases, fechas, carta y canción
   ===================================================================== */
const IMG = 'assets/images/';
const POLAROIDS = [
    { foto: 'foto2.jpg', texto: 'Tu mano y la mía' },
    { foto: 'foto5.jpg', texto: 'Celebrar contigo', pos: '50% 40%' },
    { foto: 'foto3.jpg', texto: 'Ese beso ♥', pos: '50% 60%' },
    { foto: 'foto7.jpg', texto: 'De la mano', pos: '50% 40%' },
    { foto: 'foto4.jpg', texto: 'Tú, yo y la noche', pos: '45% 75%' }
];
const MOMENTOS = [
    { foto: 'foto1.jpg', fecha: 'Un día de sol', texto: 'Mi vista favorita eres tú', pos: '50% 50%' },
    { foto: 'foto4.jpg', fecha: 'De noche', texto: 'Tú y nadie más', pos: '45% 60%' },
    { foto: 'foto3.jpg', fecha: 'Un beso', texto: 'Y se detuvo el tiempo', pos: '50% 60%' },
    { foto: 'foto6.jpg', fecha: 'El anillo', texto: 'Mi corazón en tu mano', pos: '50% 48%' }
];
const CARTA = [
    'Mi vida:',
    'Se termina el año y, cuando pienso en lo mejor que me pasó, siempre apareces tú. No fueron solo los días grandes, también los pequeños: ir en el carro de la mano, caminar sin prisa, reírnos por cualquier cosa.',
    'Dicen que los cisnes eligen a su pareja y nadan juntos toda la vida. Yo no sé mucho de cisnes, pero sí sé lo que es mirarte y tener la certeza de que no quiero estar en ningún otro lugar.',
    'Gracias por tu paciencia, por tus abrazos y por hacerme sentir en casa sin importar dónde estemos. Contigo hasta lo más sencillo se vuelve un recuerdo bonito.',
    'Para el año que viene no te prometo que todo será perfecto. Te prometo algo mejor: estar ahí, cuidarte y volver a elegirte cada día.',
    'Feliz Año Nuevo, mi amor ♥'
];
const CANCION = { titulo: 'El Cisne', artista: 'Camilo', archivo: 'assets/audio/el-cisne.mp3', youtube: 'FVRTy0vl9iM' };

const $ = id => document.getElementById(id);
const azar = (a, b) => a + Math.random() * (b - a);
const espera = ms => new Promise(r => setTimeout(r, ms));
const crear = (html, padre) => { padre.insertAdjacentHTML('beforeend', html); return padre.lastElementChild; };

/* ---------- Contenido de las páginas ---------- */
const LUGARES = [['8%', '15%', '-7deg'], ['54%', '14%', '5deg'], ['31%', '41.5%', '-3deg'], ['8%', '69%', '4deg'], ['55%', '68%', '-6deg']];
POLAROIDS.forEach((p, i) => {
    const [x, y, g] = LUGARES[i % LUGARES.length];
    crear(`<figure class="polaroid" style="--x:${x};--y:${y};--g:${g};--d:${.3 + i * .35}s"><img src="${IMG + p.foto}" alt="${p.texto}" style="object-position:${p.pos || '50% 50%'}"><figcaption>${p.texto}</figcaption></figure>`, $('polaroids'));
});
MOMENTOS.forEach((m, i) => crear(`<figure style="--d:${.3 + i * .4}s"><img src="${IMG + m.foto}" alt="${m.texto}" style="object-position:${m.pos}"><figcaption><small>${m.fecha}</small>${m.texto}</figcaption></figure>`, $('mosaico')));
document.querySelectorAll('.palabras').forEach(p => { p.innerHTML = p.textContent.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' '); });

/* ---------- Cambio de escena ---------- */
async function escena(nombre) {
    const antes = $('e-' + document.body.dataset.escena), ahora = $('e-' + nombre);
    antes.classList.add('sale');
    await espera(850);
    antes.hidden = true; antes.classList.remove('sale');
    ahora.hidden = false; document.body.dataset.escena = nombre;
}

/* ---------- 1. Sobre ---------- */
async function abrirSobre() {
    if ($('sobre').classList.contains('abierto')) return;
    $('sobre').classList.add('abierto');
    $('pista').hidden = true;
    corazones(14);
    await espera(2900);
    $('abrir').hidden = false;
}
$('sobre').addEventListener('click', abrirSobre);
$('sobre').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirSobre(); } });
$('abrir').addEventListener('click', async () => {
    $('abrir').disabled = true;
    $('musica').hidden = false;
    Musica.tocar();
    await escena('libro');
    armarLibro(0);
});

/* ---------- 2. Libro con hojas en 3D ---------- */
const caras = [...document.querySelectorAll('.cara')];
const angosto = matchMedia('(max-width: 899px), (max-aspect-ratio: 1/1)');
let hojas = [], pos = 0, simple = false;

// Doble página en pantallas anchas; una sola página en celular.
function armarLibro(cara) {
    simple = angosto.matches;
    $('e-libro').classList.toggle('simple', simple);
    $('libro').innerHTML = ''; hojas = [];
    for (let i = 0; i < caras.length; i += simple ? 1 : 2) {
        const h = crear('<div class="hoja"><div class="lado frente"></div><div class="lado atras"></div></div>', $('libro'));
        h.firstChild.append(caras[i]);
        if (!simple && caras[i + 1]) h.lastChild.append(caras[i + 1]);
        hojas.push(h);
    }
    pos = simple ? cara : Math.ceil(cara / 2);
    acomodar();
}
const ultima = () => simple ? hojas.length - 1 : hojas.length;
const visibles = () => (simple ? [pos] : [pos * 2 - 1, pos * 2]).filter(i => caras[i]);
const poner = (h, angulo, z) => { h.style.transform = `translateZ(${z}px) rotateY(${angulo}deg)`; };

function acomodar() {
    hojas.forEach((h, i) => {
        const pasada = i < pos;
        h.classList.toggle('pasada', pasada);
        poner(h, pasada ? -180 : 0, pasada ? i : hojas.length - i);
        h.style.zIndex = pasada ? i : hojas.length - i;
    });
    $('libro').style.translate = simple ? 0 : pos === 0 ? 'calc(var(--pw) / -2)' : pos === hojas.length ? 'calc(var(--pw) / 2)' : 0;
    const v = visibles();
    caras.forEach((c, i) => c.classList.toggle('activa', v.includes(i)));
    $('cuenta').textContent = caras[v[v.length - 1]].dataset.nombre;
    $('anterior').disabled = pos === 0;
    $('siguiente').textContent = pos === ultima() ? 'Medianoche ›' : pos === 0 ? 'Abrir libro ›' : 'Siguiente ›';
    const nombres = v.map(i => caras[i].classList);
    nombres.some(c => c.contains('carta')) ? escribirCarta() : pararCarta();
    fuegos = nombres.some(c => c.contains('bienvenida')) ? 1 : 0;
    if (nombres.some(c => c.contains('recuerdos'))) corazones(16);
}
function pasar(paso) {
    const nueva = pos + paso;
    if (nueva < 0) return;
    if (nueva > ultima()) return medianoche();
    const h = hojas[paso > 0 ? pos : nueva];
    h.classList.add('gira');
    setTimeout(() => h.classList.remove('gira'), 1150);
    pos = nueva;
    acomodar();
    h.style.zIndex = 50;
    setTimeout(() => { h.style.zIndex = hojas.indexOf(h) < pos ? hojas.indexOf(h) : hojas.length - hojas.indexOf(h); }, 1150);
}
$('anterior').addEventListener('click', () => pasar(-1));
$('siguiente').addEventListener('click', () => pasar(1));
$('medianoche').addEventListener('click', () => medianoche());
addEventListener('keydown', e => {
    if (document.body.dataset.escena !== 'libro' || e.target.matches('input')) return;
    if (e.key === 'ArrowRight') pasar(1);
    if (e.key === 'ArrowLeft') pasar(-1);
});
angosto.addEventListener('change', () => { if (document.body.dataset.escena === 'libro') armarLibro(visibles().pop()); });

// Arrastrar la hoja con el dedo o el mouse
let arrastre = null;
$('libro').addEventListener('pointerdown', e => { if (!e.target.closest('button')) arrastre = { x: e.clientX, y: e.clientY, h: null }; });
addEventListener('pointermove', e => {
    if (!arrastre) return;
    const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
    if (!arrastre.h) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { arrastre = null; return; }
        if (Math.abs(dx) < 10) return;
        arrastre.paso = dx < 0 ? 1 : -1;
        arrastre.h = hojas[dx < 0 ? pos : pos - 1];
        if (!arrastre.h || pos + arrastre.paso > ultima()) { arrastre = null; return; }
        arrastre.h.style.transition = 'none'; arrastre.h.style.zIndex = 50;
        arrastre.h.classList.add('gira');
    }
    const ancho = $('libro').clientWidth * (simple ? 1 : .8);
    arrastre.avance = Math.min(1, Math.max(0, -arrastre.paso * dx / ancho));
    poner(arrastre.h, arrastre.paso > 0 ? -180 * arrastre.avance : -180 + 180 * arrastre.avance, hojas.length);
});
function soltar() {
    if (arrastre && arrastre.h) {
        const { h, paso, avance } = arrastre;
        h.style.transition = '';
        h.classList.remove('gira');
        void h.offsetWidth;
        avance > .18 ? pasar(paso) : acomodar();
    }
    arrastre = null;
}
$('libro').addEventListener('dragstart', e => e.preventDefault());
addEventListener('pointerup', soltar);
addEventListener('pointercancel', soltar);

/* ---------- Carta que se escribe sola ---------- */
let escritura = 0, cartaLista = false;
function pararCarta() { escritura++; }
async function escribirCarta(deUna = false) {
    const turno = ++escritura, caja = $('carta');
    caja.innerHTML = CARTA.map(t => `<p><span></span><span class="falta">${t}</span></p>`).join('');
    caja.scrollTop = 0;
    if (deUna || cartaLista) { caja.querySelectorAll('.falta').forEach(f => f.classList.remove('falta')); cartaLista = true; $('completa').hidden = true; return; }
    $('completa').hidden = false;
    await espera(1300);
    for (const p of caja.children) {
        const [listo, falta] = p.children, texto = falta.textContent;
        listo.classList.add('pluma');
        for (let i = 1; i <= texto.length; i++) {
            if (turno !== escritura) return;
            listo.textContent = texto.slice(0, i); falta.textContent = texto.slice(i);
            if (i % 12 === 0) {
                const bajo = listo.getClientRects(), fin = bajo[bajo.length - 1].bottom, borde = caja.getBoundingClientRect().bottom;
                if (fin > borde - 30) caja.scrollTop += fin - borde + 60;
            }
            await espera('.,:'.includes(texto[i - 1]) ? 190 : 30);
        }
        listo.classList.remove('pluma');
    }
    cartaLista = true; $('completa').hidden = true;
}
$('completa').addEventListener('click', () => escribirCarta(true));

/* ---------- Cuánto falta para 2027 ---------- */
(function faltan() {
    const s = Math.ceil((new Date(2027, 0, 1) - Date.now()) / 1000), d = n => String(n).padStart(2, '0');
    $('faltan').textContent = s <= 0 ? '¡Ya es 2027!' : `Faltan ${s >= 86400 ? Math.floor(s / 86400) + ' d ' : ''}${d(Math.floor(s / 3600) % 24)}:${d(Math.floor(s / 60) % 60)}:${d(s % 60)}`;
    if (s > 0) setTimeout(faltan, 1000);
})();

/* ---------- 3. Medianoche ---------- */
const ROMANOS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
ROMANOS.forEach((n, i) => { const a = i * Math.PI / 6; $('marcas').insertAdjacentHTML('beforeend', `<text x="${150 + Math.sin(a) * 104}" y="${150 - Math.cos(a) * 104}">${n}</text><path d="M150 24v8" transform="rotate(${i * 30} 150 150)"/>`); });

let enFinal = false;
async function medianoche() {
    if (enFinal) return;
    enFinal = true; fuegos = 0; pararCarta();
    $('cierre').hidden = true; $('reloj').hidden = false; $('reloj').classList.remove('fin'); $('conteo').textContent = '';
    girarReloj(10);
    await escena('final');
    await new Promise(fin => {
        const t0 = performance.now(); let antes = null;
        (function cuadro(t) {
            const resta = Math.max(0, 10 - (t - t0) / 1000), n = Math.ceil(resta);
            girarReloj(resta);
            if (n !== antes && n > 0) { antes = n; $('conteo').textContent = n; $('conteo').classList.remove('golpe'); void $('conteo').offsetWidth; $('conteo').classList.add('golpe'); }
            resta > 0 ? requestAnimationFrame(cuadro) : fin();
        })(t0);
    });
    const luz = crear('<div class="destello"></div>', document.body);
    setTimeout(() => luz.remove(), 1700);
    $('conteo').textContent = '';
    $('reloj').classList.add('fin');
    fuegos = 3;
    await espera(1300);
    $('reloj').hidden = true; $('cierre').hidden = false;
    corazones(24);
    setTimeout(() => { if (fuegos === 3) fuegos = 1.5; }, 12000);
}
function girarReloj(resta) {
    const s = 60 - resta;
    $('segundo').style.transform = `rotate(${s * 6}deg)`;
    $('minuto').style.transform = `rotate(${354 + s / 10}deg)`;
    $('hora').style.transform = `rotate(${359.5 + s / 120}deg)`;
}
$('otra').addEventListener('click', async () => {
    fuegos = 0; cartaLista = false;
    await escena('libro');
    armarLibro(0);
    enFinal = false;
});

/* ---------- Música: usa el mp3; si no existe, usa YouTube ---------- */
const Musica = (() => {
    const audio = new Audio();
    audio.loop = true; audio.preload = 'metadata'; audio.volume = .7;
    let yt = null, conYT = false, ytListo = false, quiere = false, moviendo = false;
    $('cancion').textContent = CANCION.titulo; $('artista').textContent = CANCION.artista;
    const estado = s => { $('musica').classList.toggle('sonando', s); $('play').setAttribute('aria-label', s ? 'Pausar' : 'Reproducir'); };
    const suena = () => $('musica').classList.contains('sonando');
    const reloj = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

    audio.addEventListener('play', () => estado(true));
    audio.addEventListener('pause', () => estado(false));
    audio.addEventListener('error', () => {
        if (conYT) return;
        conYT = true;
        window.onYouTubeIframeAPIReady = () => {
            yt = new YT.Player('youtube', {
                width: 260, height: 200, videoId: CANCION.youtube,
                playerVars: { loop: 1, playlist: CANCION.youtube, playsinline: 1, rel: 0 },
                events: {
                    onReady: () => { ytListo = true; yt.setVolume(+$('volumen').value); if (quiere) yt.playVideo(); },
                    onStateChange: e => { if (e.data !== 3) estado(e.data === 1); },
                    onError: () => { $('artista').textContent = 'Agrega el archivo de audio'; }
                }
            });
        };
        const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.append(s);
    });
    audio.src = CANCION.archivo;

    const tocar = () => { quiere = true; conYT ? ytListo && yt.playVideo() : audio.play().catch(() => {}); };
    const pausar = () => { quiere = false; conYT ? ytListo && yt.pauseVideo() : audio.pause(); };
    const dura = () => (conYT ? ytListo && yt.getDuration() : audio.duration) || 0;
    const va = () => (conYT ? ytListo && yt.getCurrentTime() : audio.currentTime) || 0;

    $('play').addEventListener('click', () => suena() ? pausar() : tocar());
    $('disco').addEventListener('click', () => { if (conYT) $('video').classList.toggle('ver'); });
    $('volumen').addEventListener('input', e => { audio.volume = e.target.value / 100; if (ytListo) yt.setVolume(+e.target.value); });
    $('barra').addEventListener('input', () => { moviendo = true; $('t1').textContent = reloj($('barra').value / 1000 * dura()); });
    $('barra').addEventListener('change', () => { const s = $('barra').value / 1000 * dura(); conYT ? ytListo && yt.seekTo(s, true) : audio.currentTime = s; moviendo = false; });
    setInterval(() => { if (moviendo || !dura()) return; $('barra').value = va() / dura() * 1000; $('t1').textContent = reloj(va()); $('t2').textContent = reloj(dura()); }, 500);
    return { tocar, pausar };
})();

/* ---------- Paisaje: luces del pueblo y pinos ---------- */
for (let i = 0; i < 46; i++) crear(`<rect x="${azar(420, 1180)}" y="${azar(376, 393)}" width="4" height="5" opacity="${azar(.45, 1)}"/>`, $('pueblo'));
for (let x = -10; x < 1620; x += azar(24, 60)) { if (x > 520 && x < 1080) continue; const h = azar(60, 130), y = 446, a = h * .24; $('pinos').insertAdjacentHTML('beforeend', `<path d="M${x} ${y - h}l${a * .6} ${h * .4}h-${a * .25}l${a * .5} ${h * .3}h-${a * .25}l${a * .4} ${h * .3}h-${a * 2}l${a * .4}-${h * .3}h-${a * .25}l${a * .5}-${h * .3}h-${a * .25}z"/>`); }

for (let i = 0; i < 26; i++) { const x = azar(480, 1180); crear(`<path d="M${x} ${azar(408, 492)}h${azar(10, 46)}" opacity="${azar(.15, .6)}"/>`, $('reflejos')); }

/* ---------- Estrellas, polvo dorado, corazones y fuegos ---------- */
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cE = $('estrellas'), gE = cE.getContext('2d'), cF = $('efectos'), gF = cF.getContext('2d');
let W, H, fuegos = 0, cohetes = [], chispas = [], amor = [], proximo = 0;
function medir() {
    const r = Math.min(devicePixelRatio || 1, 1.5); W = innerWidth; H = innerHeight;
    [[cE, gE], [cF, gF]].forEach(([c, g]) => { c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); });
}
addEventListener('resize', medir); medir();
const estrellas = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random() * .72, r: azar(.5, 1.7), f: azar(0, 6), v: azar(.6, 2.2) }));
const polvo = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: azar(.8, 2.6), f: azar(0, 6), v: azar(.008, .026) }));
const COLORES = ['#ffd97a', '#fff1c9', '#ff8fa8', '#ff5d6c', '#e2a6ff', '#ffb35c'];

function corazones(n) { if (!calmo) for (let i = 0; i < n; i++) amor.push({ x: azar(.05, .95) * W, y: H + azar(10, 260), s: azar(7, 17), v: azar(.9, 2), f: azar(0, 6), c: COLORES[2 + (i % 2)] }); }
function corazon(g, x, y, s) { g.beginPath(); g.moveTo(x, y + s); g.bezierCurveTo(x - s * 1.6, y - s * .1, x - s * .8, y - s * 1.2, x, y - s * .35); g.bezierCurveTo(x + s * .8, y - s * 1.2, x + s * 1.6, y - s * .1, x, y + s); g.fill(); }
function estallar(x, y) {
    const c = COLORES[Math.random() * COLORES.length | 0], n = W < 600 ? 55 : 85, fuerza = azar(2.4, 4.6), aro = Math.random() < .3;
    for (let i = 0; i < n; i++) { const a = azar(0, 6.283), v = aro ? fuerza : fuerza * Math.sqrt(Math.random()); chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, k: azar(.009, .017), c: Math.random() < .2 ? '#fff' : c }); }
}
let previo = 0;
function dibujar(ms) {
    const t = ms / 1000, dt = Math.min(3, (ms - previo) / 16.7); previo = ms;
    gE.clearRect(0, 0, W, H);
    gE.fillStyle = '#fff6e0';
    for (const e of estrellas) { gE.globalAlpha = .35 + .6 * Math.abs(Math.sin(t * e.v * .6 + e.f)); gE.beginPath(); gE.arc(e.x * W, e.y * H, e.r, 0, 6.283); gE.fill(); }
    gE.fillStyle = '#ffd27a';
    for (const p of polvo) { const y = ((p.y - p.v * t) % 1 + 1) % 1; gE.globalAlpha = .3 + .55 * Math.abs(Math.sin(t + p.f)); gE.beginPath(); gE.arc((p.x + Math.sin(t * .4 + p.f) * .015) * W, y * H, p.r, 0, 6.283); gE.fill(); }

    gF.clearRect(0, 0, W, H);
    if (fuegos && t > proximo && !calmo) { proximo = t + azar(.5, 1.1) / fuegos; cohetes.push({ x: azar(.1, .9) * W, y: H, fin: azar(.1, .42) * H, v: azar(9, 13) * H / 800 }); }
    gF.globalAlpha = 1; gF.fillStyle = '#ffe7ad';
    cohetes = cohetes.filter(c => { c.y -= c.v * dt; gF.fillRect(c.x - 1, c.y, 2, 14); if (c.y > c.fin) return true; estallar(c.x, c.y); return false; });
    for (const p of chispas) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .984 ** dt; p.vy = p.vy * .984 ** dt + .03 * dt; p.l -= p.k * dt; if (p.l > 0) { gF.globalAlpha = p.l; gF.fillStyle = p.c; gF.fillRect(p.x - 1.4, p.y - 1.4, 2.8, 2.8); } }
    chispas = chispas.filter(p => p.l > 0);
    for (const h of amor) { h.y -= h.v * dt; gF.globalAlpha = Math.max(0, Math.min(.8, h.y / H * 1.3 - .15)); gF.fillStyle = h.c; corazon(gF, h.x + Math.sin(t * 1.4 + h.f) * 18, h.y, h.s); }
    amor = amor.filter(h => h.y > 0);
    gF.globalAlpha = 1;
    if (!document.hidden) requestAnimationFrame(dibujar);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(dibujar); });
requestAnimationFrame(dibujar);
setInterval(() => { if (!document.hidden && amor.length < 6) corazones(2); }, 2600);
