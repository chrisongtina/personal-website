// Runs on loopback behind the owner's private GitHub Codespaces port.
// Credentials and Git stay on the server. Only content.js and new photos can be written.
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';

const author = 'chrisongtina';
const email = '376321057+chrisongtina@users.noreply.github.com';
const cloud = process.env.CODESPACES === 'true';
const port = 4173;
if (cloud && (process.env.GITHUB_USER !== author ||
    process.env.GITHUB_REPOSITORY !== author + '/personal-website')) {
  throw Error('Open the portfolio repository in the owner’s GitHub account.');
}
const origins = new Set(['http://localhost:' + port, 'http://127.0.0.1:' + port]);
if (cloud) {
  const domain = process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN || 'app.github.dev';
  origins.add('https://' + process.env.CODESPACE_NAME + '-' + port + '.' + domain);
}
const env = {
  ...process.env, GIT_TERMINAL_PROMPT: '0',
  GIT_AUTHOR_NAME: author, GIT_COMMITTER_NAME: author,
  GIT_AUTHOR_EMAIL: email, GIT_COMMITTER_EMAIL: email
};

function git(args, input = '', index) {
  return new Promise((resolve, reject) => {
    const child = execFile('git', args, {
      env: index ? { ...env, GIT_INDEX_FILE: index } : env,
      encoding: 'buffer', maxBuffer: 25 * 1024 ** 2, timeout: 90000
    }, (error, out) => error ? reject(new Error('Git ' + args[0] + ' failed')) : resolve(out));
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

async function head() {
  await git(['fetch', '--quiet', '--no-tags', 'origin', 'refs/heads/main']);
  return (await git(['rev-parse', 'FETCH_HEAD'])).toString().trim();
}
function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
const imagePath = /^images\/(?:[\w-]+\/)*[\w.-]+\.(?:png|webp|jpe?g|gif)$/i;
function validate(data) {
  const required = value => typeof value === 'string' && value.trim();
  check(required(data.name), 'Enter your name.');
  check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email), 'Check your email address.');
  check(/^https:\/\/(?:www\.)?linkedin\.com\//i.test(data.linkedIn), 'Enter a full LinkedIn URL.');
  for (const list of [data.projects, data.bio, data.education, data.experience]) {
    check(Array.isArray(list), 'The portfolio is missing a section.');
  }
  const slugs = new Set();
  const photos = data.profileImage ? [data.profileImage] : [];
  for (const project of data.projects) {
    check(required(project.title), 'Add a title to every project.');
    check(/^[a-z0-9-]+$/.test(project.slug) && !slugs.has(project.slug), 'Check the project links.');
    slugs.add(project.slug);
    photos.push(project, ...(project.additional || []));
  }
  for (const photo of photos) check(imagePath.test(photo.image), 'Check your image names.');
  return new Set(photos.map(p => p.image));
}

function decode(path, url) {
  const match = /^data:image\/(jpeg|png|webp|gif);base64,/.exec(url);
  check(match && /^images\/uploads\/[a-f0-9-]{36}\.(jpg|png|webp|gif)$/.test(path),
    'Use a JPG, PNG, WebP or GIF image.');
  const bytes = Buffer.from(url.slice(match[0].length), 'base64');
  const format = path.split('.').pop();
  const headers = { jpg: 'ffd8ff', png: '89504e470d0a1a0a', gif: '47494638', webp: '52494646' };
  check(bytes.subarray(0, 8).toString('hex').startsWith(headers[format]) &&
    (format !== 'webp' || bytes.toString('ascii', 8, 12) === 'WEBP'), 'Invalid image format.');
  return bytes;
}

// Use a temporary index so publishing never stages local files or changes the checkout.
async function publish({ base, data, files }) {
  const stale = 'GitHub has newer changes. Reload to review the latest version. Your draft is saved in this browser.';
  check(base === await head(), stale, 409);
  const photos = validate(data);
  const content = 'const portfolio = ' + JSON.stringify(data, null, 2) + ';\n';
  check(Buffer.byteLength(content) < 1024 * 1024, 'The text is too large to publish.');
  const tracked = new Set((await git(['ls-tree','-r','--name-only',base,'images'])).toString().split('\n'));
  const dir = await mkdtemp(join(tmpdir(), 'portfolio-'));
  const index = join(dir, 'index');
  async function add(path, bytes) {
    const id = (await git(['hash-object', '-w', '--stdin'], bytes)).toString().trim();
    await git(['update-index','--add','--cacheinfo','100644',id,path], '', index);
  }
  try {
    await git(['read-tree', base], '', index);
    for (const path of photos) {
      if (tracked.has(path)) continue;
      check(Object.hasOwn(files, path), 'Missing photo. Please replace it and try again.');
      await add(path, decode(path, files[path]));
    }
    await add('content.js', content);
    const tree = (await git(['write-tree'], '', index)).toString().trim();
    const commit = (await git(['commit-tree',tree,'-p',base], 'Update portfolio from the visual editor\n')).toString().trim();
    try {
      await git(['push', 'origin', commit + ':refs/heads/main']);
    } catch {
      const latest = await head();
      if (latest !== commit) {
        check(latest === base, stale, 409);
        check(false, 'GitHub declined the push. Check your write access to main and try again.', 403);
      }
    }
    return commit;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const types = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'text/javascript; charset=utf-8',
  '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp',
  '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.gif':'image/gif' };
const revisions = new Set();
let busy = false;
createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'; base-uri 'none'; form-action 'none'");
  try {
    const host = req.headers.host;
    check(origins.has('http://' + host) || origins.has('https://' + host) ||
      (cloud && origins.has('https://' + req.headers['x-forwarded-host'])), 'Unknown editor host.', 403);
    const path = req.url.split('?')[0];
    if (req.method === 'POST' && path === '/publish') {
      check(origins.has(req.headers.origin) && req.headers['content-type'] === 'application/json',
        'Open the editor in its own private tab.', 403);
      check(!busy, 'Another publish is running. Try again shortly.', 409);
      busy = true;
      try {
        const chunks = [];
        let size = 0;
        for await (const chunk of req) {
          size += chunk.length;
          check(size <= 64 * 1024 ** 2, 'Upload less than 45 MB at a time.', 413);
          chunks.push(chunk);
        }
        const draft = JSON.parse(Buffer.concat(chunks));
        check(revisions.has(draft.base), 'Reconnect by reloading the editor. Your saved draft will be restored.', 409);
        const revision = await publish(draft);
        revisions.add(revision);
        res.end(revision);
      } finally { busy = false; }
      return;
    }
    check(req.method === 'GET', 'Unsupported request.', 405);
    res.setHeader('Content-Type', types[extname(path).toLowerCase()] || types['.html']);
    if (path === '/font.woff2' || path === '/logo.svg') return res.end(await readFile(path === '/font.woff2' ? 'fonts/inter-latin.woff2' : 'mark.svg'));
    if (path === '/snapshot.js') {
      const base = await head();
      const source = await git(['show',base + ':content.js']);
      revisions.add(base);
      res.end('const initialRevision = "' + base + '";\n' + source);
    } else if (['/', '/editor.css', '/editor.js', '/inline.css'].includes(path)) {
      res.end(await readFile(new URL('.' + (path === '/' ? '/editor.html' : path), import.meta.url)));
    } else {
      const [, rev, file] = path.match(/^\/site\/([a-f0-9]{40})\/(.+)$/) || [];
      check(revisions.has(rev), 'Unknown revision.', 404);
      if (file === 'content.js') return res.end('const portfolio = structuredClone(parent.previewData);');
      check(['index.html','style.css','site.js','mark.svg','fonts/inter-latin.woff2'].includes(file) ||
        imagePath.test(file), 'File not found.', 404);
      res.end(await git(['show',rev + ':' + file]));
    }
  } catch (error) {
    if (!error.status) console.error(error.message);
    res.writeHead(error.status || 500, { 'Content-Type':'text/plain' });
    res.end(error.status ? error.message : 'Could not reach the GitHub repository. Reconnect your codespace and retry.');
  }
}).listen(port, '127.0.0.1', () => console.log('Portfolio editor listening at http://127.0.0.1:' + port));
