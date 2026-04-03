CPSC 304 Term Project

The goal for this project is to create an application to help people keep track of the items they keep in their refrigerator. Our application will also provide a convenient way to keep track of freezer items and their expiry date, what needs cleaning in the fridge, and whose food is whose. We will also have a recipe recommendation system based on the items you have stored and you can also get recommendations on where to buy more of your favourite items.

## Project Details

### Frontend

Language: `TypeScript`

Our frontend is build on the `Next.js` framework and uses `React` for modern functionality. 

### Backend

Language: `PHP`

Our backend is built on the `Laravel` framework to expose a REST API used by the frontend to interact with our Database.

### Database

Database: `PostgreSQL`

Our database of choice is `PostgreSQL`.

## Running this project for grading

### System Requirements
- Docker
  - you can install Docker Desktop [here](https://docs.docker.com/desktop/setup/install/windows-install/)

### Running the project
Once Docker is installed, follow these steps:
- `cd` to the root of this project directory on a command line with access to the `docker` command.
- run `docker compose up -d`
- visit `http://localhost:9876` on your browser to access the project

Done! That's it

## Development Instructions

### Setup

This project uses VSCode Dev Containers to maintain a consistent development environment for all developers.

First install Docker [here](https://www.docker.com/get-started/)

Open in dev container

If you have a newly cloned repo run the following commands from the root of the project
to install the dependencies.

```bash
# From project root
cd backend && \
composer install
```

```bash
# From project root
cd frontend && \
npm install
```

Then set up environment variables

```bash
# From project root
cd backend && \
cp .env.example .env
```

```bash
# From project root
cd frontend && \
cp .env.example .env
```

When starting the dev container, the deveopment PostgreSQL database instance is also started.
To set up this database, run:
```bash
# From project root
cd backend && \
php artisan migrate
```
Then you must connect to the database using the included SQL Tools VSCode extension.
The login for the developement database can be found inside the `backend/.env.example` file.
Run the `set-up.sql` file on that connection.

Now you can run the frontend and backend with the following commands.

```bash
# From project root
cd backend && \
composer run dev
```

```bash
# From project root
cd frontend && \
npm run dev
```

### Adding features

Create a new branch from the `dev` branch with the following naming convensions:
`<feature domain>/<your name>/<prefix>/<feature>`

The prefixes we will use are:
- feat (short for 'feature')
- fix
- refactor
- docs
- chore (for changes not related to actual code)

This semantic branch naming will make the codebase organized and
speed up development with less severe and less frequent merge conflicts.

#### Example branch names:

John is building API endpoints for Users in our database:
`users/john/feat/users-api`

Sally is fixing a bug with the Fridge API:
`fridges/sally/fix/fridge-endpoint-returns-wrong-id`

Katherine is fixing a spelling mistake in a comment in FoodTypeController.php:
`foodtype/katherine/chore/fix-spelling-error`

#### Creating a new feature example

`git checkout dev`

`git pull`

`git pull origin main`


`git checkout -b <branch name>`

Here is a command you can copy and paste:
```bash
git checkout dev && \
git pull && \
git pull origin main && \

git checkout -b <branch name>
```
Replace `<branch name>` with your semantic named branch.

### Writing tests

#### Backend Tests
Documentation for testing in Laravel can be found [here](https://laravel.com/docs/12.x/testing)

##### Create test files
- Integration Test `php artisan make:test UserTest` 
- Unit Test `php artisan make:test UserTest --unit` (Unit tests cannot test database or test endpoints)
##### Add test data to the database
```php
DB::table('foodType')->insert([
            ['globalid' => 1, 'name' => 'Apple'],
            ['globalid' => 2, 'name' => 'Banana'],
        ]);
``` 
##### Send a test http request to the API
- $this->getJson()
- $this->postJson()
- $this->updateJson()
- $this->deleteJson()

```php
$response = $this->getJson('/api/food-types');
``` 
##### Make assertions on the http response
```php
$response->assertStatus(200)
                ->assertJsonCount(2)
                ->assertJsonFragment(['name' => 'Apple'])
                ->assertJsonFragment(['name' => 'Banana']);
```