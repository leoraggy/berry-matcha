import { Router } from "express";
import {
  getLocations,
  createLocation,
  updateLocations,
} from "../controller/location.controller.js";
import { routeGuard } from "../controller/auth.controller.js";
const router = Router();

router.get("/", getLocations);
router.post("/", routeGuard, createLocation);
router.put("/:id", routeGuard, updateLocations);

export default router;
