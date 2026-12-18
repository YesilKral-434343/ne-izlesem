import './style.css';
import { createIcons, Search, X, Play, Info, Star, ArrowUpRight, Bookmark, BookmarkCheck } from 'lucide';
createIcons({ icons: { Search, X, Play, Info, Star, ArrowUpRight, Bookmark, BookmarkCheck } });

const IMG = 'https://image.tmdb.org/t/p/';
const state = { hero: null, movies: [], tv: [], animation: [], search: [], genre: 'all', list: loadList() };
const $ = (s) => document.querySelector(s);
const escapeHtml = (s='') => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function loadList(){ try{return JSON.parse(localStorage.getItem('yesilfilms-list')||'[]')}catch{return []} }
function saveList(){localStorage.setItem('yesilfilms-list',JSON.stringify(state.list));$('#list-count').textContent=state.list.length}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),1800)}
async function api(path, params={}) {
  const query = new URLSearchParams(params).toString();
  const response = await fetch(`/api/${path}${query ? `?${query}` : ''}`);
  const data = await response.json();
  if(!response.ok) throw new Error(data.error || 'İstek başarısız.');
  return data;
}
function card(item, type='movie'){
  const title=item.title||item.name||'İsimsiz';
  const mediaType=item.media_type||type;
  const year=(item.release_date||item.first_air_date||'').slice(0,4);
  const poster=item.poster_path?IMG+'w500'+item.poster_path:'';
  const saved=state.list.some(x=>x.id===item.id && x.media_type===(item.media_type||type));
  return `<article class="movie-card" data-detail="${item.id}" data-type="${item.media_type||type}">
    <div class="poster-wrap">${poster?`<img loading="lazy" src="${poster}" alt="${escapeHtml(title)} afişi">`:'<div class="empty-state">Afiş yok</div>'}
      <span class="score">★ ${Number(item.vote_average||0).toFixed(1)}</span>
      <button class="save-btn ${saved?'saved':''}" data-save="${item.id}" data-type="${item.media_type||type}" aria-label="Listeme ekle"><i data-lucide="${saved?'bookmark-check':'bookmark'}"></i></button>
    </div><div class="card-info"><h3 class="card-title">${escapeHtml(title)}</h3><div class="card-sub"><span>${mediaType==='tv'?'Dizi':'Film'}</span><span>${year||'—'}</span></div></div></article>`;
}
function renderGrid(target, items, type){$(target).innerHTML=items.length?items.map(x=>card(x,type)).join(''):'<p class="empty-state">Burada henüz içerik yok.</p>';createIcons({icons:{Bookmark,BookmarkCheck}})}
function filteredMovies(){return state.genre==='all'?state.movies:state.movies.filter(x=>(x.genre_ids||[]).includes(Number(state.genre)))}
function renderAll(){renderGrid('#movie-grid',filteredMovies(),'movie');renderGrid('#tv-grid',state.tv,'tv');renderGrid('#animation-grid',state.animation,'movie');renderGrid('#my-list-grid',state.list,'movie');saveList()}
async function init(){
  try{
    const [movies,tv,animation]=await Promise.all([
      api('movie/popular',{language:'tr-TR',page:1}),
      api('tv/popular',{language:'tr-TR',page:1}),
      Promise.all([354912,150540,862,12,269149].map(id=>api(`movie/${id}`,{language:'tr-TR'})))
    ]);
    state.movies=movies.results||[];state.tv=tv.results||[];
    state.animation=animation.map(x=>({...x,media_type:'movie'}));
    const featured=state.movies.find(x=>x.backdrop_path)||state.movies[0];
    if(featured){state.hero=featured;$('#hero').style.backgroundImage=`url("${IMG}original${featured.backdrop_path||featured.poster_path}")`;$('#hero-rating').textContent=Number(featured.vote_average||0).toFixed(1);$('#hero-year').textContent=(featured.release_date||'').slice(0,4);$('#hero-type').textContent='Öne çıkan film';}
    renderAll();
  }catch(err){
    const message=escapeHtml(err.message);
    ['#movie-grid','#tv-grid'].forEach(s=>$(s).innerHTML=`<p class="empty-state">${message}<br><br>Kurulum için README dosyasındaki TMDB adımlarını tamamlayın.</p>`);
  }
}

async function showDetail(id,type){
  try{
    const item=await api(`${type}/${id}`,{
      language:'tr-TR',
      append_to_response:'credits,videos,watch/providers'
    });

    const title=item.title||item.name;
    const backdrop=item.backdrop_path
      ? IMG+'original'+item.backdrop_path
      : '';

    const genres=(item.genres||[])
      .map(g=>`<span>${escapeHtml(g.name)}</span>`).join('');

    const cast=(item.credits?.cast||[])
      .slice(0,5).map(x=>escapeHtml(x.name)).join(', ');

    const saved=state.list.some(
      x=>x.id===item.id&&x.media_type===type
    );

    // Resmî YouTube fragmanını bul
    const videos=item.videos?.results||[];
    const trailer=videos.find(v=>
      v.site==='YouTube' &&
      v.type==='Trailer' &&
      v.official
    ) || videos.find(v=>
      v.site==='YouTube' && v.type==='Trailer'
    );

    // Türkiye'deki yasal izleme seçeneklerini bul
    const providers=item['watch/providers']?.results?.TR;
    const services=[
      ...(providers?.flatrate||[]),
      ...(providers?.rent||[]),
      ...(providers?.buy||[])
    ];

    const uniqueServices=[
      ...new Map(services.map(p=>[p.provider_id,p])).values()
    ];

    const trailerHTML=trailer
      ? `<section class="trailer-section">
          <h3>🎬 Fragman</h3>
          <div class="trailer-frame">
            <iframe
              src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailer.key)}"
              title="${escapeHtml(title)} fragmanı"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowfullscreen
              loading="lazy">
            </iframe>
          </div>
        </section>`
      : `<section class="trailer-section">
          <h3>🎬 Fragman</h3>
          <p class="muted">Bu film için fragman bulunamadı.</p>
        </section>`;

    const servicesHTML=uniqueServices.length
      ? `<section class="watch-section">
          <h3>Yasal izleme platformları</h3>
          <div class="watch-links">
            ${uniqueServices.map(p=>
              `<span class="watch-provider">${escapeHtml(p.provider_name)}</span>`
            ).join('')}
          </div>
          <a href="${escapeHtml(providers.link)}"
             target="_blank"
             rel="noopener noreferrer"
             class="watch-more">
             İzleme seçeneklerini gör <i data-lucide="arrow-up-right"></i>
          </a>
        </section>`
      : `<section class="watch-section">
          <h3>Yasal izleme platformları</h3>
          <p class="muted">Türkiye için izleme seçeneği bulunamadı.</p>
        </section>`;

    $('#modal-content').innerHTML=`
      <div class="detail-hero"
           style="background-image:url('${backdrop}')">
        <div class="detail-info">
          <div class="eyebrow">
            ${type==='tv'?'DİZİ':'FİLM'} ·
            ★ ${Number(item.vote_average||0).toFixed(1)}
          </div>
          <h2>${escapeHtml(title)}</h2>
          <div class="detail-tags">
            ${genres}
            <span>${(item.release_date||item.first_air_date||'').slice(0,4)}</span>
          </div>
          <p>${escapeHtml(item.overview||'Bu içerik için henüz açıklama bulunmuyor.')}</p>
          <button class="primary-btn" id="detail-save">
            ${saved?'Listemden çıkar':'Listeme ekle'}
          </button>
        </div>
      </div>

      <div class="detail-body">
        <p class="muted">
          ${type==='tv'?'Sezon sayısı':'Süre'}:
          ${type==='tv'?(item.number_of_seasons||'—')+' sezon':(item.runtime||'—')+' dakika'}
        </p>
        <p class="muted">Oyuncular: ${cast||'Bilgi bulunamadı'}</p>
        ${trailerHTML}
        ${servicesHTML}
      </div>
    `;

    createIcons({icons:{ArrowUpRight}});

    $('#modal').classList.add('open');
    $('#modal').setAttribute('aria-hidden','false');

    $('#detail-save').onclick=()=>{
      toggleSave(item,type);
      $('#detail-save').textContent=
        state.list.some(x=>x.id===item.id&&x.media_type===type)
        ? 'Listemden çıkar'
        : 'Listeme ekle';
    };

  }catch(e){
    toast(e.message);
  }
}


function toggleSave(item,type){
  const media=item.media_type||type;
  const exists=state.list.some(x=>x.id===item.id&&x.media_type===media);

  if(exists){
    state.list=state.list.filter(x=>!(x.id===item.id&&x.media_type===media));
    toast('Listeden çıkarıldı.');
  }else{
    state.list.unshift({...item,media_type:media});
    toast('Listene eklendi! 💚');
  }

  saveList();
  renderAll();

  if(!exists){
    const btn=document.querySelector(
      `.save-btn[data-save="${item.id}"][data-type="${media}"]`
    );

    if(btn){
      btn.classList.remove('favorite-burst');
      void btn.offsetWidth;
      btn.classList.add('favorite-burst');
      setTimeout(()=>btn.classList.remove('favorite-burst'),700);
    }
  }
}

document.addEventListener('click',e=>{
  const save=e.target.closest('[data-save]');
  if(save){e.stopPropagation();const id=Number(save.dataset.save),type=save.dataset.type;const item=[...state.movies,...state.tv,...state.animation,...state.search,...state.list].find(x=>x.id===id);if(item)toggleSave(item,type);return}
  const movie=e.target.closest('[data-detail]');
  if(movie){showDetail(Number(movie.dataset.detail),movie.dataset.type);return}
  const load=e.target.closest('[data-load]');
  if(load){const type=load.dataset.load;toast(type==='tv'?'Popüler diziler listeleniyor':'Popüler filmler listeleniyor')}
});
$('#movie-filters').addEventListener('click',e=>{const b=e.target.closest('[data-genre]');if(!b)return;document.querySelectorAll('.chip').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');state.genre=b.dataset.genre;renderGrid('#movie-grid',filteredMovies(),'movie')});
$('#search-toggle').onclick=()=>{$('#search-panel').scrollIntoView({behavior:'smooth'});$('#search-input').focus()};
$('#search-clear').onclick=()=>{$('#search-input').value='';$('#search-results').innerHTML=''};
let searchTimer;
$('#search-input').addEventListener('input',e=>{clearTimeout(searchTimer);const q=e.target.value.trim();if(q.length<2){$('#search-results').innerHTML='';return}searchTimer=setTimeout(async()=>{try{const d=await api('search/multi',{query:q,language:'tr-TR',include_adult:false});state.search=(d.results||[]).filter(x=>['movie','tv'].includes(x.media_type));renderGrid('#search-results',state.search,'movie')}catch(err){$('#search-results').innerHTML=`<p class="empty-state">${escapeHtml(err.message)}</p>`}},350)});
$('#modal-close').onclick=()=>{$('#modal').classList.remove('open');$('#modal').setAttribute('aria-hidden','true')};
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))$('#modal-close').click()});
function pickRandom(){
  const pool = [
    ...state.movies.map(x=>({...x,media_type:'movie'})),
    ...state.tv.map(x=>({...x,media_type:'tv'}))
  ];
  if(!pool.length){toast('İçerikler henüz yüklenmedi. Biraz sonra tekrar dene.');return}
  const chosen = pool[Math.floor(Math.random()*pool.length)];
  showDetail(chosen.id, chosen.media_type);
}

  

$('#discover-close').onclick=()=>{
  $('#discover-overlay').classList.remove('open');
};

$('#random-pick').onclick=()=>{
  const overlay=$('#discover-overlay');
  const track=$('#discover-track');
  const selected=$('#discover-selected');
  const movies=state.movies||[];

  if(!movies.length){
    toast('Filmler henüz yüklenmedi.');
    return;
  }

  overlay.classList.add('open');
  track.innerHTML=movies.map(x=>card(x,'movie')).join('');
  track.innerHTML+=track.innerHTML;
  track.style.animationPlayState='running';

  clearTimeout(overlay._timer);

  const previous=overlay.dataset.lastMovieId;
  const available=movies.filter(x=>String(x.id)!==previous);
  const pool=available.length?available:movies;
  const chosen=pool[Math.floor(Math.random()*pool.length)];

  
  overlay._timer=setTimeout(()=>{
    track.style.animationPlayState='paused';

    overlay.dataset.lastMovieId=String(chosen.id);

    selected.innerHTML=`
      <h3>${chosen.title||chosen.name}</h3>
      <p>${chosen.overview||'Bu film için açıklama bulunmuyor.'}</p>
    `;
  },6000);

  track.onclick=e=>{
    const item=e.target.closest('.movie-card');
    if(!item)return;

    const movie=movies.find(x=>String(x.id)===String(item.dataset.detail));

    if(movie){
      selected.innerHTML=`
        <h3>${movie.title||movie.name}</h3>
        <p>${movie.overview||'Bu film için açıklama bulunmuyor.'}</p>
      `;
    }
  };


  track.onclick=e=>{
    const item=e.target.closest('.movie-card');
    if(!item)return;

    const movie=movies.find(x=>String(x.id)===String(item.dataset.detail));
    if(movie){
      selected.innerHTML=`
        <h3>${movie.title||movie.name}</h3>
        <p>${movie.overview||'Bu film için açıklama bulunmuyor.'}</p>
      `;
    }
  };

  $('#discover-close').onclick=()=>{
    overlay.classList.remove('open');
    clearTimeout(overlay._timer);
  };
};
  
  
  
    
      
        
        
      
        
        
        
        
      
    
  

$('#hero-more').onclick=()=>state.hero&&showDetail(state.hero.id,'movie');
init();
