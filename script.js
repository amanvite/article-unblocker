document.addEventListener("DOMContentLoaded", () => {
    
    // initial state
    const state = {
        engine: 'archiveph'
    };

    const urlInput = document.getElementById('url-query');

    // handle engine dropdown clicks
    document.getElementById('engine-menu').addEventListener('click', (e) => {
        const item = e.target.closest('.dropdown-item');
        if (!item) return;
        
        e.preventDefault();
        state.engine = item.dataset.engine;
        
        document.getElementById('btn-engine').innerHTML = `<i class="fa-solid ${item.dataset.icon} text-muted me-1"></i> <span class="d-none d-sm-inline">${item.dataset.name}</span>`;
        urlInput.focus();
    });

    // main redirect logic
    const executeArchive = () => {
        let targetUrl = urlInput.value.trim();
        if (!targetUrl) return;

        // need to make sure protocol exists or appending breaks
        if (!/^https?:\/\//i.test(targetUrl)) {
            targetUrl = 'https://' + targetUrl;
        }

        let finalUrl = '';
        
        // route based on selected engine
        switch (state.engine) {
            case 'archiveph':
                finalUrl = `https://archive.ph/newest/${targetUrl}`;
                break;
            case 'wayback':
                finalUrl = `https://web.archive.org/web/*/${targetUrl}`;
                break;
            case 'ghost':
                finalUrl = `https://ghostarchive.org/search?term=${encodeURIComponent(targetUrl)}`;
                break;
            case '12ft':
                finalUrl = `https://12ft.io/${targetUrl}`;
                break;
        }

        window.open(finalUrl, '_blank');
    };

    // submit form on enter
    document.getElementById('archiveForm').addEventListener('submit', (e) => {
        e.preventDefault();
        executeArchive();
    });
});