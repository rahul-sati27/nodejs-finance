import { Router } from "express";

import {
  addLabelsController,
  deleteLabelController,
  getTransactionsController,
} from "../controllers/transactionController.js";

const router = Router();

router.get("/", getTransactionsController);
router.post("/:id/labels", addLabelsController);
router.delete("/:id/labels/:labelId", deleteLabelController);

export default router;
