const TAG = /^--\s*@(query|title|status)\s+(.*?)\s*$/;

export function parseQueries(text) {
  const queries = [];
  let current = null;
  for (const line of text.split("\n")) {
    const tag = TAG.exec(line);
    if (tag) {
      const [, name, value] = tag;
      if (name === "query") {
        current = { key: value, title: value, status: "live", body: [] };
        queries.push(current);
      } else if (current) {
        current[name] = value;
      }
      continue;
    }
    if (current && !line.trim().startsWith("--")) current.body.push(line);
  }
  return queries.map(({ key, title, status, body }) => ({ key, title, status, sql: body.join("\n").trim() }));
}

export function fillWindow(sql, start, end) {
  return sql.replaceAll("{{start}}", start).replaceAll("{{end}}", end);
}

const DAY_MS = 86_400_000;
const iso = (date) => date.toISOString().slice(0, 10);

export function lastFullWeek(now) {
  const today = new Date(`${iso(now)}T00:00:00Z`);
  const sinceMonday = (today.getUTCDay() + 6) % 7;
  const monday = new Date(today.getTime() - sinceMonday * DAY_MS);
  return { start: iso(new Date(monday.getTime() - 7 * DAY_MS)), end: iso(monday) };
}

export function renderTable(blocks) {
  const rows = ["| Number | Value | Note |", "| --- | --- | --- |"];
  for (const { title, status, columns, results } of blocks) {
    const note = status === "live" ? "" : "not live yet";
    const first = results[0] ?? [];
    columns.forEach((column, i) => rows.push(`| ${title}: ${column} | ${first[i] ?? ""} | ${note} |`));
  }
  return rows.join("\n");
}
