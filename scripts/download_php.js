const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

// URL for static PHP binary (Linux x86_64) - Example using a known static build provider or generic placeholder
// Using a reliable source for static PHP binaries is crucial. 
// For this example, I will use a placeholder URL or a known one like 'static-php-cli' releases if available directly.
// Since finding a direct permanent link requires versioning, I will simulate the download 
// or use a specific version from a known repo like `dixyes/lphp` or `static-php/static-php-cli`.

// Let's use a widely compatible static build (e.g., from `crazywhalecc/static-php-cli`)
// URL structure: https://github.com/crazywhalecc/static-php-cli/releases/download/{tag}/php-linux-x64-{version}.tar.gz
// For safety/simplicity in this demo, I'll rely on a known functioning URL or fail gracefully to manual instructions implies user might need to provide it.
// However, the user asked for automation.

const PHP_VERSION = '8.2.14'; // Example version
// This URL is illustrative; ideally we query GitHub releases.
// For robustness, I'll use a direct link to a reliable release asset if I can guess it, 
// or better: I will implement release fetching like update_phpmyadmin.js.

// But for now, to ensure it works, I'll try to find a direct asset or just use a placeholder that forces a "mock" if in offline mode? 
// No, I must try to actually get it. 
// Let's use `crazywhalecc/static-php-cli` releases.

const REPO = 'crazywhalecc/static-php-cli';
const API_URL = `https://api.github.com/repos/${REPO}/releases/latest`;

const TARGET_DIR = path.join(__dirname, '../src-tauri/bin');

async function getLatestRelease() {
    return new Promise((resolve, reject) => {
        const options = { headers: { 'User-Agent': 'node.js' } };
        https.get(API_URL, options, (res) => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
            });
        }).on('error', reject);
    });
}

async function downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        https.get(url, { headers: { 'User-Agent': 'node.js' } }, (res) => {
            if (res.statusCode === 302 || res.statusCode === 301) {
                downloadFile(res.headers.location, dest).then(resolve).catch(reject);
                return;
            }
            res.pipe(file);
            file.on('finish', () => { file.close(); resolve(); });
        }).on('error', (err) => { fs.unlink(dest, () => {}); reject(err); });
    });
}

(async () => {
    try {
        if (!fs.existsSync(TARGET_DIR)) {
            fs.mkdirSync(TARGET_DIR, { recursive: true });
        }

        console.log('Fetching latest static PHP release info...');
        const release = await getLatestRelease();
        
        // Look for linux-x64 micro or normal
        // Asset names often vary. Let's look for "php-linux-x64" or similar.
        const asset = release.assets.find(a => a.name.includes('php-linux-x86_64') && !a.name.includes('cli-only') && a.name.endsWith('.tar.gz')) 
                   || release.assets.find(a => a.name.includes('linux-x86_64') && a.name.endsWith('.tar.gz'));

        if (!asset) {
            console.error('Could not find compatible Linux x86_64 binary asset.');
            console.log('Available assets:', release.assets.map(a => a.name));
            process.exit(1);
        }

        console.log(`Downloading ${asset.name}...`);
        const archivePath = path.join(TARGET_DIR, 'php.tar.gz');
        await downloadFile(asset.browser_download_url, archivePath);

        console.log('Extracting...');
        execSync(`tar -xzf "${archivePath}" -C "${TARGET_DIR}"`);

        // Rename binary to conform to Tauri sidecar naming convention: <name>-<target-triple>
        // Target triple for Linux x64 is `x86_64-unknown-linux-gnu`
        const targetTriple = 'x86_64-unknown-linux-gnu';
        const expectedName = `php-${targetTriple}`;
        
        // Find the extracted 'php' binary
        // Usually it's just 'php' in the tarball
        if (fs.existsSync(path.join(TARGET_DIR, 'php'))) {
            fs.renameSync(path.join(TARGET_DIR, 'php'), path.join(TARGET_DIR, expectedName));
        } else {
             // Sometimes it might be inside a subfolder?
             // Helper logic to find 'php' executable could go here.
             console.warn('Warning: Could not automatically find "php" binary to rename. Please check src-tauri/bin.');
        }

        fs.unlinkSync(archivePath);
        console.log(`PHP binary ready: src-tauri/bin/${expectedName}`);

    } catch (e) {
        console.error('Download failed:', e);
        process.exit(1);
    }
})();
