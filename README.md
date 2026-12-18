# QueryDeck

Practice data engineering interviews with a searchable question bank, timed mock interviews and a browser-based code lab.

[Open the practice site](https://codchirag.github.io/QueryDeck/)

## Practice modes

- **Question bank** includes 248 interview questions across 20 topics. Filter by topic, difficulty or review status. Write an answer, reveal the model response and compare your reasoning with a worked example.
- **Code lab** runs 12 SQL and 9 Python challenges against multiple datasets. SQL exercises use SQLite. Python exercises check the value returned by `solve(data)`.
- **Mock interview** supports mixed or focused rounds of up to 10 questions with a 5–60 minute timer. Compare written answers against model responses after submitting and choose your own ratings.
- **Quick quiz** draws five questions from a pool of 30 and explains the correct answer after each choice.
- **Progress** tracks review dates, practice streaks, bookmarks and recent results. Use the export and import controls to move a backup between browsers.

## Topics

SQL, Python, PySpark, AWS, data modeling, ETL pipelines, system design, Apache Airflow, Databricks, Kafka and streaming, Pandas, Azure, data quality, Git and CI/CD, behavioral interviews, Google Cloud, Snowflake, dbt, NoSQL and platform reliability.

## Run locally

Serve the repository root with a static HTTP server.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost](http://127.0.0.1:8000/) in a modern browser. There is no build step. GitHub Pages can serve the repository root from the main branch.

## Data and runtime

- Progress is stored locally in the browser. Guest mode uses memory only and clears on reload.
- The editor runs code in a web worker. The browser downloads [sql.js](https://github.com/sql-js/sql.js) or [Pyodide](https://pyodide.org/) from a CDN on demand. Use only code and backups you trust.
- Questions, examples and challenge fixtures are included in the repository. External fonts fall back to system fonts.

## Source guide

| File | Purpose |
| --- | --- |
| `index.html`, `styles.css` | Page layout and responsive themes |
| `app.js` | Navigation, practice sessions, scoring and progress |
| `bank.js` | Topic definitions, questions and model answers |
| `challenges.js`, `runner.js` | Coding problems, fixtures and worker execution |
| `icons.js`, `logo.svg`, `stack.svg` | Icons and illustrations |
