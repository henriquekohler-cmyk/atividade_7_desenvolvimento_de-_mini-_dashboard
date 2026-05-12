/**
 * MUSICDASH - Lógica de Negócio e Renderização
 */

const GENRE_COLORS = {
    'Pop': '#e91e63',
    'Rock': '#f44336',
    'Indie': '#9c27b0',
    'Eletrônica': '#2196f3'
};

// 1. Banco de Dados com Hits Mundiais
const INITIAL_SONGS = [
    { title: "As It Was", artist: "Harry Styles", genre: "Pop", duration: 2.4, plays: 2800000 },
    { title: "Starboy", artist: "The Weeknd", genre: "Pop", duration: 3.5, plays: 2500000 },
    { title: "Believer", artist: "Imagine Dragons", genre: "Rock", duration: 3.4, plays: 2200000 },
    { title: "Do I Wanna Know?", artist: "Arctic Monkeys", genre: "Indie", duration: 4.5, plays: 1500000 },
    { title: "Titanium", artist: "David Guetta", genre: "Eletrônica", duration: 4.1, plays: 1200000 },
    { title: "Blinding Lights", artist: "The Weeknd", genre: "Pop", duration: 3.3, plays: 3000000 },
    { title: "Wake Me Up", artist: "Avicii", genre: "Eletrônica", duration: 4.1, plays: 1900000 },
    { title: "Sweater Weather", artist: "The Neighbourhood", genre: "Indie", duration: 4.0, plays: 1700000 }
];

let database = JSON.parse(localStorage.getItem('music_dashboard_db')) || INITIAL_SONGS;
let myChart = null;

/**
 * Renderização dos Cards
 */
function render(data) {
    const grid = document.getElementById('dashboard-grid');
    grid.innerHTML = "";

    // Loop for (requisito técnico)
    for (let i = 0; i < data.length; i++) {
        const music = data[i];
        const color = GENRE_COLORS[music.genre] || '#555';

        const card = document.createElement('div');
        card.className = 'music-card';
        card.innerHTML = `
            <span class="genre-tag" style="background:${color}">${music.genre}</span>
            <h4 style="margin:12px 0 5px 0">${music.title}</h4>
            <p style="color:#B3B3B3; font-size:0.85rem; margin:0">${music.artist}</p>
            <div style="margin-top:15px; font-size:0.8rem; display:flex; justify-content:space-between">
                <span><i class="fas fa-play"></i> ${music.plays.toLocaleString()}</span>
                <span>${music.duration}m</span>
            </div>
        `;
        grid.appendChild(card);
    }
    
    updateStats(data);
    updateChart(data);
}

/**
 * Cálculos e Gráfico
 */
function updateStats(data) {
    let totalMinutes = 0;
    for (let i = 0; i < data.length; i++) {
        totalMinutes += parseFloat(data[i].duration);
    }
    document.getElementById('total-songs').innerText = data.length;
    document.getElementById('total-duration').innerText = totalMinutes.toFixed(1);
}

function updateChart(data) {
    const ctx = document.getElementById('playsChart').getContext('2d');
    const sorted = [...data].sort((a, b) => b.plays - a.plays).slice(0, 5);

    if (myChart) myChart.destroy();

    myChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sorted.map(m => m.title),
            datasets: [{
                label: 'Visualizações',
                data: sorted.map(m => m.plays),
                backgroundColor: '#1DB954',
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { grid: { color: '#333' }, ticks: { color: '#B3B3B3' } },
                x: { ticks: { color: '#B3B3B3' } }
            }
        }
    });
}

// Filtro por Artista (Busca em tempo real)
document.getElementById('search-artist').addEventListener('input', (e) => {
    const termo = e.target.value.toLowerCase();
    const filtrados = database.filter(m => 
        m.artist.toLowerCase().includes(termo) || 
        m.title.toLowerCase().includes(termo)
    );
    renderDashboard(filtrados); // Nome da sua função de renderizar
});

// Localiza o campo de busca que você adicionou no formulário
const searchInput = document.querySelector('input[placeholder="Buscar artista..."]');

searchInput.addEventListener('input', (e) => {
    const termoBusca = e.target.value.toLowerCase();

    // Filtra o banco de dados comparando com Artista ou Título
    const resultados = database.filter(musica => {
        return musica.artist.toLowerCase().includes(termoBusca) || 
               musica.title.toLowerCase().includes(termoBusca);
    });

    // Reutiliza sua função de renderizar para atualizar a tela
    renderDashboard(resultados); 
});

// Eventos
document.getElementById('filter-genre').addEventListener('change', (e) => {
    const val = e.target.value;
    const filtered = val === 'all' ? database : database.filter(m => m.genre === val);
    render(filtered);
});

document.getElementById('music-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const newSong = {
        title: document.getElementById('title').value,
        artist: document.getElementById('artist').value,
        genre: document.getElementById('genre').value,
        duration: document.getElementById('duration').value,
        plays: parseInt(document.getElementById('plays').value)
    };
    database.push(newSong);
    localStorage.setItem('music_dashboard_db', JSON.stringify(database));
    render(database);
    e.target.reset();
});

// Start
render(database);