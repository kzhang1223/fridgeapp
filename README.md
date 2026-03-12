CPSC 304 Term Project

The goal for this project is to create an application to help people keep track of the items they keep in their refrigerator. Our application will also provide a convenient way to keep track of freezer items and their expiry date, what needs cleaning in the fridge, and whose food is whose. We will also have a recipe recommendation system based on the items you have stored and you can also get recommendations on where to buy more of your favourite items.

## Project Details

Fridge App!!

### Frontend

Language: `TypeScript`

Our frontend is build on the `Next.js` framework and uses `React` for modern functionality. 

### Backend

Language: `PHP`

Our backend is built on the `Laravel` framework to expose a REST API used by the frontend to interact with our Database.

### Database

Database: `PostgreSQL`

Our database of choice is `PostgreSQL`.

## Development Instructions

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