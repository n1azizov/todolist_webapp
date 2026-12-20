# BEWP Task Manager

A responsive task manager built with PHP and MySQL for the UFAZ Back-End Web Programming project. It keeps task creation and task management in a simple interface, with server-side validation and database-backed task data.

**Live application:** [nadirazizov.alwaysdata.net/backend/todolist](https://nadirazizov.alwaysdata.net/backend/todolist/)

## Features

- Create and edit tasks with a title, description, due date, priority, status, category, color, tags, and subtasks.
- Search, filter, and sort tasks from the summary page.
- Update task status and subtask completion without reloading the page.
- Archive tasks to the trash, restore them, or permanently delete them.
- View task summaries and reports.
- Use the application on desktop and mobile screens.

## Built with

- PHP 8+
- MySQLi and MySQL
- HTML, CSS, and vanilla JavaScript

The PHP application uses object-oriented classes for tasks, subtasks, tags, and lookup options. Validation and business rules are handled separately from database access. Database changes use prepared statements and transactions; forms use CSRF tokens, and displayed user input is escaped.

## Run locally

1. Install XAMPP with PHP 8+ and MySQL/MariaDB.
2. Copy the project into XAMPP's `htdocs` directory, for example `C:\xampp\htdocs\todolist`.
3. Start Apache and MySQL from the XAMPP Control Panel.
4. Configure the database connection as described below.
5. Open `http://localhost/todolist/` in a browser.

The project expects the existing relational schema and lookup data. `database/schema.sql` is included as a schema reference; do not import it over an existing database that contains project data.

## Database configuration

The application reads connection settings from these environment variables:

| Variable | Purpose |
| --- | --- |
| `TASK_DB_HOST` | MySQL server host |
| `TASK_DB_PORT` | MySQL server port |
| `TASK_DB_NAME` | Database name |
| `TASK_DB_USER` | Database username |
| `TASK_DB_PASSWORD` | Database password |

For local development, you can instead create `config/database.local.php` and return an array of connection settings:

```php
<?php
return [
    'host' => 'localhost',
    'port' => 3306,
    'database' => 'your_database',
    'username' => 'your_username',
    'password' => 'your_password',
];
```

This local settings file is ignored by Git. Keep real credentials out of source control.

## Database updates

The application uses the existing `task`, `category`, `priority`, `status`, `color`, `tags`, `task_tag`, and `subtask` tables. The `task_tag` table represents the many-to-many relationship between tasks and tags.

Optional SQL scripts are in `database/`:

- `002_custom_options_five_priorities.sql` adds the custom color value and five priority options when needed.
- `003_archive_tasks.sql` adds the archive timestamp and index required by the trash feature.

Back up the database before running a migration, and run a script only when the corresponding schema change is missing. `001_add_priority_options.sql` is an older priority-only migration.

## Project structure

```text
├── assets/       JavaScript for form controls and task summary interactions
├── classes/      Entities, validation, business service, and MySQL repository
├── config/       Database configuration loader and example settings
├── database/     Schema reference and optional SQL migrations
├── includes/     Shared bootstrap, session, and form security helpers
├── actions.php   Form processing and task actions
├── index.php     Task creation and editing form
├── task-summary.php
└── style.css     Shared responsive styles
```

## Deployment

Upload the project files to the web server's document directory using your preferred deployment method. Configure the database connection on the server, then open `index.php` through the site's HTTPS URL. Do not upload or commit real database credentials to a public repository.

## Verification

PHP and JavaScript syntax checks and local page-rendering checks were performed during development. Database writes depend on the target server's connection settings, permissions, and schema, so verify those in the deployment environment.
