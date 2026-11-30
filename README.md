# RESTful Restaurants

This is a project from the full-stack section of Codecademy's Full-Stack Engineer path. It's a restaurant list app with a React front-end and an Express back-end. You can add, rename, and delete restaurants, star your favorites, and leave a comment on each starred one.

Codecademy provided the React front-end and the routes for the main restaurant list. My job was the back-end for starred restaurants: four REST endpoints in `backend/routes/starredRestaurants.js` that the front-end was already set up to call.

There's no live site for this one. It runs locally with two servers, one for the API and one for React.

## What I built

`GET /restaurants/starred/:id` returns one starred restaurant with its id, comment, and name

`POST /restaurants/starred` stars a restaurant and sends back the new starred record

`DELETE /restaurants/starred/:id` unstars a restaurant

`PUT /restaurants/starred/:id` adds or edits the comment on a starred restaurant

Each one sends a 404 if the id doesn't exist. Starring the same restaurant twice sends a 409.

## How the data works

There's no real database. The data lives in two arrays that act like tables. `ALL_RESTAURANTS` holds every restaurant as `{ id, name }`. `STARRED_RESTAURANTS` holds each star as `{ id, restaurantId, comment }`, where `restaurantId` points back to a restaurant, kind of like a foreign key. Starred records don't store the name, so any route that sends one back has to look the name up in `ALL_RESTAURANTS` first. It's basically a SQL join done with `.find()`.

Since everything is in memory, the data resets to the starting list every time the server restarts.

## What I learned

When I tested starring in the browser, I starred Pho Vinason a second time and it showed up twice in the starred column. Nothing in the route stopped duplicates, so I added a check that looks for an existing star with the same `restaurantId` and sends back a 409 Conflict.

I almost sent `201 Created` from the POST route, since that's the usual code for creating something. Then I looked at the front-end and saw it checks `if (status !== 200)` and would show an "Updating failed" alert, so the route sends 200.

Each starred record has two ids, and it's easy to mix them up. `id` belongs to the star itself, while `restaurantId` belongs to the restaurant. The POST route receives a restaurant's id, but the GET, PUT, and DELETE routes receive a star's id.

When I compared my code with Codecademy's solution, their Feature 7 sends back the raw record without the restaurant's name, even though the instructions say to include it. Mine sends the name, so it matches what the starred list route returns.

I also got a lot clearer on `.find()` and `.filter()`. `.find()` grabs one item or gives back `undefined`, which makes the 404 check easy. `.filter()` builds a new array, so deleting is just keeping everything except the match, and comparing the lengths tells you whether anything was removed. That's also why `STARRED_RESTAURANTS` is a `let`: the delete route swaps in a whole new array.

## Running it

You'll need [Node.js](https://nodejs.org/). Start the back-end first:

```bash
cd backend
npm install
npm start
```

Then, in a second terminal, start the front-end:

```bash
cd frontend
npm install
npm start
```

The API runs on port 3000, so React will ask to use another port. Type `y` and it opens on http://localhost:3001.

You can also hit the API directly. For example, http://localhost:3000/restaurants/starred/a7272cd9-26fb-44b5-8d53-9781f55175a1 returns:

```json
{
  "id": "a7272cd9-26fb-44b5-8d53-9781f55175a1",
  "comment": "Best pho in NYC",
  "name": "Pho Vinason"
}
```

## Built with

React, Express, Node.js, and uuid

Built by DeVante Bush
