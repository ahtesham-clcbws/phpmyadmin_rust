const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

const DOWNLOAD_URL_API = 'https://api.github.com/repos/phpmyadmin/phpmyadmin/releases/latest';
const TARGET_DIR = path.join(__dirname, '../phpMyAdmin');

async function getLatestRelease() {
    return new Promise((resolve, reject) => {
        const options = {
            headers: { 'User-Agent': 'node.js' }
        };
        https.get(DOWNLOAD_URL_API, options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    resolve(json);
                } catch (e) {
                    reject(e);
                }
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
            file.on('finish', () => {
                file.close();
                resolve();
            });
        }).on('error', (err) => {
            fs.unlink(dest, () => {});
            reject(err);
        });
    });
}

(async () => {
    try {
        console.log('Checking for latest PHPMyAdmin version...');
        const release = await getLatestRelease();
        const asset = release.assets.find(a => a.name.endsWith('all-languages.zip'));
        
        if (!asset) {
            throw new Error('Could not find all-languages.zip asset');
        }

        console.log(`Found version: ${release.tag_name}`);
        const zipPath = path.join(__dirname, 'phpmyadmin.zip');
        
        console.log(`Downloading ${asset.browser_download_url}...`);
        await downloadFile(asset.browser_download_url, zipPath);

        console.log('Extracting...');
        // Using unzip command for simplicity in Linux environment
        execSync(`unzip -q -o "${zipPath}" -d "${path.join(__dirname, 'temp_extract')}"`);

        console.log('Updating directory...');
        // Find the extracted folder (usually phpMyAdmin-x.x.x-all-languages)
        const tempExtractDir = path.join(__dirname, 'temp_extract');
        const files = fs.readdirSync(tempExtractDir);
        const extractedFolder = files.find(f => fs.statSync(path.join(tempExtractDir, f)).isDirectory());
        
        if (!extractedFolder) {
            throw new Error('Could not find extracted folder');
        }

        const sourcePath = path.join(tempExtractDir, extractedFolder);
        
        // Remove old dir if exists
        if (fs.existsSync(TARGET_DIR)) {
            fs.rmSync(TARGET_DIR, { recursive: true, force: true });
        }
        
        // Move new dir
        fs.renameSync(sourcePath, TARGET_DIR);

        // Clean up
        fs.rmSync(tempExtractDir, { recursive: true, force: true });
        fs.unlinkSync(zipPath);


        console.log('PHPMyAdmin updated successfully!');

        // Sync Version to package.json and tauri.conf.json
        const version = release.tag_name.replace(/^RELEASE_/i, '').replace(/^v/i, '');
        console.log(`Syncing app version to ${version}...`);
        
        // package.json
        const pkgPath = path.join(__dirname, '../package.json');
        const pkg = require(pkgPath);
        pkg.version = version;
        fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2));

        // src-tauri/tauri.conf.json
        const tauriConfPath = path.join(__dirname, '../src-tauri/tauri.conf.json');
        const tauriConf = require(tauriConfPath);
        tauriConf.version = version;
        // Also update Cargo.toml? Ideally yes, but parsing TOML in JS without libs is annoying.
        // We can do a regex replacement for version = "..."
        fs.writeFileSync(tauriConfPath, JSON.stringify(tauriConf, null, 2));

        // src-tauri/Cargo.toml
        const cargoTomlPath = path.join(__dirname, '../src-tauri/Cargo.toml');
        let cargoToml = fs.readFileSync(cargoTomlPath, 'utf8');
        // Replace version = "x.x.x" under [package]
        // Simple regex assuming standard Cargo.toml format near the top
        cargoToml = cargoToml.replace(/^version = ".*?"/m, `version = "${version}"`);
        fs.writeFileSync(cargoTomlPath, cargoToml);
        
        console.log(`App version updated to ${version}`);

    } catch (error) {
        console.error('Update failed:', error);
        process.exit(1);
    }
})();
