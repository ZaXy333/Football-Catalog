let actualLoc = '';
let currentEditId = null;

let cachedData = [];
let cachedHeaders = [];
let cachedKeys = [];
let cachedNextTab = null;

let currentSortKey = null;
let currentSortOrder = 'asc';

let currentPage = 1;
const rowsPerPage = 20; // Ograniczenie do 20 na stronę
let currentFilteredList = [];

const filterConfig = {
    zawodnicy: [
        { key: 'narodowosc', label: 'Narodowość' },
        { key: 'pozycja', label: 'Pozycja' },
        { key: 'klub.nazwa', label: 'Klub' }
    ],
    ligi: [
        { key: 'kraj', label: 'Kraj' }
    ],
    kluby: [
        { key: 'liga.nazwa', label: 'Liga' },
        { key: 'liga.kraj', label: 'Kraj' }
    ]
};
async function loadTab(tab, filterId = null){
    actualLoc = tab;
    currentSortKey = null;
    currentSortOrder = 'asc';
    currentPage = 1;

    const cont = document.querySelector('.content');

    if(!filterId) {
        document.querySelectorAll('.nav > button').forEach(btn => btn.classList.remove('active'));
        const actBtn = document.getElementById('nav-' + tab);
        if (actBtn) actBtn.classList.add('active');
    }

    let backButtonHtml = '';

    try {
        let url = `/api/${tab}`;

        // --- filtrowanie ---
        if (filterId) {
            if (tab === 'kluby') {
                url = `/api/kluby/liga/${filterId}`;
                backButtonHtml += `<button class="btn-back" onclick="loadTab('ligi')">← Wróć do Lig</button>`;
                backButtonHtml += `<button class="btn-back" onclick="loadTab('kluby')">Pokaż wszystkie kluby</button>`;
            }
            else if (tab === 'zawodnicy') {
                url = `/api/zawodnicy/klub/${filterId}`;
                backButtonHtml += `<button class="btn-back" onclick="loadTab('kluby')">← Wróć do Klubów</button>`;
                backButtonHtml += `<button class="btn-back" onclick="loadTab('zawodnicy')">Pokaż wszystkich zawodników</button>`;
            }
        }

        const response = await fetch(url);
        const data = await response.json();

        cachedData = data;
        currentFilteredList = data;

        if(tab === 'ligi'){
            cachedHeaders = ['Nazwa', 'Kraj'];
            cachedKeys = ['nazwa', 'kraj'];
            cachedNextTab = 'kluby';
        }

        else if(tab === 'kluby'){
            cachedHeaders = ['Nazwa', 'Liga', 'Kraj', 'Rok', 'Stadion' ];
            cachedKeys = ['nazwa', 'liga.nazwa', 'liga.kraj', 'rokZalozenia', 'stadion'];
            cachedNextTab = 'zawodnicy';
        }

        else if(tab === 'zawodnicy'){
            cachedHeaders = ['Imię', 'Nazwisko', 'Klub', 'Narodowość', 'Pozycja', 'Wartość'];
            cachedKeys = ['imie', 'nazwisko', 'klub.nazwa', 'narodowosc', 'pozycja', 'wartosc'];
            cachedNextTab = null;
        }

        const filtersHtml = generateFilters(tab, data);
        let actionButtonsHtml = '';

        if (filtersHtml !== '') {
            actionButtonsHtml = `
                <div class="filter-actions">
                    <button class="btn-toggle-filters" onclick="toggleFilters()">Pokaż/Ukryj filtry</button>
                    <button class="btn-reset" onclick="resetView()">Resetuj widok</button>
                </div>
            `;
        }

        cont.innerHTML = `
            <h2>Lista: ${tab.toUpperCase()} ${filterId ? '(Filtrowana)' : ''}</h2>
            
            ${backButtonHtml}

            <div class="search-container">
                <input type="text" id="searchInput" class="search-input" onkeyup="searchTable()" placeholder="Szukaj (np. Hiszpania, Real)...">
            </div>
            
            ${actionButtonsHtml}

            <div id="filters-container" class="filters-wrapper" style="display: none;">
                ${filtersHtml}
            </div>
            
            <div id="table-wrapper"></div>

            <div class="button-container">
                <button onclick="openModal()" class="btn-form">+ Dodaj nowy</button>
            </div>
        `;

        renderTable();

    } catch (error) {
        console.error(error);
        cont.innerHTML = `<div class="error">Błąd pobierania danych: ${error}</div>`;
    }
}

function renderTable() {
    const wrapper = document.getElementById('table-wrapper');
    if (!wrapper) return;

    if (currentFilteredList.length === 0 ) {
        wrapper.innerHTML = '<p class="error">Brak danych spełniających kryteria.</p>';
        return;
    }

    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    const pageData = currentFilteredList.slice(startIndex,endIndex);

    const tableHtml = generateTab(cachedHeaders, pageData, cachedKeys, cachedNextTab);

    const totalPages = Math.ceil(currentFilteredList.length / rowsPerPage);

    const prevDisabled = currentPage === 1 ? 'disabled' : '';
    const nextDisabled = currentPage === totalPages ? 'disabled' : '';

    let paginationHtml = '';
    if (totalPages > 1) {
        paginationHtml = `
            <div class="pagination-container">
                <button class="btn-page" onclick="changePage(-1)" ${prevDisabled}>← Poprzednia</button>
                <span class="page-info">Strona ${currentPage} z ${totalPages}</span>
                <button class="btn-page" onclick="changePage(1)" ${nextDisabled}>Następna →</button>
            </div>
        `;
    }

    wrapper.innerHTML = tableHtml + paginationHtml;
}

function changePage(direction) {
    currentPage += direction;
    renderTable();
    document.getElementById('table-wrapper').scrollIntoView({ behavior: 'smooth' });
}

function loadValue(obj, path) {
    return path.split('.').reduce((o, key) => (o && o[key] !== undefined) ? o[key] : '', obj);
}

function generateTab(headers, data, keys, nextTab=null){
    
    if (data.length === 0) {
        return '<p class="error">Brak danych w bazie.</p>';
    }

    let headersHTML = headers.map((n, index) => {
        const key = keys[index];

        let icon = '↕';
        let activeClass = '';

        if (currentSortKey === key ) {
            icon = (currentSortOrder === 'asc') ? '▲' : '▼';
            activeClass = 'sort-active';
        }

        return `<th onclick="sortData('${key}')">
                    ${n} <span class="sort-icon ${activeClass}">${icon}</span>
                </th>`;
    }).join('');

    let lines = data.map(obj => {
        let tds = keys.map((key, index) => {
            let val = loadValue(obj, key);

            if (key === 'wartosc') {
                val = formatCurrency(val);
            }

            // jeśli index 0 to robimy link
            if (index === 0 && nextTab) {
                return `<td><span class="clickable-name" onclick="loadTab('${nextTab}', ${obj.id})">${val}</span></td>`;
            } else {
                return `<td>${val}</td>`;
            }
        }).join('');

        return `<tr>
                    ${tds}
                    <td>
                        <button class="action-btn btn-edit" onclick="editRow(${obj.id})">Edytuj</button>
                        <button class="action-btn btn-delete" onclick="deleteRow(${obj.id})">Usuń</button>
                    </td>
                </tr>`;
    }).join('');

    return `
        <table>
            <thead>
                <tr>${headersHTML}<th>Akcja</th></tr>
            </thead>
            <tbody>
                ${lines}
            </tbody>
        </table>
    `;
}

async function openModal(isEdit = false){
    const modal = document.getElementById('modal-form');
    const container = document.getElementById('form-fields');
    const title = document.getElementById('modal-title');

    if (!isEdit) {
        currentEditId = null;
        title.innerHTML = `Dodaj: ${actualLoc.toUpperCase()}`;
    } else {
        title.innerHTML = `Edytuj: ${actualLoc.toUpperCase()}`;
    }

    container.innerHTML = "Ładowanie formularza...";
    modal.style.display = 'block'; // wyświetla okno

    let html = '';

    // liga
    if(actualLoc === 'ligi'){
        html+= generateInput('Nazwa Ligi', 'nazwa');
        html+= generateInput('Kraj', 'kraj');
    }

    // klub
    else if(actualLoc === 'kluby'){
        html+= generateInput('Nazwa Klubu', 'nazwa');
        html+= generateInput('Rok założenia', 'rokZalozenia', 'number');
        html+= generateInput('Stadion', 'stadion');

        // pobranie lig
        const ligi = await (await fetch('/api/ligi')).json();
        html+= generateSelect('Wybierz Ligę', 'idLigi', ligi);
    }

    // zawodnik
    else if(actualLoc === 'zawodnicy'){
        html+= generateInput('Imię', 'imie');
        html+= generateInput('Nazwisko', 'nazwisko');
        html+= generateInput('Narodowość', 'narodowosc');

        const pozycje = [
            {id: 'Bramkarz', nazwa: 'Bramkarz'},
            {id: 'Obrońca', nazwa: 'Obrońca'},
            {id: 'Pomocnik', nazwa: 'Pomocnik'},
            {id: 'Napastnik', nazwa: 'Napastnik'}
        ];
        html+= generateSelect('Pozycja', 'pozycja', pozycje);

        html+= `
            <div class="form-group">
                <label>Wartość (EUR)</label>
                <input type="number" name="wartosc" required oninput="updateMoneyHelper(this)">
                <div id="money-helper"></div>
            </div>`;

        const kluby = await (await fetch('/api/kluby')).json();
        html+= generateSelect('Wybierz Klub', 'idKlubu', kluby);
    }

    container.innerHTML = html;
}

function closeModal() {
    document.getElementById('modal-form').style.display = 'none';
}

function generateInput(label, name, type = 'text'){
    return `
        <div class="form-group">
            <label>${label}</label>
            <input type="${type}" name="${name}" required>
        </div>`;
}

function generateSelect(label, name, opcje) {
    let optionsHTML = opcje.map(o => `<option value="${o.id}">${o.nazwa}</option>`).join('');
    return `
        <div class="form-group">
            <label>${label}</label>
            <select name="${name}" required>
                ${optionsHTML}
            </select>
        </div>`;
}

async function saveRecord(event) {
    event.preventDefault() //nie przeładowuje strony

    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());

    //zawodnik obiekt klubu a nie id
    if (actualLoc === 'zawodnicy') {
        data.klub = {
            id: data.idKlubu
        };
        delete data.idKlubu;
    }

    //klub - rok to liczba na 100%
    if(actualLoc === 'kluby') {
        data.rokZalozenia = parseInt(data.rokZalozenia);

        data.liga = {
            id: data.idLigi
        };
        delete data.idLigi;
    }

    let method = 'POST';
    let url = `/api/${actualLoc}`;

    if (currentEditId) {
        method = 'PUT';
        url = `/api/${actualLoc}/${currentEditId}`;
    }

    try{
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            alert('Dodano pomyślnie!');
            closeModal();
            loadTab(actualLoc);
        }else{
            alert('Błąd zapisu!');
        }

    } catch (e) {
        console.error(e);
        alert('Błąd połączenia');
    }
}

async function deleteRow(id) {
    if(!confirm("Czy na pewno chcesz usunąć ten rekord?")) {
        return;
    }

    const url = `/api/${actualLoc}/${id}`;

    try {
        const response = await fetch(url, {
            method: 'DELETE' // Ważne: Metoda HTTP DELETE
        });

        if (response.ok) {
            alert("Usunięto pomyślnie!");
            loadTab(actualLoc);
        } else {
            alert("Błąd usuwania!");
        }
    } catch (error) {
        console.error(error);
        alert("Błąd połączenia z serwerem.");
    }
}

async function editRow(id) {
    currentEditId = id;
    await openModal(true);

    try {
        const response  =await fetch(`/api/${actualLoc}/${id}`);
        const data = await response.json();

        for (const [key, value] of Object.entries(data)) {
            if (key === 'klub' && value) {
                setInputValue('idKlubu', value.id);
            }
            else if (key === 'idLigi' && value ) {
                setInputValue('idLigi', value);
            }else{
                setInputValue(key, value);
            }

            if (key === 'wartosc') {
                const helper = document.getElementById('money-helper');
                if(helper) helper.innerText = "To jest: " + formatCurrency(value);
            }
        }

    }catch (e) {
        console.error(e);
        alert("Błąd pobierania danych do edycji");
        closeModal();
    }
}

function setInputValue(name, val) {
    const input = document.querySelector(`[name="${name}"]`);
    if(input) {
        input.value = val;
    }
}

function  generateFilters(tab, data) {
    const config = filterConfig[tab];
    if (!config || config.length === 0) return '';

    let html = '';

    config.forEach(filter => {
        const allValues = data.map(item => loadValue(item, filter.key));
        const uniqueValues = [...new Set(allValues)].filter(Boolean).sort();

        if(uniqueValues.length>0) {
            html+= `<div class="filter-group">`;
            html+= `<h4>${filter.label}</h4>`;
            html+= `<div class="filter-scroll-area">`;

            uniqueValues.forEach(val => {
                html+= `
                    <label class="filter-option">
                        <input type="checkbox" class="dynamic-filter" data-key="${filter.key}" value="${val}" onchange="searchTable()"> 
                        ${val}
                    </label>`;
            });
            html+= `</div>`;
            html+= `</div>`;
        }
    });
    return html;
}

function toggleFilters(){
    const container = document.getElementById('filters-container');
    if(container.style.display === 'none'){
        container.style.display = 'flex';
    } else {
        container.style.display = 'none';
    }
}
function searchTable() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const queryTerms = query.split(/\s+/).filter(term => term.length > 0);
    const checkboxes = document.querySelectorAll('.dynamic-filter:checked');

    const activeFilters = {};

    checkboxes.forEach(cb => {
        const key = cb.getAttribute('data-key');
        const val = cb.value;
        if (!activeFilters[key]) activeFilters[key] = [];
        activeFilters[key].push(val);
    });

    currentFilteredList = cachedData.filter(obj => {

        const fullRowText = cachedKeys
            .map(key => String(loadValue(obj, key)).toLowerCase())
            .join(' ');

        const matchesSearch = queryTerms.every(term => fullRowText.includes(term));

        const matchesFilters = Object.keys(activeFilters).every(filterKey => {
            const rowValue = String(loadValue(obj, filterKey));
            return activeFilters[filterKey].includes(rowValue);
        });

        return matchesSearch && matchesFilters;
    });
    currentPage = 1;
    renderTable();
}

function sortData(key) {
    if (currentSortKey === key) {
        currentSortOrder = (currentSortOrder === 'asc') ? 'desc' : 'asc';
    } else {
        currentSortKey = key;
        currentSortOrder = 'asc';
    }

    cachedData.sort((a, b) => {
        let valA = loadValue(a, key);
        let valB = loadValue(b, key);

        if (typeof valA === 'number' && typeof valB === 'number') {
            return (currentSortOrder === 'asc') ? valA - valB : valB - valA;
        }

        valA = String(valA).toLowerCase();
        valB = String(valB).toLowerCase();

        if (valA < valB) return (currentSortOrder === 'asc') ? -1 : 1;
        if (valA > valB) return (currentSortOrder === 'asc') ? 1 : -1;
        return 0;
    })

    searchTable();
}

function resetView(){
    loadTab(actualLoc);
}

function formatCurrency(value){
    if (!value && value !== 0) return '';
    const num = Number(value);

    if (num >= 1000000) {
        // mln
        return (num / 1000000).toFixed(2).replace('.', ',') + ' mln €';
    } else if (num >= 1000) {
        // tys
        return (num / 1000).toFixed(0) + ' tys. €';
    } else {
        return num + ' €';
    }
}

function updateMoneyHelper(input) {
    const val = input.value;
    const helper = document.getElementById('money-helper');
    if(val) {
        helper.innerHTML = "To jest: " + formatCurrency(val);
    } else {
        helper.innerHTML = "";
    }
}

async function loadDashboard(){
    actualLoc = 'dashboard';
    const cont = document.querySelector('.content');

    document.querySelectorAll('.nav > button').forEach(btn=> btn.classList.remove('active'));

    try{
        const response =  await fetch('/api/dashboard-stats');
        const data = await response.json();

        // POPRAWKA: Ujednoliciłem nazwę zmiennej na 'themeClass'
        const generateStatTable = (title, items, themeClass) => {
            if (items.length === 0 ) return '<p> Brak danych </p>';

            const maxValue = items[0].value;

            const rows = items.map((item, index) => {
                const percent = Math.round((item.value / maxValue) * 100);

                // --- LOGIKA KLIKNIĘCIA ---
                let onclickAction;
                if (item.type === 'zawodnicy') {
                    // Jeśli to piłkarz -> idź do listy i wyszukaj po nazwisku
                    // (Używamy cudzysłowów, żeby przekazać tekst, np. 'Bellingham')
                    onclickAction = `showPlayerFromDashboard('${item.label}')`;
                } else {
                    // Jeśli to klub -> pokaż zawodników tego klubu (tutaj ID jest OK)
                    onclickAction = `loadTab('zawodnicy', ${item.id})`;
                }
                // --------------------------

                return `
                <tr>
                    <td class="dash-col-rank">#${index + 1}</td>
                    <td class="dash-col-info">
                        <div class="dash-item-title" onclick="${onclickAction}">
                            ${item.label}
                        </div>
                        <div class="dash-item-subtitle">${item.subLabel}</div>
                    </td>
                    <td class="dash-col-value">
                        <div class="dash-value-text">
                            ${formatCurrency(item.value)}
                        </div>
                        <div class="progress-track">
                            <div class="progress-fill" style="width: ${percent}%;"></div>
                        </div>
                    </td>
                </tr>`;
            }).join('');

            return `
                <div class="dashboard-card ${themeClass}">
                    <h3>${title}</h3>
                    <table class="dash-table">
                        ${rows}
                    </table>
                </div>
            `;
        };

        const playersHtml = generateStatTable('🏆 Top 5 Najdroższych Piłkarzy', data.topPlayers, 'theme-players');
        const clubsHtml = generateStatTable('💰 Top 5 Najbogatszych Klubów (Suma składu)', data.topClubs, 'theme-clubs');

        cont.innerHTML = `
            <h2>Dashboard</h2>
            <div class="dashboard-container">
                ${playersHtml}
                ${clubsHtml}
            </div>
            
            <div class="dashboard-btn"">
                <button class="btn-form" onclick="loadTab('zawodnicy')">Przejdź do listy wszystkich zawodników</button>
                <button class="btn-form" onclick="loadTab('kluby')">Przejdź do listy wszystkich klubów</button>
            </div>
        `;

    }catch (e) {
        console.error(e);
        cont.innerHTML = `<div class="error">Błąd ładowania dashboardu.</div>`;
    }
}

async function showPlayerFromDashboard(name) {
    await loadTab('zawodnicy');

    const input = document.getElementById('searchInput');
    if (input) {
        input.value = name;
        searchTable();
    }
}

window.onload = function() {
    loadDashboard();
};

window.showPlayerFromDashboard = showPlayerFromDashboard;