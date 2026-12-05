// Upload the browser extension (scripts/extension.js) to the stores, from
// this machine, the way the site deploys: `node main.js --publish chrome`,
// `firefox` or `all`. It shows the plan and asks first (--yes skips the
// question). Only the user publishes.
//
// Chrome Web Store, API v2 (v1.1 was retired in October 2026). The API
// cannot create an item: the first upload, the store listing and the
// privacy answers are made once in the developer dashboard; after that,
// this uploads the zip (first offering to cancel a review still pending,
// since the store takes no upload then), waits for it to be processed, and
// submits it for
// review (or stages it, CHROME_PUBLISH=staged, to publish by hand once
// approved). OAuth:
//   CHROME_EXTENSION_ID     the item's id, from the dashboard
//   CHROME_PUBLISHER_ID     Account > Publisher ID in the dashboard
//   CHROME_CLIENT_ID, CHROME_CLIENT_SECRET
//                           an OAuth client of type "Desktop app" (Google
//                           Cloud console, with the Chrome Web Store API
//                           enabled; the project may stay in "Testing",
//                           with you as a test user)
// The first time, and whenever the sign-in has lapsed (a Testing project's
// refresh tokens last 7 days), it signs in through the browser, as
// ../ghost-notes does: Google's consent page, answered at a one-shot
// listener on 127.0.0.1 (PKCE), for the scope
// https://www.googleapis.com/auth/chromewebstore. The refresh token is
// kept outside the repository, readable by you alone (TOKEN_FILE);
// CHROME_REFRESH_TOKEN, if set, is tried first.
//
// addons.mozilla.org, API v5. It uploads the zip to the listed channel,
// waits for validation, then adds it as a new version, with the source
// archive attached for the reviewers (scripts/extension.js sourceArchive).
// The first time, it creates the listing too: name from the manifest,
// summary and description from src/text/<language>/extension.md, the MIT
// license, and CATEGORIES. Every time, it brings the listing's summary and
// description, and its privacy policy (PRIVACY.md, as text), up to date,
// so nothing is pasted into the developer hub. (Chrome's API has no such
// call: its listing and privacy answers are the dashboard's alone; see
// STORES.md.) JWT with an API key from
// https://addons.mozilla.org/developers/addon/api/key/:
//   AMO_JWT_ISSUER, AMO_JWT_SECRET
// The add-on's id is the manifest's (scripts/extension.js GECKO_ID).
//
// Each store's version must be higher than the one it has, and AMO never
// takes one twice: the build's version is the time it was built
// (scripts/extension.js versionAt), so every build's is new.

import { spawn } from 'node:child_process'
import crypto from 'node:crypto'
import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { ROOT, readText } from './build.js'
import { confirm } from './deploy.js'
import { source, use } from '../src/js/text.js'

export const CHROME = {
    token: 'https://oauth2.googleapis.com/token',
    auth: 'https://accounts.google.com/o/oauth2/v2/auth',
    api: 'https://chromewebstore.googleapis.com',
    scope: 'https://www.googleapis.com/auth/chromewebstore'
}
// Where the Chrome sign-in's refresh token is kept: never in the
// repository, so never in a commit, the reviewers' archive or the image.
export const TOKEN_FILE = path.join(
    process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'),
    'src',
    'chrome-token.json'
)
const SIGN_IN_FOR = 10 * 60 * 1000 // ms the browser is waited for
export const AMO = 'https://addons.mozilla.org'
// addons.mozilla.org's categories for a new listing (at most 3).
export const CATEGORIES = [
    'social-communication',
    'language-support',
    'photos-music-videos'
]
const POLL_EVERY = 3000
const POLL_FOR = 10 * 60 * 1000

const needs = {
    chrome: [
        'CHROME_EXTENSION_ID',
        'CHROME_PUBLISHER_ID',
        'CHROME_CLIENT_ID',
        'CHROME_CLIENT_SECRET'
    ],
    firefox: ['AMO_JWT_ISSUER', 'AMO_JWT_SECRET']
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const staged = (env) => (env.CHROME_PUBLISH || '').toLowerCase() === 'staged'

// The body of a reply, parsed if JSON, and an error that says what the
// store said when the status is not a success.
async function answer(response, what) {
    const text = await response.text()
    const body = /^\s*[[{]/.test(text) ? JSON.parse(text) : text
    if (!response.ok)
        throw new Error(
            `${what}: HTTP ${response.status} ${typeof body === 'string' ? body.slice(0, 500) : JSON.stringify(body).slice(0, 1000)}`
        )
    return body
}

// ------------------------------------------------------------ Chrome

// A form posted to Google's token endpoint: its reply, and whether Google
// turned the grant down (a refresh token lapsed or revoked).
async function tokenRequest(fields, { fetch, base }) {
    const response = await fetch(base.token, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(fields)
    })
    if (response.status === 400 || response.status === 401) {
        const text = await response.text()
        if (/invalid_grant|unauthorized_client/.test(text))
            return { refused: text }
        throw new Error(`Google OAuth: HTTP ${response.status} ${text}`)
    }
    return { body: await answer(response, 'Google OAuth') }
}

const readKept = (file) =>
    fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}

function keep(file, refreshToken) {
    fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 })
    fs.writeFileSync(
        file,
        `${JSON.stringify({ refresh_token: refreshToken, at: new Date().toISOString() })}\n`,
        { mode: 0o600 }
    )
}

// An access token for the Chrome Web Store: from the refresh token in the
// environment or kept from the last sign-in, else (none, or Google turned
// it down) from a new sign-in through the browser, whose refresh token is
// kept. The tests pass `signIn` and `kept`.
export async function chromeToken(
    env,
    {
        fetch = globalThis.fetch,
        base = CHROME,
        kept = TOKEN_FILE,
        signIn = browserSignIn,
        log = console.log
    } = {}
) {
    const client = {
        client_id: env.CHROME_CLIENT_ID,
        client_secret: env.CHROME_CLIENT_SECRET
    }
    for (const from of [
        () => env.CHROME_REFRESH_TOKEN,
        () => readKept(kept).refresh_token
    ]) {
        const refresh = from()
        if (!refresh) continue
        const { body, refused } = await tokenRequest(
            { ...client, refresh_token: refresh, grant_type: 'refresh_token' },
            { fetch, base }
        )
        if (body?.access_token) return body.access_token
        if (refused) log('[chrome] the last sign-in has lapsed')
    }
    const { code, redirect, verifier } = await signIn(env, { base, log })
    const { body, refused } = await tokenRequest(
        {
            ...client,
            code,
            code_verifier: verifier,
            redirect_uri: redirect,
            grant_type: 'authorization_code'
        },
        { fetch, base }
    )
    if (refused)
        throw new Error(`Google OAuth: the sign-in was refused: ${refused}`)
    if (!body?.access_token || !body.refresh_token)
        throw new Error('Google OAuth: the sign-in gave no tokens')
    keep(kept, body.refresh_token)
    log(`[chrome] signed in; kept in ${kept}`)
    return body.access_token
}

// Google's consent page in the browser, answered at a one-shot listener on
// 127.0.0.1 (a Desktop app client may redirect to any port there): the
// code, the redirect it came to, and the PKCE verifier it is traded with.
export function browserSignIn(env, { base = CHROME, log = console.log } = {}) {
    const verifier = base64url(crypto.randomBytes(32))
    const state = base64url(crypto.randomBytes(16))
    return new Promise((resolve, reject) => {
        let timer = null
        const done = (fn, value) => {
            clearTimeout(timer)
            server.close()
            fn(value)
        }
        const server = http.createServer((req, res) => {
            const url = new URL(req.url, 'http://127.0.0.1')
            if (url.searchParams.get('state') !== state) {
                res.writeHead(404).end()
                return
            }
            const error = url.searchParams.get('error')
            const code = url.searchParams.get('code')
            res.writeHead(200, { 'Content-Type': 'text/plain' }).end(
                code
                    ? 'Signed in to the Chrome Web Store. You can close this tab.'
                    : `The sign-in was not completed (${error}). You can close this tab.`
            )
            if (code) done(resolve, { code, redirect, verifier })
            else done(reject, new Error(`Google sign-in: ${error}`))
        })
        let redirect = ''
        server.listen(0, '127.0.0.1', () => {
            redirect = `http://127.0.0.1:${server.address().port}`
            const url = `${base.auth}?${new URLSearchParams({
                client_id: env.CHROME_CLIENT_ID,
                redirect_uri: redirect,
                response_type: 'code',
                scope: base.scope,
                access_type: 'offline',
                prompt: 'consent',
                code_challenge: base64url(
                    crypto.createHash('sha256').update(verifier).digest()
                ),
                code_challenge_method: 'S256',
                state
            })}`
            log(
                `[chrome] sign in to the Chrome Web Store in the browser:\n  ${url}`
            )
            const opener =
                process.platform === 'darwin'
                    ? ['open', [url]]
                    : process.platform === 'win32'
                      ? ['cmd', ['/c', 'start', '', url]]
                      : ['xdg-open', [url]]
            spawn(...opener, { stdio: 'ignore', detached: true })
                .on('error', () => log('[chrome] open that link yourself'))
                .unref()
            timer = setTimeout(
                () =>
                    done(
                        reject,
                        new Error(
                            'Google sign-in: nothing came back in 10 minutes'
                        )
                    ),
                SIGN_IN_FOR
            )
        })
    })
}

export async function publishChrome(
    archive,
    env,
    {
        fetch = globalThis.fetch,
        base = CHROME,
        log = console.log,
        pollEvery = POLL_EVERY,
        signing = {},
        ask = confirm
    } = {}
) {
    const token = await chromeToken(env, { fetch, base, log, ...signing })
    const item = `publishers/${encodeURIComponent(env.CHROME_PUBLISHER_ID)}/items/${encodeURIComponent(env.CHROME_EXTENSION_ID)}`
    const auth = { Authorization: `Bearer ${token}` }
    // The store takes no upload while a version waits for review: offer to
    // cancel that review (asked even with --yes: the version loses its
    // place in the queue), else send nothing.
    const before = await answer(
        await fetch(`${base.api}/v2/${item}:fetchStatus`, { headers: auth }),
        'Chrome Web Store status'
    )
    const waiting = before.submittedItemRevisionStatus
    if (waiting?.state === 'PENDING_REVIEW') {
        const was = waiting.distributionChannels?.[0]?.crxVersion || '?'
        if (
            !(await ask(
                `[chrome] version ${was} is waiting for review: cancel it and submit this one instead, at the back of the queue?`
            ))
        ) {
            log(`[chrome] nothing sent; ${was} is still waiting for review`)
            return null
        }
        await answer(
            await fetch(`${base.api}/v2/${item}:cancelSubmission`, {
                method: 'POST',
                headers: auth
            }),
            'Chrome Web Store cancel'
        )
        log(`[chrome] canceled the review of ${was}`)
    }
    log(`[chrome] uploading ${path.basename(archive)}`)
    const uploaded = await answer(
        await fetch(`${base.api}/upload/v2/${item}:upload`, {
            method: 'POST',
            headers: { ...auth, 'Content-Type': 'application/zip' },
            body: fs.readFileSync(archive)
        }),
        'Chrome Web Store upload'
    )
    let state = uploaded.uploadState
    // Large uploads are processed after the reply.
    const started = Date.now()
    while (state === 'IN_PROGRESS' || state === 'UPLOAD_IN_PROGRESS') {
        if (Date.now() - started > POLL_FOR)
            throw new Error(
                'Chrome Web Store: the upload is still being processed; check the dashboard'
            )
        await sleep(pollEvery)
        const status = await answer(
            await fetch(`${base.api}/v2/${item}:fetchStatus`, {
                headers: auth
            }),
            'Chrome Web Store status'
        )
        state = status.lastAsyncUploadState
    }
    if (state !== 'SUCCEEDED')
        throw new Error(
            `Chrome Web Store: upload ${state || 'failed'} ${JSON.stringify(uploaded.itemError || uploaded.errors || '')}`
        )
    log(`[chrome] uploaded version ${uploaded.crxVersion || '?'}`)
    const publishType = staged(env) ? 'STAGED_PUBLISH' : 'DEFAULT_PUBLISH'
    const published = await answer(
        await fetch(`${base.api}/v2/${item}:publish`, {
            method: 'POST',
            headers: { ...auth, 'Content-Type': 'application/json' },
            body: JSON.stringify({ publishType })
        }),
        'Chrome Web Store publish'
    )
    log(
        `[chrome] submitted (${publishType === 'STAGED_PUBLISH' ? 'staged: publish it from the dashboard once approved' : 'published once approved'}): ${published.state || JSON.stringify(published)}`
    )
    if (published.warningInfo)
        log(`[chrome] warnings: ${JSON.stringify(published.warningInfo)}`)
    return published
}

// ------------------------------------------------------------ Firefox

const base64url = (data) => Buffer.from(data).toString('base64url')
// A zip in a form, under its own name.
const attach = (form, field, file) =>
    form.append(
        field,
        new Blob([fs.readFileSync(file)], { type: 'application/zip' }),
        path.basename(file)
    )

// A JWT for addons.mozilla.org: HS256, the API key as issuer, alive for a
// minute (the API takes at most five).
export function amoToken(issuer, secret, now = Math.floor(Date.now() / 1000)) {
    const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
    const payload = base64url(
        JSON.stringify({
            iss: issuer,
            jti: crypto.randomUUID(),
            iat: now,
            exp: now + 60
        })
    )
    const signature = crypto
        .createHmac('sha256', secret)
        .update(`${header}.${payload}`)
        .digest('base64url')
    return `${header}.${payload}.${signature}`
}

// The listing's words, from extension.md in every language that has it.
export function listing(languages = readText()) {
    const summary = {}
    const description = {}
    for (const [language, files] of Object.entries(languages)) {
        if (!files.extension) continue
        use(files)
        const locale = language === 'en' ? 'en-US' : language
        summary[locale] = source('extension.summary')
        description[locale] = source('extension.listing')
    }
    use(languages.en)
    return { summary, description }
}

// The privacy policy, for the listing's own field, which takes text, not
// Markdown: PRIVACY.md with its marks taken out.
export function policyText(
    markdown = fs.readFileSync(path.join(ROOT, 'PRIVACY.md'), 'utf8')
) {
    return markdown
        .split('\n')
        .filter((line) => line.trim() !== '---')
        .map((line) =>
            line
                .replace(/^#+\s*/, '')
                .replace(/\*\*(.+?)\*\*/g, '$1')
                .replace(/`([^`]+)`/g, '$1')
        )
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
}

// What the reviewers read with each version: how to build it, and where
// the vendored files come from (extension.md, in English).
export function reviewerNotes(languages = readText()) {
    use(languages.en)
    return source('extension.reviewers')
}

export async function publishFirefox(
    archive,
    env,
    {
        id,
        version: number,
        sourceArchive = null,
        fetch = globalThis.fetch,
        base = AMO,
        log = console.log,
        pollEvery = POLL_EVERY,
        languages,
        policy = policyText()
    } = {}
) {
    const auth = () => ({
        Authorization: `JWT ${amoToken(env.AMO_JWT_ISSUER, env.AMO_JWT_SECRET)}`
    })
    const json = (method, body) => ({
        method,
        headers: { ...auth(), 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    })
    const addon = `${base}/api/v5/addons/addon/${encodeURIComponent(id)}`
    const exists = await fetch(`${addon}/`, { headers: auth() })
    if (exists.status !== 200 && exists.status !== 404)
        await answer(exists, 'addons.mozilla.org')
    const isNew = exists.status === 404
    log(
        `[firefox] uploading ${path.basename(archive)}${isNew ? ' (a new add-on)' : ''}`
    )
    const form = new FormData()
    attach(form, 'upload', archive)
    form.append('channel', 'listed')
    let upload = await answer(
        await fetch(`${base}/api/v5/addons/upload/`, {
            method: 'POST',
            headers: auth(),
            body: form
        }),
        'addons.mozilla.org upload'
    )
    const started = Date.now()
    while (!upload.processed) {
        if (Date.now() - started > POLL_FOR)
            throw new Error(
                'addons.mozilla.org: the upload is still being validated; check the developer hub'
            )
        await sleep(pollEvery)
        upload = await answer(
            await fetch(`${base}/api/v5/addons/upload/${upload.uuid}/`, {
                headers: auth()
            }),
            'addons.mozilla.org upload status'
        )
    }
    const messages = upload.validation?.messages || []
    for (const m of messages.filter(
        (m) => m.type === 'error' || m.type === 'warning'
    ))
        log(`[firefox] ${m.type}: ${m.message}${m.file ? ` (${m.file})` : ''}`)
    if (!upload.valid)
        throw new Error(
            `addons.mozilla.org: the upload did not validate (${upload.validation?.errors ?? '?'} errors)`
        )
    if (isNew) {
        // The listing and its first version in one call; the source cannot
        // ride along (it is a file, the rest JSON), so it follows, on the
        // version, by its number.
        const { summary, description } = listing(languages)
        await answer(
            await fetch(`${addon}/`, {
                method: 'PUT',
                headers: { ...auth(), 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    categories: CATEGORIES,
                    summary,
                    description,
                    version: {
                        upload: upload.uuid,
                        license: 'MIT',
                        approval_notes: reviewerNotes(languages)
                    }
                })
            }),
            'addons.mozilla.org new add-on'
        )
        if (sourceArchive) {
            const form = new FormData()
            attach(form, 'source', sourceArchive)
            await answer(
                await fetch(
                    `${addon}/versions/${encodeURIComponent(number)}/`,
                    { method: 'PATCH', headers: auth(), body: form }
                ),
                'addons.mozilla.org source'
            )
        }
    } else {
        // A new version keeps the last one's license.
        const form = new FormData()
        form.append('upload', upload.uuid)
        form.append('approval_notes', reviewerNotes(languages))
        if (sourceArchive) attach(form, 'source', sourceArchive)
        await answer(
            await fetch(`${addon}/versions/`, {
                method: 'POST',
                headers: auth(),
                body: form
            }),
            'addons.mozilla.org new version'
        )
    }
    log(`[firefox] submitted version ${number} for review`)
    // The listing in step with extension.md and PRIVACY.md (a new one was
    // made with its words just now).
    if (!isNew) {
        const { summary, description } = listing(languages)
        await answer(
            await fetch(`${addon}/`, json('PATCH', { summary, description })),
            'addons.mozilla.org listing'
        )
    }
    await answer(
        await fetch(
            `${addon}/eula_policy/`,
            json('PATCH', { privacy_policy: { 'en-US': policy } })
        ),
        'addons.mozilla.org privacy policy'
    )
    log('[firefox] listing and privacy policy brought up to date')
    return { isNew, uuid: upload.uuid }
}

// ------------------------------------------------------------ the plan

// `target` is chrome, firefox or all; `built` is buildExtension's list.
// The tests pass `fetch`, `chromeBase`, `amoBase` and `pollEvery`; left
// out, each store's function has its own default.
export async function publish(
    target,
    {
        version,
        built,
        source: sourceArchive,
        yes = false,
        env = process.env,
        ask = confirm,
        log = console.log,
        fetch,
        chromeBase,
        amoBase,
        pollEvery
    }
) {
    const stores = { chrome: 'chromium', firefox: 'firefox' }
    const wanted = target === 'all' ? Object.keys(stores) : [target]
    if (!wanted.every((store) => stores[store])) {
        log(`[publish] unknown store "${target}": chrome, firefox or all`)
        return false
    }
    const plan = []
    for (const store of wanted) {
        const missing = needs[store].filter((name) => !env[name])
        if (missing.length) {
            log(
                `[publish] ${store}: not configured, skipped (set ${missing.join(', ')} in .env; see scripts/stores.js)`
            )
            continue
        }
        const archive = built.find((b) => b.browser === stores[store])?.archive
        if (archive) plan.push({ store, archive })
    }
    if (!plan.length) return false
    const firefox = built.find((b) => b.browser === 'firefox')
    const id =
        firefox &&
        JSON.parse(
            fs.readFileSync(path.join(firefox.dir, 'manifest.json'), 'utf8')
        ).browser_specific_settings?.gecko?.id
    log(`[publish] version ${version}:`)
    for (const { store, archive } of plan) {
        const rel = path.relative(ROOT, archive)
        if (store === 'chrome')
            log(
                `  Chrome Web Store: upload ${rel} to item ${env.CHROME_EXTENSION_ID}, then ${staged(env) ? 'stage it' : 'submit it for review (published once approved)'}`
            )
        if (store === 'firefox')
            log(
                `  addons.mozilla.org: upload ${rel} as ${id}, listed, with ${path.relative(ROOT, sourceArchive)} for the reviewers; ` +
                    'then set the listing from extension.md and its privacy policy from PRIVACY.md'
            )
    }
    if (!yes && !(await ask('[publish] go ahead?'))) {
        log('[publish] nothing sent')
        return false
    }
    let ok = true
    for (const { store, archive } of plan) {
        try {
            if (
                store === 'chrome' &&
                !(await publishChrome(archive, env, {
                    fetch,
                    base: chromeBase,
                    log,
                    pollEvery,
                    ask
                }))
            )
                ok = false
            if (store === 'firefox')
                await publishFirefox(archive, env, {
                    id,
                    version,
                    sourceArchive,
                    fetch,
                    base: amoBase,
                    log,
                    pollEvery
                })
        } catch (err) {
            ok = false
            log(`[${store}] failed: ${err.message}`)
        }
    }
    return ok
}
