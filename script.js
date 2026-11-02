document.addEventListener("DOMContentLoaded", () => {
    
    // initial state - auto-scan by default
    const state = {
        engine: 'auto'
    };

    const urlInput = document.getElementById('url-query');
    const statusIcon = document.getElementById('status-icon');

    // handle engine dropdown clicks
    document.getElementById('engine-menu').addEventListener('click', (e) => {
        const item = e.target.closest('.dropdown-item');
        if (!item) return;
        
        e.preventDefault();
        state.engine = item.dataset.engine;
        
        document.getElementById('btn-engine').innerHTML = `<i class="fa-solid ${item.dataset.icon} text-muted me-1"></i> <span class="d-none d-sm-inline">${item.dataset.name}</span>`;
        urlInput.focus();
    });

    // pings wayback machine api to check if a snapshot actually exists
    const scanForBestArchive = async (url) => {
        try {
            const res = await fetch(`https://archive.org/wayback/available?url=${encodeURIComponent(url)}`);
            const data = await res.json();
            
            // if wayback has a snapshot, return it
            if (data.archived_snapshots?.closest?.available) {
                return data.archived_snapshots.closest.url;
            }
        } catch (err) {
            console.log("api check failed, failing over...");
        }
        
        // if no snapshot exists (or api fails), fallback to archive.ph 
        // because archive.ph forces a fresh snapshot creation if missing.
        return `https://archive.ph/newest/${url}`;
    };

    // main redirect logic
    const executeArchive = async () => {
        let targetUrl = urlInput.value.trim();
        if (!targetUrl) return;

        // need to make sure protocol exists or appending breaks
        if (!/^https?:\/\//i.test(targetUrl)) {
            targetUrl = 'https://' + targetUrl;
        }

        let finalUrl = '';
        
        // ui loading state
        const originalIcon = statusIcon.className;
        statusIcon.className = 'fa-solid fa-spinner fa-spin text-primary ms-2 me-2';
        urlInput.disabled = true;

        try {
            // route based on selected engine
            switch (state.engine) {
                case 'auto':
                    finalUrl = await scanForBestArchive(targetUrl);
                    break;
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
        } finally {
            // reset ui after redirecting
            statusIcon.className = originalIcon;
            urlInput.disabled = false;
            urlInput.focus();
        }
    };

    // submit form on enter
    document.getElementById('archiveForm').addEventListener('submit', (e) => {
        e.preventDefault();
        executeArchive();
    });
});