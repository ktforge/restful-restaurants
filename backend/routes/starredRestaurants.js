const express = require("express");
const { v4: uuidv4 } = require("uuid");
const router = express.Router();
const ALL_RESTAURANTS = require("./restaurants").restaurants;

/**
 * A list of starred restaurants.
 * In a "real" application, this data would be maintained in a database.
 */
let STARRED_RESTAURANTS = [
  {
    id: "a7272cd9-26fb-44b5-8d53-9781f55175a1",
    restaurantId: "869c848c-7a58-4ed6-ab88-72ee2e8e677c",
    comment: "Best pho in NYC",
  },
  {
    id: "8df59b21-2152-4f9b-9200-95c19aa88226",
    restaurantId: "e8036613-4b72-46f6-ab5e-edd2fc7c4fe4",
    comment: "Their lunch special is the best!",
  },
];

/**
 * Feature 6: Getting the list of all starred restaurants.
 */
router.get("/", (req, res) => {
  /**
   * We need to join our starred data with the all restaurants data to get the names.
   * Normally this join would happen in the database.
   */
  const joinedStarredRestaurants = STARRED_RESTAURANTS.map(
    (starredRestaurant) => {
      const restaurant = ALL_RESTAURANTS.find(
        (restaurant) => restaurant.id === starredRestaurant.restaurantId,
      );

      return {
        id: starredRestaurant.id,
        comment: starredRestaurant.comment,
        name: restaurant.name,
      };
    },
  );

  res.json(joinedStarredRestaurants);
});

/**
 * Feature 7: Getting a specific starred restaurant.
 */
router.get("/:id", (req, res) => {
  const { id } = req.params;

  // look up the star by its own id, not restaurantId
  const starredRestaurant = STARRED_RESTAURANTS.find(
    (starredRestaurant) => starredRestaurant.id === id,
  );

  // no star with that id
  if (!starredRestaurant) {
    res.sendStatus(404);
    return;
  }

  // starred records don't store the name, so grab it from ALL_RESTAURANTS
  const restaurant = ALL_RESTAURANTS.find(
    (restaurant) => restaurant.id === starredRestaurant.restaurantId,
  );

  // same shape Feature 6 sends for each star
  res.json({
    id: starredRestaurant.id,
    comment: starredRestaurant.comment,
    name: restaurant.name,
  });
});

/**
 * Feature 8: Adding to your list of starred restaurants.
 */
router.post("/", (req, res) => {
  const { body } = req;
  const { id } = body;

  // the front-end sends the restaurant's id, not a star id
  const restaurant = ALL_RESTAURANTS.find((restaurant) => restaurant.id === id);

  // can't star a restaurant that doesn't exist
  if (!restaurant) {
    res.sendStatus(404);
    return;
  }

  // 409 if this restaurant is already starred
  const alreadyStarred = STARRED_RESTAURANTS.find(
    (starred) => starred.restaurantId === restaurant.id,
  );
  if (alreadyStarred) {
    res.sendStatus(409);
    return;
  }

  const newId = uuidv4();

  // comment starts empty until someone edits it
  const newStarredRestaurant = {
    id: newId,
    restaurantId: restaurant.id,
    comment: null,
  };

  STARRED_RESTAURANTS.push(newStarredRestaurant);

  // front-end checks for 200 here, so not 201
  res.status(200).json({
    id: newStarredRestaurant.id,
    comment: newStarredRestaurant.comment,
    name: restaurant.name,
  });
});

/**
 * Feature 9: Deleting from your list of starred restaurants.
 */
router.delete("/:id", (req, res) => {
  const { id } = req.params;

  // keep every star except the one being removed
  const newListOfStarredRestaurants = STARRED_RESTAURANTS.filter(
    (starredRestaurant) => starredRestaurant.id !== id,
  );

  // same length means nothing matched
  if (STARRED_RESTAURANTS.length === newListOfStarredRestaurants.length) {
    res.sendStatus(404);
    return;
  }

  STARRED_RESTAURANTS = newListOfStarredRestaurants;

  res.sendStatus(200);
});

/**
 * Feature 10: Updating your comment of a starred restaurant.
 */
router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { newComment } = req.body;

  const starredRestaurant = STARRED_RESTAURANTS.find(
    (starredRestaurant) => starredRestaurant.id === id,
  );

  if (!starredRestaurant) {
    res.sendStatus(404);
    return;
  }

  // find returns the real object, so this edits the record in place
  starredRestaurant.comment = newComment;

  res.sendStatus(200);
});

module.exports = router;
