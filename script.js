let cid = null;
const $ = x => document.getElementById(x);

async function ld() {
  const r = await fetch('/api/photos');
  const p = await r.json();
  const g = $('gd');
  if (!p.length) { g.innerHTML = '<div class="emp">[ EMPTY ]</div>'; return }
  g.innerHTML = p.map(x => `<div class="card" onclick="dt('${x.id}')"><img src="/u/${x.stored}" loading="lazy"><p>${(x.size/1024).toFixed(0)}KB</p></div>`).join('');
}

function up() { $('u').classList.remove('hidden'); $('u').scrollIntoView({behavior:'smooth'}) }

$('uf').addEventListener('submit', async e => {
  e.preventDefault();
  const fd = new FormData();
  fd.append('f', $('f').files[0]);
  await fetch('/api/upload', {method:'POST',body:fd});
  $('f').value=''; $('fn').textContent='SELECT_FILE'; $('u').classList.add('hidden');
  ld();
});

async function dt(id) {
  cid = id;
  const r = await fetch(`/api/photo/${id}`); // used for stored filename
  const p = await r.json();
  $('g').classList.add('hidden'); $('u').classList.add('hidden'); $('d').classList.remove('hidden');
  $('di').src = `/u/${p.stored}`; $('dlb').href = `/api/dl/${id}`;
}

function gal() { $('d').classList.add('hidden'); $('g').classList.remove('hidden'); cid = null }

async function del() {
  if (!confirm('DELETE?')) return;
  await fetch(`/api/photo/${cid}`, {method:'DELETE'});
  gal(); ld();
}

ld();
