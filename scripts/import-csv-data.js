/*
 * One-shot import: Azure Table Storage CSV exports (docs/*.csv) -> Supabase.
 * Uses the same public client the app uses. Run: node scripts/import-csv-data.js
 */
const fs = require('fs');
const path = require('path');

const rootEnv = fs.readFileSync(path.join(__dirname, '..', '.env'), 'utf8');
const env = Object.fromEntries(
    rootEnv.split('\n').filter(l => l.includes('=')).map(l => {
        const i = l.indexOf('=');
        return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
);

const { createClient } = require(path.join(__dirname, '..', 'client', 'node_modules', '@supabase', 'supabase-js'));
const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

// App filters every table by this partition key (client/src/config.json).
const PARTITION_KEY = '2';

function parseCsv(file) {
    const text = fs.readFileSync(path.join(__dirname, '..', 'docs', file), 'utf8');
    const lines = text.split('\n').filter(l => l.trim().length > 0);
    const parseLine = (line) => {
        const out = [];
        let cur = '', inQ = false;
        for (let i = 0; i < line.length; i++) {
            const c = line[i];
            if (inQ) {
                if (c === '"') {
                    if (line[i + 1] === '"') { cur += '"'; i++; }
                    else inQ = false;
                } else cur += c;
            } else if (c === '"') inQ = true;
            else if (c === ',') { out.push(cur); cur = ''; }
            else cur += c;
        }
        out.push(cur);
        return out;
    };
    const headers = parseLine(lines[0]);
    return lines.slice(1).map(line => {
        const vals = parseLine(line);
        const row = {};
        headers.forEach((h, i) => { row[h] = vals[i] ?? ''; });
        return row;
    });
}

// Take only the data columns; ignore @type annotations.
// Values are either already-resolved (string) or functions of the row.
function pick(row, cols) {
    const out = { partition_key: PARTITION_KEY };
    for (const [col, val] of Object.entries(cols)) {
        out[col] = typeof val === 'function' ? val(row) : (val === undefined ? null : val);
    }
    return out;
}

const num = s => (s === '' || s == null ? null : Number(s));
// riders stat columns are NOT NULL DEFAULT 0, and PostgREST's ?columns= insert
// fills omitted columns with NULL (bypassing defaults) — so send 0 explicitly.
const numOrZero = s => (s === '' || s == null ? 0 : Number(s));
const bool = s => s === 'true' || s === 'True';
const dt = s => (s === '' || s == null ? null : new Date(s).toISOString());

const tables = {
    leagues: rows => rows.map(r => pick(r, {
        id: r.RowKey,
        name: r.Name,
        description: r.Description,
        draft_complete: r => bool(r.DraftComplete),
        created_at: r => dt(r.Timestamp)
    })),
    members: rows => rows.map(r => pick(r, {
        id: r.RowKey,
        league: r.League,
        email: r.Email,
        team_name: r.TeamName,
        draft_position: r => num(r.DraftPosition),
        is_admin: r => bool(r.IsAdmin),
        created_at: r => dt(r.Timestamp)
    })),
    races: rows => rows.map(r => pick(r, {
        id: r.RowKey,
        name: r.Name,
        date: r => dt(r.Date),
        lites: r.Lites,
        racerx: r.Racerx,
        created_at: r => dt(r.Timestamp)
    })),
    riders: rows => rows.map(r => pick(r, {
        id: r.RowKey,
        rider: r.Rider === '' ? r.RowKey : r.Rider,
        name: r.Name,
        number: r => num(r.Number),
        class: r.Class,
        injury: r.Injury === '' ? null : r.Injury,
        image_url: r.ImageUrl === '' ? null : r.ImageUrl,
        entries: r => numOrZero(r.Entries),
        total_points: r => numOrZero(r.TotalPoints),
        total_places: r => numOrZero(r.TotalPlaces),
        wins: r => numOrZero(r.Wins),
        podiums: r => numOrZero(r.Podiums),
        top_fives: r => numOrZero(r.TopFives),
        top_tens: r => numOrZero(r.TopTens),
        total_outcomes: r => numOrZero(r.TotalOutcomes),
        average_points: r => numOrZero(r.AveragePoints),
        average_place: r => numOrZero(r.AveragePlace),
        created_at: r => dt(r.Timestamp)
    })),
    entries: rows => rows.map(r => pick(r, {
        id: r.RowKey,
        race: r.Race,
        rider: r.Rider,
        class: r.Class,
        created_at: r => dt(r.Timestamp)
    })),
    outcomes: rows => rows.map(r => pick(r, {
        id: r.RowKey,
        race: r.Race,
        rider: r.Rider,
        place: r => num(r.Place),
        points: r => num(r.Points),
        created_at: r => dt(r.Timestamp)
    })),
    results: rows => rows.map(r => pick(r, {
        id: r.RowKey,
        league: r.League,
        member: r.Member,
        race: r.Race,
        rider: r.Rider,
        place: r => num(r.Place),
        points: r => num(r.Points),
        created_at: r => dt(r.Timestamp)
    })),
    teams: rows => rows.map(r => pick(r, {
        id: r.RowKey,
        league: r.League,
        member: r.Member,
        rider: r.Rider,
        is_bench: r => bool(r.IsBench),
        created_at: r => dt(r.Timestamp)
    })),
    feeds: rows => rows.map(r => pick(r, {
        id: r.RowKey,
        league: r.League,
        member: r.Member,
        action: r.Action,
        created_at: r => dt(r.Timestamp)
    }))
};

const BATCH = 500;

async function importTable(name, map) {
    const rows = map(parseCsv(`${name.charAt(0).toUpperCase()}${name.slice(1)}.csv`));
    console.log(`${name}: ${rows.length} rows`);
    let errors = 0;
    for (let i = 0; i < rows.length; i += BATCH) {
        const batch = rows.slice(i, i + BATCH);
        const { error } = await supabase.from(name).insert(batch);
        if (error) {
            errors += batch.length;
            console.error(`${name} batch ${i}: ${error.message}`);
        }
    }
    return errors;
}

(async () => {
    // Order matters only for readability; no FK constraints between tables.
    let totalErrors = 0;
    for (const [name, map] of Object.entries(tables)) {
        totalErrors += await importTable(name, map);
    }
    console.log(totalErrors === 0 ? 'Import complete, no errors.' : `Import finished with ${totalErrors} failed rows.`);
    process.exit(totalErrors === 0 ? 0 : 1);
})();
