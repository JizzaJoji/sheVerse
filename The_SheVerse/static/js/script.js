/**
 * ── DATA SOURCE (The "State") ──
 */
const womenData = [
    // RIGHTS
    { cat: 'rights', name: 'Savitribai Phule', bio: 'India’s first female teacher who started the first school for girls in 1848.', read: '6 min', tag: 'Pioneer' },
    { cat: 'rights', name: 'Malala Yousafzai', bio: 'Youngest Nobel laureate who survived an assassination attempt to fight for girls education.', read: '5 min', tag: 'Courageous' },
    { cat: 'rights', name: 'Rosa Parks', bio: 'The "First Lady of Civil Rights" who sparked a revolution by refusing to move on a bus.', read: '7 min', tag: 'Justice' },
    { cat: 'rights', name: 'Gloria Steinem', bio: 'A central figure in the feminist movement, advocating for reproductive and workplace rights.', read: '6 min', tag: 'Activist' },
    { cat: 'rights', name: 'Emmeline Pankhurst', bio: 'Led the British suffragette movement, helping women win the right to vote through militant action.', read: '8 min', tag: 'Suffragette' },

    // INNOVATION
    { cat: 'innovation', name: 'Ada Lovelace', bio: 'A mathematician who wrote the first algorithm intended for a machine in the 1840s.', read: '5 min', tag: 'Programmer' },
    { cat: 'innovation', name: 'Katherine Johnson', bio: 'Calculated the trajectories for NASA’s first space missions, including the moon landing.', read: '6 min', tag: 'Genius' },
    { cat: 'innovation', name: 'Marie Curie', bio: 'The only person to win Nobel Prizes in two different sciences (Physics and Chemistry).', read: '7 min', tag: 'Scientist' },
    { cat: 'innovation', name: 'Grace Hopper', bio: 'Invented the first compiler and helped develop COBOL, bringing coding closer to human language.', read: '5 min', tag: 'Inventor' },
    { cat: 'innovation', name: 'Hedy Lamarr', bio: 'Hollywood star who co-invented the frequency-hopping technology that made Wi-Fi possible.', read: '6 min', tag: 'Visionary' },

    // ARTS
    { cat: 'arts', name: 'Frida Kahlo', bio: 'Mexican painter known for her uncompromising and brilliant self-portraits exploring identity.', read: '4 min', tag: 'Painter' },
    { cat: 'arts', name: 'Maya Angelou', bio: 'Iconic poet and memoirist whose words became a sanctuary for the civil rights movement.', read: '6 min', tag: 'Poet' },
    { cat: 'arts', name: 'Yayoi Kusama', bio: 'Contemporary artist whose "Infinity Rooms" and polka dots explore themes of self-obliteration.', read: '5 min', tag: 'Sculptor' },
    { cat: 'arts', name: 'Toni Morrison', bio: 'The first African American woman to win the Nobel Prize in Literature for her powerful prose.', read: '8 min', tag: 'Author' },
    { cat: 'arts', name: 'Zaha Hadid', bio: 'The "Queen of the Curve," she was the first woman to receive the Pritzker Architecture Prize.', read: '6 min', tag: 'Architect' },

    // LOCAL HEROES
    { cat: 'local', name: 'Sindhutai Sapkal', bio: 'Known as the "Mother of Orphans," she dedicated her life to raising over 1,000 children.', read: '7 min', tag: 'Nurturer' },
    { cat: 'local', name: 'Wangari Maathai', bio: 'Founded the Green Belt Movement in Kenya, combining environmental conservation with women’s rights.', read: '6 min', tag: 'Ecologist' },
    { cat: 'local', name: 'Septima Clark', bio: 'A teacher who developed the "Citizenship Schools" that helped thousands of Black citizens vote.', read: '5 min', tag: 'Teacher' },
    { cat: 'local', name: 'Dr. Rani Bang', bio: 'Transformed rural healthcare in India, focusing on maternal and infant mortality in tribal areas.', read: '7 min', tag: 'Healer' },
    { cat: 'local', name: 'Lois Gibbs', bio: 'A housewife turned activist who fought for the cleanup of toxic waste in her neighborhood.', read: '6 min', tag: 'Resilient' }
];

/**
 * ── THEME LOGIC ──
 */
function toggleTheme() {
    const root = document.documentElement;
    const btn = document.getElementById('theme-btn');
    
    // Check if we are currently in light mode
    if (root.dataset.theme === 'light') {
        delete root.dataset.theme; // Revert to Dark
        btn.textContent = '☀️';
    } else {
        root.dataset.theme = 'light'; 
        btn.textContent = '🌙';
    }
}

/**
 * ── CARD & MODAL LOGIC ──
 */
const renderGrid = (filter = 'all') => {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;
    
    grid.innerHTML = ''; // Clear existing cards

    const filteredData = filter === 'all' 
        ? womenData 
        : womenData.filter(w => w.cat === filter);

    filteredData.forEach((woman, index) => {
        const card = document.createElement('div');
        card.className = 'blog-card'; 
        
        // Staggered entrance animation
        setTimeout(() => card.classList.add('visible'), index * 60);
        
        card.innerHTML = `
            <div class="card-bar"></div>
            <div class="card-category">${woman.cat}</div>
            <h3>${woman.name}</h3>
            <p>${woman.bio}</p>
            <div class="card-footer">
                <div class="card-meta"><span>${woman.read} read</span><span>${woman.tag}</span></div>
                <div class="card-read" onclick="openCard('${woman.name.replace(/'/g, "\\'")}', '${woman.bio.replace(/'/g, "\\'")}')">Read more</div>
            </div>
        `;
        grid.appendChild(card);
    });
};

function openCard(title, text) {
    const card = document.getElementById('storyCard');
    document.getElementById('cardTitle').innerText = title;
    document.getElementById('cardText').innerText = text;
    card.style.display = 'flex';
}

function closeCard() {
    document.getElementById('storyCard').style.display = 'none';
}

/**
 * ── FILTER LOGIC ──
 */
function filterCards(cat, btnElement) {
    // 1. Update active button UI
    document.querySelectorAll('.pill, .btn').forEach(b => b.classList.remove('active'));
    if(btnElement) btnElement.classList.add('active');

    // 2. Re-render the grid based on category
    renderGrid(cat);

    // 3. Optional: If you also have star elements on the page
    document.querySelectorAll('.star').forEach(s => {
        const isMatch = cat === 'all' || s.classList.contains(cat);
        s.classList.toggle('hidden', !isMatch);
        s.classList.toggle('dimmed', !isMatch);
    });
}

/**
 * ── CONTACT FORM ──
 */
const contactForm = document.getElementById("contactForm");
if(contactForm){
    contactForm.addEventListener("submit", function(e){
        e.preventDefault();
        const name = document.getElementById("name").value;
        const email = document.getElementById("email").value;
        const message = document.getElementById("message").value;
        const formMsg = document.getElementById("formMessage");

        if(!name || !email || !message){
            formMsg.innerText = "All fields are required!";
            formMsg.style.color = "#ff6b6b";
        } else {
            formMsg.innerText = "Message sent to the universe! ✨";
            formMsg.style.color = "lightgreen";
            contactForm.reset();
        }
    });
}

/**
 * ── INITIALIZATION ──
 */
document.addEventListener('DOMContentLoaded', () => {
    // Load the initial grid
    renderGrid();
    
    // Particles initialization
    const particleContainer = document.getElementById('particles');
    if (particleContainer) {
        for (let i = 0; i < 24; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            const size = Math.random() * 3 + 1;
            p.style.cssText = `
                width: ${size}px; 
                height: ${size}px; 
                left: ${Math.random() * 100}%; 
                animation-duration: ${Math.random() * 18 + 10}s;
                opacity: ${Math.random()};
            `;
            particleContainer.appendChild(p);
        }
    }
});


